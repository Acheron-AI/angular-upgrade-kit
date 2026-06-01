// hooks/session-start.js — Angular Upgrade Kit
// Loads upgrade state into Claude's context at session start
const fs = require('fs');
const path = require('path');

let state = { current: '?', target: 21, steps: {}, blockers: [] };
let projectName = 'unknown';

// Detect project name from package.json
try {
  if (fs.existsSync('package.json')) {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    projectName = pkg.name || 'unknown';
    // Auto-detect current Angular version if no state file
    const angularVersion = pkg.dependencies?.['@angular/core'] || pkg.devDependencies?.['@angular/core'];
    if (angularVersion) {
      const match = angularVersion.match(/(\d+)/);
      if (match) state.current = match[1];
    }
  }
} catch(e) {}

// Load upgrade state
try {
  if (fs.existsSync('upgrade/state.json')) {
    state = JSON.parse(fs.readFileSync('upgrade/state.json', 'utf8'));
  } else if (fs.existsSync('migration-state.json')) {
    const old = JSON.parse(fs.readFileSync('migration-state.json', 'utf8'));
    state.current = old.currentVersion || state.current;
    state.target = old.targetVersion || 21;
  }
} catch(e) {}

const blockerCount = (state.blockers || []).length;
const stepsCompleted = Object.values(state.steps || {}).filter(s => s.status === 'completed').length;
const stepsTotal = Object.keys(state.steps || {}).length || 9;

const context = {
  additionalContext: `
=== ANGULAR UPGRADE SESSION ===
Project: ${projectName}
Angular: v${state.current} → v${state.target}
Progress: ${stepsCompleted}/${stepsTotal} steps
Blockers: ${blockerCount}
${blockerCount > 0
  ? 'STOP — resolve blockers:\n' + state.blockers.map(b => '  - ' + (b.error || b.message || JSON.stringify(b))).join('\n')
  : 'Ready to proceed.'}
Commands: /upgrade-to | /upgrade-status | /upgrade-fix | /upgrade-mdc
================================`
};

process.stdout.write(JSON.stringify(context));
