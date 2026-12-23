// tests/hooks.test.js — Angular Upgrade Kit
// Runs every hook and the state CLI against a throwaway Angular-like project.
// Usage: node --test tests/
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const HOOK = (name) => path.join(ROOT, 'hooks', name);
const STATE = path.join(ROOT, 'scripts', 'upgrade-state.js');

function makeProject(pkg) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auk-'));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg || { name: 'demo', dependencies: { '@angular/core': '^21.2.0' } }));
  return dir;
}

function run(script, payload, dir, args) {
  const r = spawnSync(process.execPath, [script, ...(args || [])], {
    input: payload === undefined ? '' : JSON.stringify(payload),
    cwd: dir,
    env: Object.assign({}, process.env, { CLAUDE_PROJECT_DIR: dir }),
    encoding: 'utf8'
  });
  return { code: r.status, out: r.stdout, err: r.stderr, json: (() => { try { return JSON.parse(r.stdout); } catch (e) { return null; } })() };
}

test('hooks.json is valid and every referenced script exists', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'hooks', 'hooks.json'), 'utf8'));
  const valid = new Set(['SessionStart', 'SessionEnd', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'SubagentStart', 'SubagentStop', 'Stop', 'UserPromptSubmit', 'Notification', 'PreCompact']);
  for (const [event, groups] of Object.entries(cfg.hooks)) {
    assert.ok(valid.has(event), `unknown hook event ${event}`);
    for (const g of groups) {
      for (const h of g.hooks) {
        assert.strictEqual(h.type, 'command');
        assert.match(h.command, /^node "\$\{CLAUDE_PLUGIN_ROOT\}\/hooks\/[\w-]+\.js"$/);
        const file = h.command.match(/hooks\/([\w-]+\.js)/)[1];
        assert.ok(fs.existsSync(HOOK(file)), `missing ${file}`);
      }
    }
  }
});

test('session-start is silent outside Angular projects', () => {
  const dir = makeProject({ name: 'not-angular', dependencies: { react: '^19.0.0' } });
  const r = run(HOOK('session-start.js'), { hook_event_name: 'SessionStart' }, dir);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, '');
});

test('session-start emits hookSpecificOutput context', () => {
  const dir = makeProject();
  const r = run(HOOK('session-start.js'), { hook_event_name: 'SessionStart' }, dir);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.json.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(r.json.hookSpecificOutput.additionalContext, /Angular v21/);
});

test('pre-bash-guard blocks destructive commands and allows safe ones', () => {
  const dir = makeProject();
  const cases = [
    ['rm -rf node_modules dist .angular/cache', 0],
    ['rm -rf src', 2],
    ['rm -rf node_modules src', 2],
    ['git reset --hard HEAD~1', 2],
    ['git push --force origin main', 2],
    ['git push --force-with-lease', 0],
    ['git clean -fd', 2],
    ['npx ng update @angular/core@22 @angular/cli@22', 0]
  ];
  for (const [command, expected] of cases) {
    const r = run(HOOK('pre-bash-guard.js'), { tool_input: { command } }, dir);
    assert.strictEqual(r.code, expected, `${command} → ${r.code} ${r.err}`);
  }
  assert.ok(fs.existsSync(path.join(dir, 'upgrade', 'logs', 'session-audit.jsonl')));
});

test('pre-bash-guard warns (context, not block) on tee', () => {
  const dir = makeProject();
  const r = run(HOOK('pre-bash-guard.js'), { tool_input: { command: 'ng build 2>&1 | tee build.log' } }, dir);
  assert.strictEqual(r.code, 0);
  assert.match(r.json.hookSpecificOutput.additionalContext, /tee/);
});

test('pre-edit-guard protects state and lockfiles, including Windows paths', () => {
  const dir = makeProject();
  assert.strictEqual(run(HOOK('pre-edit-guard.js'), { tool_input: { file_path: 'C:\\p\\upgrade\\state.json' } }, dir).code, 2);
  assert.strictEqual(run(HOOK('pre-edit-guard.js'), { tool_input: { file_path: '/p/package-lock.json' } }, dir).code, 2);
  assert.strictEqual(run(HOOK('pre-edit-guard.js'), { tool_input: { file_path: 'C:\\p\\node_modules\\x\\a.ts' } }, dir).code, 2);
  assert.strictEqual(run(HOOK('pre-edit-guard.js'), { tool_input: { file_path: 'C:\\p\\src\\app\\app.ts' } }, dir).code, 0);
});

