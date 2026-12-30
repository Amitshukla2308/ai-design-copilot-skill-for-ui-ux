import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadGrammars } from '../server/grammars.mjs';
import {
  DIAL_DEFAULTS,
  resolveTokens,
  renderTokensCss,
  renderDesignMd,
  exportDesignArtifacts,
} from '../server/exporter.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('resolveTokens applies all 5 macro dials deterministically across stops', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  const fintech = grammars.find((g) => g.id === 'clean-fintech');
  assert.ok(DIAL_DEFAULTS.breathingRoom);

  const sharpDense = resolveTokens({
    grammar: fintech,
    dials: {
      breathingRoom: 'dense',
      cornerFeel: 'sharp',
      surfaceDepth: 'flat-hairlines',
      typePersonality: 'editorial-serif-sans',
      accentRestraint: 'strict-signal',
    },
  });
  assert.equal(sharpDense.spacingMultiplier, 0.8);
  assert.equal(sharpDense.radiusSm, '2px');
  assert.equal(sharpDense.radiusMd, '4px');
  assert.equal(sharpDense.shadowMd, 'none');
  assert.match(sharpDense.fontDisplay, /Serif|Newsreader|Instrument/i);
  assert.equal(sharpDense.accentTintOpacity, '0.04');

  const softAiry = resolveTokens({
    grammar: fintech,
    dials: {
      breathingRoom: 'airy',
      cornerFeel: 'soft',
      surfaceDepth: 'soft-shadows',
      typePersonality: 'mono-engineered',
      accentRestraint: 'expressive',
    },
  });
  assert.equal(softAiry.spacingMultiplier, 1.25);
  assert.equal(softAiry.radiusMd, '16px');
  assert.notEqual(softAiry.shadowMd, 'none');
  assert.match(softAiry.fontDisplay, /Space Grotesk/i);
  assert.equal(softAiry.accentTintOpacity, '0.14');
});

test('exportDesignArtifacts writes Google Labs DESIGN.md YAML + rationale + Banned list and tokens.css', async () => {
  const grammars = await loadGrammars({
    grammarsDir: path.join(ROOT, 'skills/design-copilot/references/grammars'),
  });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-export-'));
  const out = exportDesignArtifacts({
    targetDir: tmp,
    grammar: grammars[0],
    dials: grammars[0].dialsDefault,
    topology: 'split-workbench',
    signatureHook: 'Hovering any metric row x-rays line-item contributors inline',
    hardVetoes: ['No drop shadows on cards; use 1px hairline borders'],
  });

  const md = fs.readFileSync(out.designMdPath, 'utf8');
  const css = fs.readFileSync(out.tokensCssPath, 'utf8');
  assert.match(md, /^---\r?\nname:/);
  assert.match(md, /topology: "split-workbench"/);
  assert.match(md, /## Banned Patterns/);
  assert.match(md, /No drop shadows on cards/);
  assert.ok(!/[\u2013\u2014]/.test(md), 'DESIGN.md must not emit en/em dashes');
  assert.match(css, /--dc-canvas:/);
  assert.match(css, /--dc-radius-md:/);
  assert.match(css, /--dc-space-unit:/);
});
