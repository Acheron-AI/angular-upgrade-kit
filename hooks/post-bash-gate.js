#!/usr/bin/env node
// hooks/post-bash-gate.js — Angular Upgrade Kit
// PostToolUseFailure(Bash): a failed `ng build|test|lint` is recorded as a blocker in
//   upgrade/state.json and summarised in upgrade/reports/build-errors.md.
// PostToolUse(Bash): a passing `ng test` whose test count dropped below the baseline is flagged.
//
// Token budget: only the first matching error lines (max ~40) are fed back, never the full log.
'use strict';
const fs = require('fs');
const { readInput, inProject, readJson, ensureDir, block } = require('./lib/io');

const input = readInput();
const event = input.hook_event_name || '';
const cmd = (input.tool_input && input.tool_input.command) || '';

const ngCmd = cmd.match(/\bng\s+(build|test|lint)\b/);
if (!ngCmd) process.exit(0);

const stateFile = inProject(input, 'upgrade', 'state.json');

/** Text produced by the command: inline output, or the log file it was redirected to. */
function commandOutput() {
  const resp = input.tool_response || {};
  let text = [resp.stdout, resp.stderr, input.error].filter(Boolean).join('\n');
  const redirect = cmd.match(/(?:>|&>|\btee\s+(?:-a\s+)?)\s*["']?([^\s"';|&]+\.(?:log|txt))/);
  if (redirect) {
    try {
      const logPath = /^([a-zA-Z]:|\/)/.test(redirect[1]) ? redirect[1] : inProject(input, redirect[1]);
      text += '\n' + fs.readFileSync(logPath, 'utf8');
    } catch (e) {}
  }
  return text;
}

/** Keep only error-looking lines, de-duplicated, capped. */
function errorDigest(text, max) {
  const seen = new Set();
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const l = line.replace(/\x1b\[[0-9;]*m/g, '').trim();
    if (!l || seen.has(l)) continue;
    if (/\b(?:error|ERROR|Error:)\b|NG\d{4}|TS\d{4,5}|✘|\bFAILED\b|Cannot find|is not assignable|Exit code \d+/.test(l)) {
      seen.add(l);
      out.push(l.length > 240 ? l.slice(0, 240) + '…' : l);
      if (out.length >= max) break;
    }
  }
  return out;
}

if (event === 'PostToolUseFailure') {
  if (input.is_interrupt) process.exit(0);
  const exitLine = String(input.error || '').split('\n')[0];
  const digest = errorDigest(commandOutput(), 40);
  const ts = new Date().toISOString();

  const state = readJson(stateFile);
  if (state) {
    state.blockers = (state.blockers || []).filter((b) => b.resolved || b.command !== cmd.slice(0, 200));
    state.blockers.push({
      id: Date.now(),
      command: cmd.slice(0, 200),
      error: `ng ${ngCmd[1]} failed (${exitLine || 'non-zero exit'})`,
      message: digest.slice(0, 10).join('\n'),
      timestamp: ts,
      resolved: false
    });
    try { fs.writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n'); } catch (e) {}
  }

  const reportsDir = inProject(input, 'upgrade', 'reports');
  ensureDir(reportsDir);
  try {
    fs.appendFileSync(inProject(input, 'upgrade', 'reports', 'build-errors.md'),
      `\n## ${ts} — \`${cmd.slice(0, 160)}\`\n\n\`\`\`\n${digest.join('\n') || exitLine}\n\`\`\`\n`);
  } catch (e) {}

  block(
    `GATE FAILED: ng ${ngCmd[1]} (${exitLine || 'non-zero exit'}).\n` +
    (digest.length ? `First errors:\n${digest.slice(0, 15).join('\n')}\n` : '') +
    `Full digest appended to upgrade/reports/build-errors.md${state ? '; blocker recorded in upgrade/state.json' : ''}.\n` +
    `Do NOT commit. Fix root causes (fixer agent), rebuild, then run: node "<plugin>/scripts/upgrade-state.js" resolve-blockers`
  );
}

if (event === 'PostToolUse' && ngCmd[1] === 'test') {
  const state = readJson(stateFile);
  const baseline = state && state.baseline && state.baseline.testCount;
  if (!baseline) process.exit(0);
  const text = commandOutput();
  // Karma: "Executed 245 of 245 SUCCESS" / Vitest: "Tests  245 passed (245)" / Jest: "Tests: 245 passed"
  const m = text.match(/Executed\s+(\d+)\s+of\s+\d+/) || text.match(/Tests:?\s+(?:\d+\s+failed\s*\|\s*)?(\d+)\s+passed/);
  const current = m ? parseInt(m[1], 10) : null;
  if (current !== null && current < baseline) {
    process.stdout.write(JSON.stringify({
      decision: 'block',
      reason: `TEST REGRESSION: ${current} tests ran vs baseline ${baseline}. Specs may have been skipped or deleted during the upgrade — investigate before GO.`
    }));
  }
}
process.exit(0);
