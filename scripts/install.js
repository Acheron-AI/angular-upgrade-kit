#!/usr/bin/env node
// Angular Upgrade Kit — installer for people who cannot use the plugin marketplace.
//
// Recommended instead:  /plugin marketplace add Acheron-AI/angular-upgrade-kit
//                       /plugin install angular-upgrade-kit@acheron-angular-marketplace
//
// Manual install copies agents/skills/hooks/scripts into <dir>/.claude/angular-upgrade-kit,
// rewrites ${CLAUDE_PLUGIN_ROOT} to that folder, and merges the hooks into <dir>/.claude/settings.json.
//
//   node scripts/install.js                 interactive
//   node scripts/install.js --project .     install into a project
//   node scripts/install.js --global        install into ~/.claude for every project
'use strict';
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const PLUGIN_ROOT = path.resolve(__dirname, '..');
const TEXT = /\.(md|json|js)$/;

function copyDir(src, dest, installRoot) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d, installRoot);
    else if (TEXT.test(entry.name)) {
      fs.writeFileSync(d, fs.readFileSync(s, 'utf8').split('${CLAUDE_PLUGIN_ROOT}').join(installRoot));
    } else fs.copyFileSync(s, d);
  }
}

/** Merge plugin hooks into a settings.json without dropping the user's own hooks. */
function mergeHooks(settingsPath, installRoot) {
  let settings = {};
  if (fs.existsSync(settingsPath)) {
    try { settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8')); } catch (e) {
      throw new Error(`${settingsPath} is not valid JSON — fix it first, nothing was changed.`);
    }
  }
  const plugin = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, 'hooks', 'hooks.json'), 'utf8')
    .split('${CLAUDE_PLUGIN_ROOT}').join(installRoot));
  settings.hooks = settings.hooks || {};
  for (const [event, groups] of Object.entries(plugin.hooks)) {
    const existing = settings.hooks[event] || [];
    const kept = existing.filter((g) => !(g.hooks || []).some((h) => String(h.command || '').includes('angular-upgrade-kit')));
    settings.hooks[event] = kept.concat(groups);
  }
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
}

function install(claudeDir) {
  const installRoot = path.join(claudeDir, 'angular-upgrade-kit').replace(/\\/g, '/');
  console.log(`\nInstalling to: ${installRoot}`);
  for (const comp of ['hooks', 'scripts']) {
    const src = path.join(PLUGIN_ROOT, comp);
    if (fs.existsSync(src)) copyDir(src, path.join(installRoot, comp), installRoot);
  }
  // Agents and skills must sit in the standard folders to be discovered.
  copyDir(path.join(PLUGIN_ROOT, 'agents'), path.join(claudeDir, 'agents'), installRoot);
  copyDir(path.join(PLUGIN_ROOT, 'skills'), path.join(claudeDir, 'skills'), installRoot);
  mergeHooks(path.join(claudeDir, 'settings.json'), installRoot);
  console.log('  ✓ agents, skills, hooks, scripts copied; hooks merged into settings.json');
  console.log(`
Optional MCP servers (run once):
  claude mcp add angular-cli -- npx -y @angular/cli@latest mcp --read-only
  claude mcp add playwright -- npx @playwright/mcp@latest        # only for /test-ui

Next: open Claude Code in your Angular project and run /upgrade-plan
(When installed manually, skills are not namespaced: /upgrade-plan, /upgrade-to 22, ...)`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--global')) return install(path.join(process.env.HOME || process.env.USERPROFILE, '.claude'));
  const p = args.indexOf('--project');
  if (p !== -1) return install(path.join(path.resolve(args[p + 1] || '.'), '.claude'));

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = (q) => new Promise((r) => rl.question(q, r));
  console.log(`
Angular Upgrade Kit — installer
  1. Claude Code plugin (recommended)
  2. Copy into one project (.claude/)
  3. Copy into ~/.claude (all projects)
`);
  const method = (await ask('Choose 1/2/3: ')).trim();
  if (method === '1') {
    console.log(`
In Claude Code run:
  /plugin marketplace add Acheron-AI/angular-upgrade-kit
  /plugin install angular-upgrade-kit@acheron-angular-marketplace
Or try it from this checkout without installing:
  claude --plugin-dir "${PLUGIN_ROOT}"`);
  } else if (method === '3') {
    install(path.join(process.env.HOME || process.env.USERPROFILE, '.claude'));
  } else if (method === '2') {
    const dir = (await ask('Project directory (default: current): ')).trim() || '.';
    install(path.join(path.resolve(dir), '.claude'));
  } else {
    console.log('Nothing installed.');
  }
  rl.close();
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
