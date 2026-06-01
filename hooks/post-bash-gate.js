// hooks/post-bash-gate.js — Angular Upgrade Kit
// Auto-logs build failures as blockers in upgrade state
const fs = require('fs');

let input = {};
try {
  input = JSON.parse(fs.readFileSync('/dev/stdin', 'utf8'));
} catch(e) {
  try {
    const chunks = [];
    const fd = fs.openSync(0, 'r');
    const buf = Buffer.alloc(4096);
    let bytesRead;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length)) > 0) {
      chunks.push(buf.slice(0, bytesRead));
    }
    input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch(e2) {}
}

const cmd = input.tool_input?.command || '';
const stdout = input.tool_response?.stdout || '';
const stderr = input.tool_response?.stderr || '';
const exitCode = input.tool_response?.exit_code ?? 0;

const stateFile = fs.existsSync('upgrade/state.json') ? 'upgrade/state.json'
  : fs.existsSync('migration-state.json') ? 'migration-state.json' : null;

const isBuildCmd = /ng (build|test|lint)/.test(cmd);

if (isBuildCmd && exitCode !== 0 && stateFile) {
  try {
    const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    const blocker = {
      id: Date.now(),
      error: `${cmd} failed (exit ${exitCode})`,
      message: (stderr.slice(0, 800) || stdout.slice(-800)).trim(),
      timestamp: new Date().toISOString()
    };
    if (!state.blockers) state.blockers = [];
    state.blockers.push(blocker);
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));

    const errDir = 'upgrade/reports';
    if (!fs.existsSync(errDir)) fs.mkdirSync(errDir, { recursive: true });
    fs.appendFileSync(`${errDir}/build-errors.md`,
      `\n## ${blocker.timestamp} — ${cmd}\n\`\`\`\n${blocker.message}\n\`\`\`\n`);

    // Optional desktop notification (cross-platform)
    try {
      const { execSync } = require('child_process');
      if (process.platform === 'win32') {
        execSync(`powershell -Command "if(Get-Module -ListAvailable BurntToast){New-BurntToastNotification -Text 'Build failed','${cmd.slice(0,60)}'}"`, { stdio: 'ignore' });
      } else if (process.platform === 'darwin') {
        execSync(`osascript -e 'display notification "Build failed: ${cmd.slice(0,40)}" with title "Angular Upgrade Kit"'`, { stdio: 'ignore' });
      }
    } catch(e) {}

    process.stderr.write(
      `GATE FAILED: ${cmd}\nExit: ${exitCode}\n` +
      `Logged to ${stateFile} and upgrade/reports/build-errors.md\n` +
      `DO NOT commit. Fix this error first.`
    );
    process.exit(2);
  } catch(e) {
    process.stderr.write(`BUILD FAILED: ${cmd} (exit ${exitCode})`);
    process.exit(2);
  }
}

// Test regression detection
if (/ng test/.test(cmd) && exitCode === 0 && stateFile) {
  try {
    const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    const baseline = state.baseline?.testCount;
    const match = stdout.match(/(\d+) tests? completed/);
    const current = match ? parseInt(match[1]) : null;
    if (baseline && current && current < baseline) {
      process.stderr.write(
        `TEST REGRESSION: ${current} vs baseline ${baseline}. Investigate.`
      );
      process.exit(2);
    }
  } catch(e) {}
}

process.exit(0);
