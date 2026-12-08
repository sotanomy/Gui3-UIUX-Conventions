#!/usr/bin/env node
// GUI3 gallery MCP server (stdio, JSON-RPC 2.0, newline-delimited): tools search_items, get_item, plan_add, get_llms_full.
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { planAdd } from '../src/index.js';

const at = rel => new URL(`../${rel}`, import.meta.url);
const index = JSON.parse(readFileSync(at('registry/index.registry.json'), 'utf8'));
export const TOOLS = [
  { name: 'search_items', description: 'Search the GUI3 federated registry', inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] } },
  { name: 'get_item', description: 'Get one registry item by id (e.g. @gui3/patterns/MasterDetail)', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'plan_add', description: 'Dry-run plan for `npx gui3 add <item>`', inputSchema: { type: 'object', properties: { item: { type: 'string' } }, required: ['item'] } },
  { name: 'get_llms_full', description: 'The full llms-full.txt corpus', inputSchema: { type: 'object', properties: {} } },
];
export function handle(message) {
  const { id, method, params = {} } = message;
  const ok = result => ({ jsonrpc: '2.0', id, result });
  const text = value => ok({ content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] });
  if (method === 'initialize') return ok({ protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'gui3-gallery', version: index.gallery } });
  if (method === 'notifications/initialized') return null;
  if (method === 'tools/list') return ok({ tools: TOOLS });
  if (method === 'tools/call') {
    const args = params.arguments ?? {};
    if (params.name === 'search_items') { const q = String(args.query).toLowerCase(); return text(index.items.filter(i => i.id.toLowerCase().includes(q)).slice(0, 50)); }
    if (params.name === 'get_item') return text(index.items.find(i => i.id === args.id) ?? { error: `no item ${args.id}` });
    if (params.name === 'plan_add') return text(planAdd(index, String(args.item)));
    if (params.name === 'get_llms_full') return text(readFileSync(at('llms-full.txt'), 'utf8'));
    return { jsonrpc: '2.0', id, error: { code: -32602, message: `unknown tool ${params.name}` } };
  }
  return id === undefined ? null : { jsonrpc: '2.0', id, error: { code: -32601, message: `method not found: ${method}` } };
}
if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  createInterface({ input: process.stdin }).on('line', line => {
    if (!line.trim()) return;
    const reply = handle(JSON.parse(line));
    if (reply) process.stdout.write(JSON.stringify(reply) + '\n');
  });
}
