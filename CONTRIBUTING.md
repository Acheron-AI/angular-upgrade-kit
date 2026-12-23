# Contributing to Angular Upgrade Kit

Thank you for your interest in contributing! This plugin helps developers upgrade Angular projects with a pipeline of Claude Code subagents.

## How to Contribute

### Adding a New Version Reference (v23+)

When a new Angular major version is released, you can contribute a reference file:

1. Create `skills/angular-upgrade-kit/references/v{PREV}-to-v{VERSION}.md`. The pipeline looks up exactly this name.
2. **Source every claim** from the `{VERSION}.0.0` sections of the [core](https://github.com/angular/angular/blob/main/CHANGELOG.md), [CLI](https://github.com/angular/angular-cli/blob/main/CHANGELOG.md) and [components](https://github.com/angular/components/blob/main/CHANGELOG.md) changelogs and [angular.dev/reference/versions](https://angular.dev/reference/versions). Do not write project-specific counts or names.
3. Follow this template:

```markdown
# v{PREV} → v{VERSION} Breaking Changes
> **Released**: {YYYY-MM-DD} | **Support**: {active/LTS dates}
> **Official Guide**: https://angular.dev/update-guide?v={PREV}.0-{VERSION}.0&l=3

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | {versions} |
| TypeScript | {range from angular.dev} |
| RxJS | ^{version} |
| ng-packagr | ^{version} |
| Zone.js | ~{version} |

## Before You Upgrade
{prerequisites}

## ng update Commands
\`\`\`bash
# 1. Update library peerDependencies (if monorepo)
# 2. Core + CLI
npx ng update @angular/core@{VERSION} @angular/cli@{VERSION} --allow-dirty --force
# 3. Material + CDK
npx ng update @angular/cdk@{VERSION} @angular/material@{VERSION} --allow-dirty --force
\`\`\`

### Automatic migrations run by `ng update`
{table: migration name → what it does}

## Breaking Changes
{categorized breaking changes with BEFORE/AFTER code examples}

## Scout Patterns
{grep commands the scout runs before upgrading}

## Verification Checklist
- [ ] `npx ng version` shows @angular/core {VERSION}.x
- [ ] Library builds
- [ ] App builds
- [ ] Tests pass
```

4. Add the step to the table in `skills/angular-upgrade-kit/SKILL.md` and in `docs/VERSION-REFERENCE.md`
5. Add the version row to `skills/angular-upgrade-kit/references/compatibility.md`
6. Add the version's grep patterns to the quick table in `agents/scout.md`
7. Submit a PR with:
   - The version reference file
   - The updated SKILL.md, compatibility.md and VERSION-REFERENCE.md
   - A note about which Angular project you tested on (name, component count, monorepo or not)

### Improving Agents

Agent files are markdown with YAML frontmatter. When modifying:

1. **Never add project-specific references** — all agent logic must be generic
2. **Keep the verdict contract** — the final message starts with one verdict line, followed by at most about 10 lines; full output goes to `upgrade/logs/` or `upgrade/reports/`
3. **Pick the cheapest model that does the job** (`haiku` for scanning/running, `sonnet` for applying/judging, `opus` only for hard diagnosis), and keep a `maxTurns` cap
4. **Use dynamic detection** — read from `package.json` and `angular.json`, not hardcoded paths
5. **Test on a real project** — describe the project in your PR

### Improving Hooks

Hooks are Node.js scripts. When modifying:

1. **Use only Node.js built-in modules** — no npm dependencies
2. **Register them in `hooks/hooks.json`** with `node "${CLAUDE_PLUGIN_ROOT}/hooks/<file>.js"`
3. **Talk to Claude correctly**:
   - exit 2 + stderr blocks
   - exit 0 + `hookSpecificOutput.additionalContext` (or `decision`) JSON informs
   - stderr on exit 0 is never shown to Claude
4. **Use `hooks/lib/io.js`** to read stdin (`fs.readFileSync(0)` works on every OS)
5. **Add a test** to `tests/hooks.test.js`
6. **Cross-platform** — CI runs the tests on macOS, Linux and Windows

### Reporting Bugs

Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md). Include:
- Your Angular project version (source and target)
- Node.js version
- Claude Code version
- Which agent/skill/hook had the issue
- Full error output

### Feature Requests

Use the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md). Include:
- What upgrade scenario you're trying to handle
- Why existing agents/skills don't cover it

## Development Setup

1. Clone the repo
2. Point Claude Code to the local plugin:
   ```bash
   claude --plugin-dir ./angular-upgrade-kit
   ```
3. Make changes to agents/skills/hooks/scripts
4. Test with `/reload-plugins` in a live Claude Code session

## Code Style

- **Markdown**: Use standard GitHub-flavored Markdown
- **JavaScript hooks**: Use `const`/`let`, no `var`. Use `require()` (CommonJS). No async/await in hooks (they must be synchronous).
- **JSON**: 2-space indentation

## PR Requirements

- [ ] No project-specific references outside `examples/`
- [ ] `node scripts/validate-plugin.js` passes (JSON, frontmatter fields, models, links, MCP fields)
- [ ] `node --test tests/hooks.test.js` passes
- [ ] `claude plugin validate . --strict` passes
- [ ] Tested on a real Angular project (describe in PR)
- [ ] Updated CHANGELOG.md
