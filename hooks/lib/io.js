// hooks/lib/io.js — Angular Upgrade Kit
// Shared helpers for hook scripts. Node.js built-ins only.
//
// Claude Code contract (https://code.claude.com/docs/en/hooks):
//   - Input arrives as JSON on stdin.
//   - Exit 0  → success. stdout JSON is parsed; stderr is NOT shown to Claude.
//   - Exit 2  → blocking error. stderr is shown to Claude.
//   - Context for Claude goes in {"hookSpecificOutput": {"hookEventName", "additionalContext"}}.
'use strict';
const fs = require('fs');
const path = require('path');

/** Read and parse the hook payload from stdin (fd 0 works on Windows, macOS and Linux). */
function readInput() {
  try {
    const raw = fs.readFileSync(0, 'utf8');
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

/** Project root: Claude Code exports CLAUDE_PROJECT_DIR to hooks; fall back to the payload cwd. */
function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || (input && input.cwd) || process.cwd();
}

/** Resolve a path inside the project. */
function inProject(input, ...parts) {
  return path.join(projectDir(input), ...parts);
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return null;
  }
}

function ensureDir(dir) {
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
}

function appendJsonl(file, obj) {
  try {
    ensureDir(path.dirname(file));
    fs.appendFileSync(file, JSON.stringify(obj) + '\n');
  } catch (e) {}
}

/** True when the project looks like an Angular workspace (keeps the plugin silent elsewhere). */
function isAngularProject(input) {
  const pkg = readJson(inProject(input, 'package.json'));
  if (!pkg) return false;
  const deps = Object.assign({}, pkg.dependencies, pkg.devDependencies);
  return Boolean(deps['@angular/core'] || deps['angular2'] || fs.existsSync(inProject(input, 'angular.json')));
}

/** Emit context that Claude will see, then exit 0. */
function addContext(hookEventName, text, extra) {
  const out = Object.assign({ hookSpecificOutput: { hookEventName, additionalContext: text } }, extra || {});
  process.stdout.write(JSON.stringify(out));
  process.exit(0);
}

/** Block with a reason Claude will see (exit 2 → stderr goes to Claude). */
function block(reason) {
  process.stderr.write(reason);
  process.exit(2);
}

module.exports = { readInput, projectDir, inProject, readJson, ensureDir, appendJsonl, isAngularProject, addContext, block };
