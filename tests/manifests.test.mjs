import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('plugin.json and mcp_config.json follow Antigravity plugin schema', () => {
  const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin.json'), 'utf8'));
  assert.equal(plugin.name, 'design-copilot');
  assert.equal(plugin.suggestedPrompts.length, 3);
  assert.ok(fs.existsSync(path.join(ROOT, plugin.logo)));

  const mcp = JSON.parse(fs.readFileSync(path.join(ROOT, 'mcp_config.json'), 'utf8'));
  assert.ok(mcp.mcpServers.design_copilot);
  assert.match(mcp.mcpServers.design_copilot.args[0], /mcp-entry\.mjs$/);
});
