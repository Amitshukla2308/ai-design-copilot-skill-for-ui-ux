import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { synthesizeThreeOptionsFromBrief } from '../server/blueprints.mjs';
import { exportOptionDesignArtifacts } from '../server/exporter.mjs';

test('exportOptionDesignArtifacts writes empowering multi-page artistic DESIGN.md methodology and tokens.css', () => {
  const [opt] = synthesizeThreeOptionsFromBrief({
    brief: 'Artisanal specialty coffee roastery and sensory bean club',
    projectType: 'consumer_web',
  });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-v2-export-'));

  const out = exportOptionDesignArtifacts({
    targetDir: tmp,
    option: opt,
    hardVetoes: ['No generic purple-to-blue gradients'],
  });

  const md = fs.readFileSync(out.designMdPath, 'utf8');
  const css = fs.readFileSync(out.tokensCssPath, 'utf8');

  assert.match(md, /navigationStyle: "curtain-monogram"/);
  assert.match(md, /artisticLatitude: "avant-garde-artistic"/);
  assert.match(md, /Autonomous Multi-Page Creative Mandate/);
  assert.match(md, /Do not revert to a static top tab bar/);
  assert.match(md, /\/explore/);
  assert.ok(!/[\u2013\u2014]/.test(md), 'DESIGN.md must not emit en/em dashes');
  assert.match(css, /--dc-canvas:/);
  assert.match(css, /--typeset-measure:/);
  assert.match(css, /--dc-text-4xl:/);
});
