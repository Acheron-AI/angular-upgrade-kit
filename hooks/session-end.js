#!/usr/bin/env node
// hooks/session-end.js — Angular Upgrade Kit
// SessionEnd: stamps upgrade/state.json with the branch/commit the session ended on.
// SessionEnd hooks share a 1.5 s budget, so this does two fast git calls and nothing else
// (no desktop notifications, no network).
'use strict';
const fs = require('fs');
const { execFileSync } = require('child_process');
const { readInput, projectDir, inProject, readJson, appendJsonl } = require('./lib/io');

const input = readInput();
const stateFile = inProject(input, 'upgrade', 'state.json');
const state = readJson(stateFile);
if (!state) process.exit(0);

const git = (args) => {
  try {
    return execFileSync('git', args, { cwd: projectDir(input), timeout: 400, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString().trim();
  } catch (e) {
    return undefined;
  }
};

state.lastSessionEnd = new Date().toISOString();
state.lastBranch = git(['branch', '--show-current']) || state.lastBranch;
state.lastCommit = git(['rev-parse', '--short', 'HEAD']) || state.lastCommit;

try { fs.writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n'); } catch (e) {}

appendJsonl(inProject(input, 'upgrade', 'logs', 'session-log.jsonl'), {
  ts: state.lastSessionEnd,
  reason: input.reason || 'unknown',
  version: state.current,
  branch: state.lastBranch,
  commit: state.lastCommit
});
process.exit(0);