test('build gate records a blocker from the redirected log and state CLI clears it', () => {
  const dir = makeProject();
  assert.strictEqual(run(STATE, undefined, dir, ['init', '21', '22']).code, 0);
  assert.strictEqual(run(STATE, undefined, dir, ['start', '22']).code, 0);
  assert.notStrictEqual(run(STATE, undefined, dir, ['start', '23']).code, 0, 'must refuse to skip versions');

  fs.mkdirSync(path.join(dir, 'upgrade', 'logs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'upgrade', 'logs', 'build-app.log'),
    'Building...\n\u001b[31m✘ [ERROR] NG0201: No provider\u001b[0m\nsrc/app/x.ts:3:1 - error TS2305: no exported member ComponentFactoryResolver\nfine\n');
  const r = run(HOOK('post-bash-gate.js'), {
    hook_event_name: 'PostToolUseFailure',
    tool_input: { command: 'ng build --configuration production > upgrade/logs/build-app.log 2>&1' },
    error: 'Exit code 1\n'
  }, dir);
  assert.strictEqual(r.code, 2);
  assert.match(r.err, /TS2305/);
  assert.doesNotMatch(r.err, /\bfine\b/, 'non-error lines must not be fed back');

  const state = JSON.parse(fs.readFileSync(path.join(dir, 'upgrade', 'state.json'), 'utf8'));
  assert.strictEqual(state.blockers.filter((b) => !b.resolved).length, 1);
  assert.notStrictEqual(run(STATE, undefined, dir, ['complete', '22']).code, 0, 'complete must refuse with open blockers');
  assert.strictEqual(run(STATE, undefined, dir, ['resolve-blockers']).code, 0);
  const done = run(STATE, undefined, dir, ['complete', '22']);
  assert.strictEqual(done.code, 0, done.err);
  assert.strictEqual(done.json.current, 22);
});

test('build gate ignores non-ng commands and passing builds', () => {
  const dir = makeProject();
  assert.strictEqual(run(HOOK('post-bash-gate.js'), { hook_event_name: 'PostToolUseFailure', tool_input: { command: 'npm ls' }, error: 'Exit code 1' }, dir).code, 0);
  assert.strictEqual(run(HOOK('post-bash-gate.js'), { hook_event_name: 'PostToolUse', tool_input: { command: 'ng build' }, tool_response: { stdout: 'ok' } }, dir).code, 0);
});

test('test regression vs baseline is flagged', () => {
  const dir = makeProject();
  run(STATE, undefined, dir, ['init', '21', '22']);
  run(STATE, undefined, dir, ['baseline', '--tests', '100']);
  const r = run(HOOK('post-bash-gate.js'), { hook_event_name: 'PostToolUse', tool_input: { command: 'ng test --watch=false' }, tool_response: { stdout: ' Tests  80 passed (80)' } }, dir);
  assert.strictEqual(r.json.decision, 'block');
  assert.match(r.json.reason, /80 tests ran vs baseline 100/);
});

test('post-edit-guard flags only newly added suppressions', () => {
  const dir = makeProject();
  const added = run(HOOK('post-edit-guard.js'), { tool_input: { file_path: 'src/a.ts', old_string: 'const x = y;', new_string: '// @ts-ignore\nconst x = y as any;' } }, dir);
  assert.strictEqual(added.json.decision, 'block');
  const removed = run(HOOK('post-edit-guard.js'), { tool_input: { file_path: 'src/a.ts', old_string: 'a as any', new_string: 'a as Foo' } }, dir);
  assert.strictEqual(removed.out, '');
});

test('session-end is fast and stamps state', () => {
  const dir = makeProject();
  run(STATE, undefined, dir, ['init', '21', '22']);
  const t = Date.now();
  assert.strictEqual(run(HOOK('session-end.js'), { reason: 'exit' }, dir).code, 0);
  assert.ok(Date.now() - t < 1500, 'SessionEnd hooks share a 1.5s budget');
  const state = JSON.parse(fs.readFileSync(path.join(dir, 'upgrade', 'state.json'), 'utf8'));
  assert.ok(state.lastSessionEnd);
});

test('subagent-log appends an audit line', () => {
  const dir = makeProject();
  run(HOOK('subagent-log.js'), { hook_event_name: 'SubagentStart', agent_type: 'angular-upgrade-kit:scout', agent_id: 'a1' }, dir);
  const log = fs.readFileSync(path.join(dir, 'upgrade', 'logs', 'agent-audit.jsonl'), 'utf8');
  assert.match(log, /angular-upgrade-kit:scout/);
});
