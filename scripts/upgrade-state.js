#!/usr/bin/env node
// scripts/upgrade-state.js — Angular Upgrade Kit
// The ONLY supported writer of upgrade/state.json (Edit/Write on it are blocked by hooks).
// Run from the Angular project root. Prints compact JSON so callers spend few tokens.
//
//   node upgrade-state.js show
//   node upgrade-state.js init <currentMajor> <targetMajor>
//   node upgrade-state.js baseline [--tests N] [--bundle 4.2MB]
//   node upgrade-state.js start <toMajor>
//   node upgrade-state.js complete <toMajor> [--commit SHA] [--tests N] [--pass-rate 98.5] [--bundle 4.1MB]
//   node upgrade-state.js fail <toMajor> [--reason "..."]
//   node upgrade-state.js resolve-blockers
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const dir = path.join(root, 'upgrade');
const file = path.join(dir, 'state.json');

const [cmd, ...rest] = process.argv.slice(2);
const flags = {};
const pos = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true;
  else pos.push(rest[i]);
}

function fail(msg) {
  process.stderr.write(`upgrade-state: ${msg}\n`);
  process.exit(1);
}
function load() {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { fail(`cannot parse ${file}: ${e.message}`); }
}
function save(s) {
  fs.mkdirSync(path.join(dir, 'reports'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'logs'), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(s, null, 2) + '\n');
}
function major(v) {
  const n = parseInt(String(v).replace(/^v/, ''), 10);
  if (!Number.isInteger(n) || n < 2) fail(`invalid Angular major "${v}"`);
  return n;
}
/** Angular skipped v3: 2 → 4. */
function path2(from, to) {
  const out = [];
  for (let v = from; v < to; v = v === 2 ? 4 : v + 1) out.push(`v${v}-to-v${v === 2 ? 4 : v + 1}`);
  return out;
}
function prev(to) { return to === 4 ? 2 : to - 1; }
function stepKey(to) { return `v${prev(to)}-to-v${to}`; }
function projectName() {
  try { return JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).name || 'unknown'; } catch (e) { return 'unknown'; }
}
function eraOf(v) { return v <= 5 ? 1 : v <= 11 ? 2 : 3; }
function out(obj) { process.stdout.write(JSON.stringify(obj) + '\n'); }
function gitSha() {
  try { return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return undefined; }
}
function summary(s) {
  const steps = s.steps || {};
  const keys = Object.keys(steps);
  const next = keys.find((k) => steps[k].status !== 'completed');
  return {
    project: s.projectName,
    current: s.current,
    target: s.target,
    done: keys.filter((k) => steps[k].status === 'completed').length,
    total: keys.length,
    next: next || null,
    openBlockers: (s.blockers || []).filter((b) => !b.resolved).map((b) => b.error)
  };
}

const s = load();
switch (cmd) {
  case 'show': {
    if (!s) { out({ exists: false }); break; }
    out(flags.full ? s : summary(s));
    break;
  }
  case 'init': {
    const current = major(pos[0]);
    const target = major(pos[1]);
    if (target <= current) fail('target must be greater than current');
    const next = s || { projectName: projectName(), blockers: [], steps: {} };
    next.projectName = next.projectName || projectName();
    next.current = current;
    next.target = target;
    next.era = eraOf(current);
    next.steps = next.steps || {};
    for (const k of path2(current, target)) if (!next.steps[k]) next.steps[k] = { status: 'pending' };
    save(next);
    out(summary(next));
    break;
  }
  case 'baseline': {
    if (!s) fail('run init first');
    s.baseline = s.baseline || {};
    if (flags.tests) s.baseline.testCount = parseInt(flags.tests, 10);
    if (flags.bundle) s.baseline.bundleSize = String(flags.bundle);
    s.baseline.nodeVersion = process.version.replace(/^v/, '');
    save(s);
    out({ baseline: s.baseline });
    break;
  }
  case 'start': {
    if (!s) fail('run init first');
    const to = major(pos[0]);
    const key = stepKey(to);
    if (Number(s.current) !== prev(to)) fail(`current is v${s.current}; next step must be ${stepKey(Number(s.current) === 2 ? 4 : Number(s.current) + 1)}, not ${key}`);
    s.steps[key] = Object.assign(s.steps[key] || {}, { status: 'in-progress', startedAt: new Date().toISOString() });
    save(s);
    out({ step: key, status: 'in-progress' });
    break;
  }
  case 'complete': {
    if (!s) fail('run init first');
    const to = major(pos[0]);
    const key = stepKey(to);
    const open = (s.blockers || []).filter((b) => !b.resolved);
    if (open.length && !flags.force) fail(`${open.length} open blocker(s). Run resolve-blockers after fixing, or pass --force.`);
    const st = s.steps[key] || {};
    Object.assign(st, { status: 'completed', completedAt: new Date().toISOString(), buildPassed: true });
    st.commitSha = flags.commit || gitSha();
    if (flags.tests) st.testCount = parseInt(flags.tests, 10);
    if (flags['pass-rate']) st.testsPassRate = parseFloat(flags['pass-rate']);
    if (flags.bundle) st.bundleSize = String(flags.bundle);
    st.testsPassed = st.testsPassRate === undefined ? true : st.testsPassRate >= 90;
    s.steps[key] = st;
    s.current = to;
    s.era = eraOf(to);
    save(s);
    out(summary(s));
    break;
  }
  case 'fail': {
    if (!s) fail('run init first');
    const to = major(pos[0]);
    const key = stepKey(to);
    s.steps[key] = Object.assign(s.steps[key] || {}, { status: 'failed', failedAt: new Date().toISOString() });
    if (flags.reason) s.steps[key].reason = String(flags.reason).slice(0, 300);
    save(s);
    out({ step: key, status: 'failed' });
    break;
  }
  case 'resolve-blockers': {
    if (!s) fail('no state file');
    let n = 0;
    for (const b of s.blockers || []) if (!b.resolved) { b.resolved = true; b.resolvedAt = new Date().toISOString(); n++; }
    save(s);
    out({ resolved: n });
    break;
  }
  default:
    fail('usage: upgrade-state.js <show|init|baseline|start|complete|fail|resolve-blockers> ...');
}
