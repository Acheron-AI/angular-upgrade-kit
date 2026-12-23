#!/usr/bin/env node
// scripts/validate-plugin.js — Angular Upgrade Kit
// Structural checks that `claude plugin validate` does not cover (or that need no Claude CLI):
//   - every tracked JSON file parses
//   - agent / skill frontmatter uses only documented fields and valid model / effort values
//   - every reference file linked from a SKILL.md exists
//   - .mcp.json servers use only documented fields
// Usage: node scripts/validate-plugin.js   (exit 1 on any error)
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const errors = [];
const err = (file, msg) => errors.push(`${path.relative(ROOT, file).replace(/\\/g, '/')}: ${msg}`);

const AGENT_FIELDS = new Set(['name', 'description', 'tools', 'disallowedTools', 'model', 'permissionMode', 'maxTurns', 'skills',
  'mcpServers', 'hooks', 'memory', 'background', 'effort', 'isolation', 'color', 'initialPrompt', 'autoCompactWindow', 'omitClaudeMd']);
const SKILL_FIELDS = new Set(['name', 'description', 'when_to_use', 'argument-hint', 'arguments', 'disable-model-invocation', 'user-invocable',
  'allowed-tools', 'disallowed-tools', 'model', 'effort', 'context', 'agent', 'background', 'hooks', 'paths', 'shell']);
const MODELS = /^(sonnet|opus|haiku|fable|inherit|claude-[a-z0-9-]+)$/;
const EFFORT = new Set(['low', 'medium', 'high', 'xhigh', 'max']);
const MCP_FIELDS = new Set(['type', 'command', 'args', 'env', 'url', 'headers', 'headersHelper', 'cwd']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    e.isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}

function frontmatter(file) {
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) { err(file, 'missing YAML frontmatter'); return null; }
  const fields = {};
  for (const line of m[1].split(/\r?\n/)) {
    const k = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (k) fields[k[1]] = k[2].trim();
  }
  return { fields, body: text.slice(m[0].length) };
}

const files = walk(ROOT);

for (const f of files.filter((f) => f.endsWith('.json'))) {
  try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { err(f, `invalid JSON: ${e.message}`); }
}

for (const f of files.filter((f) => /[\\/]agents[\\/][\w-]+\.md$/.test(f) && !/\.github/.test(f))) {
  const fm = frontmatter(f);
  if (!fm) continue;
  for (const k of Object.keys(fm.fields)) if (!AGENT_FIELDS.has(k)) err(f, `unknown agent field "${k}"`);
  for (const req of ['name', 'description', 'model']) if (!(req in fm.fields)) err(f, `missing "${req}"`);
  if (fm.fields.model && !MODELS.test(fm.fields.model)) err(f, `invalid model "${fm.fields.model}"`);
  if (fm.fields.effort && !EFFORT.has(fm.fields.effort)) err(f, `invalid effort "${fm.fields.effort}"`);
  if (fm.fields.maxTurns && !/^\d+$/.test(fm.fields.maxTurns)) err(f, 'maxTurns must be an integer');
}

for (const f of files.filter((f) => /[\\/]skills[\\/][\w-]+[\\/]SKILL\.md$/.test(f))) {
  const fm = frontmatter(f);
  if (!fm) continue;
  for (const k of Object.keys(fm.fields)) {
    if (k === 'tools') err(f, '"tools" is not a skill field (silently ignored) — use "allowed-tools"');
    else if (!SKILL_FIELDS.has(k)) err(f, `unknown skill field "${k}"`);
  }
  if (!fm.fields.description) err(f, 'missing "description"');
  if (fm.fields.model && !MODELS.test(fm.fields.model)) err(f, `invalid model "${fm.fields.model}"`);
  if (fm.fields.effort && !EFFORT.has(fm.fields.effort)) err(f, `invalid effort "${fm.fields.effort}"`);
  const lines = fs.readFileSync(f, 'utf8').split('\n').length;
  if (lines > 500) err(f, `${lines} lines — keep SKILL.md under 500 and move detail to references/`);
  for (const link of fm.body.matchAll(/\]\(((?!https?:)[^)#]+\.md)\)/g)) {
    if (!fs.existsSync(path.join(path.dirname(f), link[1]))) err(f, `broken link ${link[1]}`);
  }
}

const mcp = path.join(ROOT, '.mcp.json');
if (fs.existsSync(mcp)) {
  const cfg = JSON.parse(fs.readFileSync(mcp, 'utf8'));
  for (const [name, server] of Object.entries(cfg.mcpServers || {})) {
    for (const k of Object.keys(server)) if (!MCP_FIELDS.has(k)) err(mcp, `server "${name}" has undocumented field "${k}"`);
  }
}
if (fs.existsSync(path.join(ROOT, 'mcp.json'))) err(path.join(ROOT, 'mcp.json'), 'plugins load .mcp.json, not mcp.json');
if (fs.existsSync(path.join(ROOT, 'settings.json')) && JSON.parse(fs.readFileSync(path.join(ROOT, 'settings.json'), 'utf8')).hooks) {
  err(path.join(ROOT, 'settings.json'), 'plugin hooks belong in hooks/hooks.json');
}

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n  - ` + errors.join('\n  - '));
  process.exit(1);
}
console.log('✓ plugin structure valid');
