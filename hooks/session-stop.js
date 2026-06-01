// hooks/session-stop.js — Angular Upgrade Kit
// Saves session metadata and git state on session end
const fs = require('fs');
const { execSync } = require('child_process');

const stateFile = fs.existsSync('upgrade/state.json') ? 'upgrade/state.json'
  : fs.existsSync('migration-state.json') ? 'migration-state.json' : null;

if (stateFile) {
  try {
    const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    state.lastSessionEnd = new Date().toISOString();
    try {
      state.lastBranch = execSync('git branch --show-current').toString().trim();
      state.lastCommit = execSync('git rev-parse --short HEAD').toString().trim();
    } catch(e) {}
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));

    const logDir = 'upgrade/logs';
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(`${logDir}/session-log.jsonl`, JSON.stringify({
      ts: state.lastSessionEnd,
      version: state.current,
      branch: state.lastBranch,
      commit: state.lastCommit
    }) + '\n');
  } catch(e) {}
}

// Optional desktop notification (cross-platform, non-blocking)
try {
  if (process.platform === 'win32') {
    // Windows: uses BurntToast if available (silently fails if not installed)
    execSync(`powershell -Command "if(Get-Module -ListAvailable BurntToast){New-BurntToastNotification -Text 'Angular Upgrade session ended'}"`, { stdio: 'ignore' });
  } else if (process.platform === 'darwin') {
    execSync(`osascript -e 'display notification "Angular Upgrade session ended" with title "Claude Code"'`, { stdio: 'ignore' });
  }
  // Linux: could use notify-send, but skipped for simplicity
} catch(e) {}
