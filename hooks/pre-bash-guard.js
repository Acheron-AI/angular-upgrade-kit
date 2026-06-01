// hooks/pre-bash-guard.js — Angular Upgrade Kit
// Blocks dangerous commands during upgrade sessions
const fs = require('fs');

let input = {};
try {
  input = JSON.parse(fs.readFileSync('/dev/stdin', 'utf8'));
} catch(e) {
  // Windows fallback: try reading from process.stdin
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

// Blocked patterns — exit 2 to STOP Claude
const blocked = [
  { pattern: /rm\s+-rf\s+(?!upgrade\/|dist\/)/, reason: 'rm -rf blocked — use specific file/directory deletion' },
  { pattern: /git reset --hard/, reason: 'git reset --hard blocked — creates unrecoverable state during upgrades' },
  { pattern: /git push.*--force/, reason: 'force push blocked — migration branches are immutable' },
  { pattern: /node_modules\/.*\.ts/, reason: 'Never edit node_modules directly' }
];

for (const { pattern, reason } of blocked) {
  if (pattern.test(cmd)) {
    process.stderr.write(`BLOCKED: ${reason}\nCommand was: ${cmd}`);
    process.exit(2);
  }
}

// Warn on uncontrolled npm install (exit 1 = warn, not block)
if (/npm install\s+(?!.*--save-dev)/.test(cmd) && !/ng update|npx/.test(cmd)) {
  process.stderr.write(
    `WARNING: Uncontrolled npm install detected.\n` +
    `During upgrades, prefer 'npm install --save-dev' or use 'ng update'.\n` +
    `Command was: ${cmd}`
  );
  // Exit 1 = warn Claude but allow
  // Change to process.exit(2) if you want to hard-block
}

// Log allowed commands for audit trail
try {
  const logDir = 'logs';
  if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
  const log = { ts: new Date().toISOString(), cmd: cmd.slice(0, 200) };
  fs.appendFileSync(`${logDir}/session-audit.jsonl`, JSON.stringify(log) + '\n');
} catch(e) {}

process.exit(0);
