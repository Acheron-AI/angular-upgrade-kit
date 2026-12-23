#!/usr/bin/env node
// hooks/pre-edit-guard.js — Angular Upgrade Kit
// PreToolUse(Edit|Write): protects lockfiles, git internals, node_modules and the
// upgrade state/audit files. State is changed only through scripts/upgrade-state.js.
'use strict';
const { readInput, block } = require('./lib/io');

const input = readInput();
const raw = (input.tool_input && (input.tool_input.file_path || input.tool_input.path)) || '';
const filePath = raw.replace(/\\/g, '/');

const rules = [
  { match: /(^|\/)package-lock\.json$|(^|\/)yarn\.lock$|(^|\/)pnpm-lock\.yaml$/, why: 'Lockfiles are managed by the package manager. Run npm/yarn/pnpm instead.' },
  { match: /(^|\/)\.git\//, why: 'Git internals must not be edited.' },
  { match: /(^|\/)node_modules\//, why: 'Never edit node_modules — fix the dependency version instead.' },
  { match: /(^|\/)upgrade\/state\.json$|(^|\/)migration-state\.json$/, why: 'Upgrade state is managed by the kit. Use: node "<plugin>/scripts/upgrade-state.js" <show|start|complete|fail|resolve-blockers> ...' },
  { match: /(^|\/)upgrade\/logs\/[^/]+\.jsonl$/, why: 'Audit logs are append-only and written by hooks.' }
];

for (const r of rules) {
  if (r.match.test(filePath)) {
    block(`BLOCKED by angular-upgrade-kit: ${raw} is write-protected. ${r.why}`);
  }
}
process.exit(0);
