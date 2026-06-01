// hooks/pre-edit-guard.js — Angular Upgrade Kit
// Protects state files and auto-managed files from direct edits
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

const filePath = input.tool_input?.file_path || '';

const forbidden = [
  'package-lock.json',
  '.git/',
  'node_modules/',
  'upgrade/state.json',
  'migration-state.json',
  'upgrade/logs/agent-audit.jsonl',
  'upgrade/logs/session-log.jsonl'
];

for (const f of forbidden) {
  if (filePath.includes(f)) {
    process.stderr.write(
      `BLOCKED: ${filePath} is write-protected.\n` +
      `State files are managed by hooks only. package-lock.json is managed by npm.`
    );
    process.exit(2);
  }
}
process.exit(0);
