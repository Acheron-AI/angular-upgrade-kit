// hooks/post-edit-typecheck.js — Angular Upgrade Kit
// Runs a quick TypeScript check after .ts file edits
const fs = require('fs');
const { execSync } = require('child_process');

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
if (!filePath.endsWith('.ts') || filePath.includes('node_modules')) {
  process.exit(0);
}

try {
  // Run tsc on just this file — fast, targeted
  execSync(`npx tsc --noEmit --skipLibCheck "${filePath}" 2>&1`, { stdio: 'pipe' });
} catch(e) {
  const errors = e.stdout?.toString() || e.stderr?.toString() || '';
  if (errors.includes('error TS')) {
    process.stderr.write(
      `TypeScript error in ${filePath} after edit:\n${errors.slice(0, 600)}\n` +
      `Fix this before editing the next file.`
    );
    // Don't block (exit 2) — just inform. Full block is handled by post-bash-gate.
    process.exit(0);
  }
}
process.exit(0);
