import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStudioRuntime } from '../server/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('studio runtime handles empty {} open_studio, enforces ?key= on 127.0.0.1 bridge, and locks design end-to-end', async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-runtime-'));
  const repoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-repo-'));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: ROOT });
  t.after(async () => {
    await runtime.close();
  });

  const profile = await runtime.getTasteProfile({ projectType: 'fintech', repoPath: repoDir });
  assert.equal(profile.structuredContent.mode, 'greenfield');
  assert.equal(profile.structuredContent.recommendedGrammars.length, 2);
  assert.ok(profile.structuredContent.wildcardGrammar);

  const defaultOpen = await runtime.openStudio({});
  assert.ok(defaultOpen.structuredContent.sessionId);
  assert.equal(defaultOpen.structuredContent.options.length, 3);

  const bridge = runtime.getBridgeInfo();
  assert.match(bridge.previewUrl, /^http:\/\/127\.0\.0\.1:\d+\/\?key=[a-f0-9]{48}/);

  const unauth = await fetch(`http://127.0.0.1:${bridge.port}/api/session`);
  assert.equal(unauth.status, 401);

  const authed = await fetch(`http://127.0.0.1:${bridge.port}/api/session?key=${bridge.key}`);
  assert.equal(authed.status, 200);

  const customSession = await runtime.openStudio({
    title: 'Payment Health Monitor',
    projectType: 'fintech',
    repoPath: repoDir,
  });
  const sid = customSession.structuredContent.sessionId;

  const fullSession = await runtime.appGetSession({ sessionId: sid });
  assert.equal(fullSession.structuredContent.session.options.length, 3);
  assert.ok(fullSession.structuredContent.grammars.length >= 10);

  await runtime.appUpdateDials({
    sessionId: sid,
    selectedOptionId: 'opt-b',
    activeGrammarId: 'clean-fintech',
    dials: {
      breathingRoom: 'airy',
      cornerFeel: 'crisp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'precision-tech',
      accentRestraint: 'strict-signal',
    },
    zoneVariants: { header: 'v2' },
  });

  const locked = await runtime.appLockDesign({ sessionId: sid });
  assert.ok(fs.existsSync(locked.structuredContent.designMdPath));
  assert.ok(fs.existsSync(locked.structuredContent.tokensCssPath));

  const profileAfterLock = await runtime.getTasteProfile({ projectType: 'fintech', repoPath: repoDir });
  assert.equal(profileAfterLock.structuredContent.mode, 'existing-repo');
});
