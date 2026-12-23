#!/usr/bin/env node
// hooks/subagent-log.js — Angular Upgrade Kit
// SubagentStart / SubagentStop: audit trail of which agent ran when (upgrade/logs/agent-audit.jsonl).
// Runs async — it never delays the agent.
'use strict';
const { readInput, inProject, isAngularProject, appendJsonl } = require('./lib/io');

const input = readInput();
if (!isAngularProject(input)) process.exit(0);

appendJsonl(inProject(input, 'upgrade', 'logs', 'agent-audit.jsonl'), {
  ts: new Date().toISOString(),
  event: input.hook_event_name || 'unknown',
  agent_type: input.agent_type || 'unknown',
  agent_id: input.agent_id || 'unknown',
  session_id: input.session_id || 'unknown'
});
process.exit(0);
