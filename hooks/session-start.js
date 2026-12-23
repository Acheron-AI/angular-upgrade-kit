#!/usr/bin/env node
// hooks/session-start.js — Angular Upgrade Kit
// SessionStart: injects a compact (≤10 line) upgrade status into Claude's context.
// Silent in non-Angular projects so the plugin costs zero tokens there.
'use strict';
const { readInput, inProject, readJson, isAngularProject, addContext } = require('./lib/io');

const input = readInput();
if (!isAngularProject(input)) process.exit(0);

const pkg = readJson(inProject(input, 'package.json')) || {};
const deps = Object.assign({}, pkg.dependencies, pkg.devDependencies);
const coreRange = deps['@angular/core'] || '';
const installedMajor = (coreRange.match(/(\d+)/) || [])[1] || '?';

const state = readJson(inProject(input, 'upgrade', 'state.json'));

// No upgrade in progress: a single line is enough.
if (!state) {
  addContext('SessionStart',
    `angular-upgrade-kit: ${pkg.name || 'project'} is on Angular v${installedMajor}. ` +
    'No upgrade in progress — /angular-upgrade-kit:upgrade-plan creates a roadmap.');
}

const steps = state.steps || {};
const keys = Object.keys(steps);
const done = keys.filter((k) => steps[k].status === 'completed').length;
const next = keys.find((k) => steps[k].status !== 'completed');
const nextTarget = next ? (next.match(/to-v(\d+)/) || [])[1] : null;
const blockers = (state.blockers || []).filter((b) => !b.resolved);

const lines = [
  '=== ANGULAR UPGRADE (angular-upgrade-kit) ===',
  `Project: ${state.projectName || pkg.name || 'unknown'} | Angular v${state.current || installedMajor} → v${state.target || '?'} | ${done}/${keys.length || '?'} steps done`
];
if (blockers.length) {
  lines.push(`Blockers (${blockers.length}) — resolve before continuing:`);
  for (const b of blockers.slice(0, 3)) lines.push(`  - ${(b.error || b.message || '').slice(0, 160)}`);
  if (blockers.length > 3) lines.push(`  …and ${blockers.length - 3} more (see upgrade/state.json)`);
  lines.push('After fixing: /angular-upgrade-kit:upgrade-fix');
} else if (nextTarget) {
  lines.push(`Next: /angular-upgrade-kit:upgrade-to ${nextTarget}`);
} else {
  lines.push('All planned steps complete. /angular-upgrade-kit:upgrade-status for the summary.');
}

addContext('SessionStart', lines.join('\n'));
