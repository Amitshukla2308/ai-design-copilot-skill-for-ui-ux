import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStudioRuntime } from '../server/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('v2 studio runtime synthesizes from raw brief, mutates all 4 pillars + sections + pages, handles section prompts, and locks methodology', async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-v2-rt-'));
  const repoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-v2-repo-'));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: ROOT });
  t.after(async () => {
    await runtime.close();
  });

  const bridge = runtime.getBridgeInfo();
  const unauth = await fetch(`http://127.0.0.1:${bridge.port}/api/session`);
  assert.equal(unauth.status, 401);

  const opened = await runtime.openStudio({
    brief: 'Independent architecture studio and spatial portfolio',
    projectType: 'creative_tool',
    repoPath: repoDir,
  });
  const sid = opened.structuredContent.sessionId;
  assert.equal(opened.structuredContent.options.length, 3);

  const full = await runtime.appGetSession({ sessionId: sid });
  assert.ok(full.structuredContent.catalogs.colorPresets.length >= 8);
  assert.ok(full.structuredContent.catalogs.typographyPresets.length >= 6);
  assert.ok(full.structuredContent.catalogs.navigationPresets.length >= 6);

  const firstOpt = full.structuredContent.session.options[0];
  const secondOpt = full.structuredContent.session.options[1];
  const thirdOpt = full.structuredContent.session.options[2];

  // Regression check: UI sends current optionId alongside payload.optionId when clicking Compare 3 cards
  const switchedTo2 = await runtime.appMutateBlueprint({
    sessionId: sid,
    optionId: firstOpt.id,
    action: 'select-option',
    payload: { optionId: secondOpt.id },
  });
  assert.equal(switchedTo2.structuredContent.session.selectedOptionId, secondOpt.id);

  const switchedTo3 = await runtime.appMutateBlueprint({
    sessionId: sid,
    optionId: secondOpt.id,
    action: 'select-option',
    payload: { optionId: thirdOpt.id },
  });
  assert.equal(switchedTo3.structuredContent.session.selectedOptionId, thirdOpt.id);

  await runtime.appMutateBlueprint({
    sessionId: sid,
    optionId: thirdOpt.id,
    action: 'select-option',
    payload: { optionId: firstOpt.id },
  });

  const heroSec = firstOpt.page.sections.find((s) => s.kind === 'hero-stage');

  await runtime.appMutateBlueprint({
    sessionId: sid,
    optionId: firstOpt.id,
    action: 'set-navigation',
    payload: { presetId: 'floating-dock' },
  });

  await runtime.appMutateBlueprint({
    sessionId: sid,
    optionId: firstOpt.id,
    action: 'add-page',
    payload: { route: '/projects', title: 'Spatial Projects Archive' },
  });

  const promptRes = await runtime.appSubmitPrompt({
    sessionId: sid,
    optionId: firstOpt.id,
    scope: 'section',
    sectionId: heroSec.id,
    prompt: 'Make this hero an oversized asymmetric kinetic sculpture with a warm stone ground',
  });
  assert.ok(promptRes.structuredContent.agentPrompt);

  await runtime.updateStudioSection({
    sessionId: sid,
    optionId: firstOpt.id,
    sectionId: heroSec.id,
    customHtml: '<div class="dc-surface"><h1 class="dc-display">Bespoke Sculpted Stage</h1></div>',
  });

  const locked = await runtime.appLockDesign({ sessionId: sid });
  assert.ok(fs.existsSync(locked.structuredContent.designMdPath));
  const md = fs.readFileSync(locked.structuredContent.designMdPath, 'utf8');
  assert.match(md, /floating-dock/);
  assert.match(md, /\/projects/);
});
