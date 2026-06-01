// hooks/subagent-log.js — Angular Upgrade Kit
// Audit trail for agent spawning events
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

const logDir = 'upgrade/logs';
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const entry = {
  ts: new Date().toISOString(),
  agent_type: input.agent_type || 'unknown',
  agent_id: input.agent_id || 'unknown',
  session_id: input.session_id || 'unknown'
};

fs.appendFileSync(`${logDir}/agent-audit.jsonl`, JSON.stringify(entry) + '\n');
process.exit(0);
