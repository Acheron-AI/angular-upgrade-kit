#!/usr/bin/env node
// hooks/pre-bash-guard.js — Angular Upgrade Kit
// PreToolUse(Bash): blocks destructive commands during upgrades, warns on risky ones,
// and appends every command to upgrade/logs/session-audit.jsonl.
'use strict';
const { readInput, inProject, appendJsonl, addContext, block } = require('./lib/io');

const input = readInput();
const cmd = (input.tool_input && input.tool_input.command) || '';

// Hard blocks — exit 2, reason is shown to Claude.
// rm -rf is allowed only for regenerable directories.
const SAFE_RM = /^(?:\.\/)?(?:node_modules|dist|tmp|coverage|\.angular(?:\/cache)?|out-tsc|upgrade\/(?:logs|reports)(?:\/[\w.-]+)?)\/?$/;
const blocked = [
  {
    test: (c) => {
      const m = c.match(/\brm\s+(?:-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*|-[a-zA-Z]*f[a-zA-Z]*r[a-zA-Z]*)\s+([^;&|]+)/);
      if (!m) return false;
      return m[1].trim().split(/\s+/).some((t) => !SAFE_RM.test(t.replace(/['"]/g, '')));
    },
    reason: 'rm -rf is only allowed on regenerable folders (node_modules, dist, .angular/cache, coverage, upgrade/logs). Delete specific files instead.'
  },
  { test: (c) => /\bgit\s+reset\s+--hard\b/.test(c), reason: 'git reset --hard is blocked during upgrades — it discards work unrecoverably. Use `git stash` or `git restore <file>`.' },
  { test: (c) => /\bgit\s+push\b.*(?:--force(?!-with-lease)|\s-f\b)/.test(c), reason: 'Force push is blocked — upgrade branches are append-only.' },
  { test: (c) => /\bgit\s+clean\s+-[a-zA-Z]*f/.test(c), reason: 'git clean -f is blocked — it deletes untracked files (reports, plans) unrecoverably.' },
  { test: (c) => /(?:>|tee\s+|sed\s+-i[^|]*\s)\S*node_modules\//.test(c), reason: 'Never edit node_modules directly — fix the dependency version instead.' }
];

for (const rule of blocked) {
  if (rule.test(cmd)) {
    block(`BLOCKED by angular-upgrade-kit: ${rule.reason}\nCommand: ${cmd.slice(0, 300)}`);
  }
}

appendJsonl(inProject(input, 'upgrade', 'logs', 'session-audit.jsonl'), {
  ts: new Date().toISOString(),
  cmd: cmd.slice(0, 300)
});

// Soft warnings — allowed, but Claude gets a note next to the tool result.
const warnings = [];
if (/\bnpm\s+(?:install|i)\s+(?!-D\b|--save-dev\b)[@\w]/.test(cmd) && !/\bng\s+update\b/.test(cmd)) {
  warnings.push('Adding a runtime dependency during an upgrade step. Prefer `ng update <pkg>` so migrations run, and keep unrelated dependency changes out of the upgrade commit.');
}
if (/\bng\s+(?:build|test)\b/.test(cmd) && /\|\s*tee\b/.test(cmd)) {
  warnings.push('Piping ng build/test through `tee` hides the exit code and floods context. Redirect instead: `ng build ... > upgrade/logs/build-app.log 2>&1`, then grep/tail the log.');
}
if (/--legacy-peer-deps/.test(cmd)) {
  warnings.push('--legacy-peer-deps can hide real incompatibilities. Record why it is needed in the step report.');
}

if (warnings.length) {
  addContext('PreToolUse', 'angular-upgrade-kit: ' + warnings.join(' '));
}
process.exit(0);
