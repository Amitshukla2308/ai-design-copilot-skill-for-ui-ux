import test from 'node:test';
import assert from 'node:assert/strict';
import { COLOR_PRESETS, computeColorSystem } from '../server/color-theory.mjs';
import { TYPOGRAPHY_PRESETS, computeTypographySystem } from '../server/typography.mjs';

test('computeColorSystem generates valid 60-30-10 hex palette across all 6 color harmonies and passes WCAG AA contrast', () => {
  assert.ok(COLOR_PRESETS.length >= 8);
  const harmonies = [
    'monochromatic',
    'analogous',
    'complementary',
    'split-complementary',
    'triadic',
    'achromatic-signal',
  ];

  for (const harmonyRule of harmonies) {
    for (const polarity of ['light', 'dark']) {
      const sys = computeColorSystem({
        harmonyRule,
        polarity,
        primaryHue: 215,
        primaryChroma: 0.16,
        neutralTint: 'warm-stone',
        accentWeightPct: 10,
      });

      assert.match(sys.palette.canvas, /^#[0-9a-f]{6}$/);
      assert.match(sys.palette.accent, /^#[0-9a-f]{6}$/);
      assert.match(sys.palette.accentSecondary, /^#[0-9a-f]{6}$/);
      assert.ok(sys.contrast.bodyRatio >= 4.5, `body contrast ${sys.contrast.bodyRatio} failed AA for ${harmonyRule}/${polarity}`);
      assert.ok(sys.contrast.ctaRatio >= 4.5, `CTA contrast ${sys.contrast.ctaRatio} failed AA for ${harmonyRule}/${polarity}`);
      assert.equal(sys.contrast.wcagBodyPass, true);
      assert.equal(sys.contrast.wcagCtaPass, true);
      assert.ok(sys.cssVars['--dc-canvas']);
      assert.ok(sys.cssVars['--dc-accent-2']);
    }
  }
});

test('computeTypographySystem derives modular type scale and typeset rhythm variables', () => {
  assert.ok(TYPOGRAPHY_PRESETS.length >= 6);
  const sys = computeTypographySystem({
    presetId: 'poster-expressive',
    scaleRatio: 1.333,
    baseSizePx: 16,
    leadingBody: 1.6,
    measureCh: 62,
  });

  assert.ok(sys.scalePx.h1 > sys.scalePx.h2);
  assert.ok(sys.scalePx.h1 >= 44, '1.333 scale should produce expressive display size');
  assert.equal(sys.cssVars['--typeset-measure'], '62ch');
  assert.equal(sys.cssVars['--typeset-leading'], '1.6');
  assert.ok(sys.cssVars['--dc-text-4xl']);
});
