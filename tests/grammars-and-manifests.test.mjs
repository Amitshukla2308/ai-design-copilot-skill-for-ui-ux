import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGrammars, loadTypographyPairings } from '../server/grammars.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('plugin.json and mcp_config.json follow Antigravity plugin schema', () => {
  const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin.json'), 'utf8'));
  assert.equal(plugin.name, 'design-copilot');
  assert.equal(plugin.suggestedPrompts.length, 3);
  assert.ok(fs.existsSync(path.join(ROOT, plugin.logo)));

  const mcp = JSON.parse(fs.readFileSync(path.join(ROOT, 'mcp_config.json'), 'utf8'));
  assert.ok(mcp.mcpServers.design_copilot);
});

test('10 clean-room grammars load with app_ui vs marketing_landing split and open fonts', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  assert.equal(grammars.length, 10);
  const appCount = grammars.filter((g) => g.surfaceContext === 'app_ui').length;
  const mktCount = grammars.filter((g) => g.surfaceContext === 'marketing_landing').length;
  assert.equal(appCount, 7);
  assert.equal(mktCount, 3);

  for (const g of grammars) {
    assert.equal(g.whyItWorks.length, 2, `${g.id} needs 2-line mentor notes`);
    assert.ok(!/sohne|cereal|sf pro|getdesign\.md/i.test(JSON.stringify(g)), `${g.id} leaked proprietary/restricted token`);
    assert.ok(g.tokens.canvas && g.tokens.ink && g.tokens.accent);
  }

  const pairings = loadTypographyPairings();
  assert.ok(pairings.length >= 4);
});
