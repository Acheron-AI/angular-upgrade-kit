#!/usr/bin/env node
// hooks/post-edit-guard.js — Angular Upgrade Kit
// PostToolUse(Edit|Write): flags error *suppressions* introduced by an edit
// (@ts-ignore, @ts-nocheck, `as any`, eslint-disable). Upgrades must fix types, not hide them.
// Pure string check — no tsc spawn, so it costs milliseconds and no tokens unless it fires.
'use strict';
const { readInput } = require('./lib/io');

const input = readInput();
const ti = input.tool_input || {};
const filePath = String(ti.file_path || '').replace(/\\/g, '/');
if (!/\.(ts|tsx|mts|cts|html)$/.test(filePath) || /\/node_modules\//.test(filePath) || /\.d\.ts$/.test(filePath)) {
  process.exit(0);
}

const PATTERNS = [
  { re: /@ts-ignore/g, label: '@ts-ignore' },
  { re: /@ts-nocheck/g, label: '@ts-nocheck' },
  { re: /@ts-expect-error(?!\s+\S)/g, label: 'bare @ts-expect-error' },
  { re: /\bas\s+any\b/g, label: '`as any`' },
  { re: /\$any\(/g, label: 'template $any()' },
  { re: /eslint-disable(?:-next-line)?\s+@typescript-eslint\/no-explicit-any/g, label: 'eslint-disable no-explicit-any' }
];

const count = (text, re) => ((text || '').match(re) || []).length;

let before = '';
let after = '';
if (typeof ti.new_string === 'string') {           // Edit
  before = ti.old_string || '';
  after = ti.new_string;
} else if (Array.isArray(ti.edits)) {              // multi-edit shapes
  before = ti.edits.map((e) => e.old_string || '').join('\n');
  after = ti.edits.map((e) => e.new_string || '').join('\n');
} else if (typeof ti.content === 'string') {       // Write (whole file): only flag file-wide suppressions
  after = ti.content;
}

const added = [];
for (const p of PATTERNS) {
  if (typeof ti.content === 'string' && p.label !== '@ts-nocheck') continue;
  const n = count(after, p.re) - count(before, p.re);
  if (n > 0) added.push(`${n}× ${p.label}`);
}

if (added.length) {
  process.stdout.write(JSON.stringify({
    decision: 'block',
    reason: `angular-upgrade-kit: this edit to ${filePath} added ${added.join(', ')}. ` +
      'Upgrade rule: fix the underlying type/API change instead of suppressing it. ' +
      'If suppression is truly unavoidable, use `// @ts-expect-error <reason>` and log it in upgrade/reports/manual-fixes.md.'
  }));
}
process.exit(0);
