#!/usr/bin/env node
// Arch Luna MCP server (stdio, JSON-RPC 2.0, zero dependencies).
// Register in any MCP client:  { "command": "node", "args": ["<abs path>/orchestrator/mcp-server.mjs"] }
import { createInterface } from 'node:readline';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as core from '../scripts/lib/core.mjs';

const TOOLS = JSON.parse(readFileSync(join(core.ROOT, 'orchestrator/tools.json'), 'utf8')).tools;
const handlers = {
  archluna_validate: (a) => core.validate(a.project, { active: a.active || {} }),
  archluna_build: (a) => core.build(a.project, a.out, { style: a.style, fragment: !!a.fragment }),
  archluna_ingest_feedback: (a) => core.ingestFeedback(a.file, { apply: !!a.apply }),
  archluna_add_style: (a) => core.addStyle(a.file),
  archluna_list_styles: () => core.listStyles(),
  archluna_knowledge: (a) => core.knowledge(a.topic),
  archluna_new_project: (a) => core.newProject(a.code, a.name || a.code),
  archluna_skill: (a) => ({ skill: a.name, text: readFileSync(join(core.ROOT, 'skills', a.name, 'SKILL.md'), 'utf8') })
};

const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');
const rl = createInterface({ input: process.stdin });
rl.on('line', (line) => {
  let req; try { req = JSON.parse(line); } catch { return; }
  const { id, method, params } = req; if (id === undefined) return; // notifications
  try {
    if (method === 'initialize') return send({ jsonrpc: '2.0', id, result: { protocolVersion: params?.protocolVersion || '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'arch-luna', version: '1.0.0' }, instructions: 'Arch Luna turns 2D plans into parametric building models, isometric CAD drawings and option studies. Start with archluna_skill {name:"arch-luna"} to load the pipeline, then archluna_knowledge for standards.' } });
    if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: TOOLS.map(t => ({ name: t.name, description: t.description, inputSchema: t.parameters })) } });
    if (method === 'tools/call') {
      const h = handlers[params.name]; if (!h) throw new Error('Unknown tool ' + params.name);
      const out = h(params.arguments || {});
      return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] } });
    }
    if (method === 'ping') return send({ jsonrpc: '2.0', id, result: {} });
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found: ' + method } });
  } catch (e) { send({ jsonrpc: '2.0', id, result: { isError: true, content: [{ type: 'text', text: e.message }] } }); }
});
