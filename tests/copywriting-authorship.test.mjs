import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  NAVIGATION_PRESETS,
  GRID_PRESETS,
  BRAND_STORY_PRESETS,
  SECTION_CATALOG,
  synthesizeThreeOptionsFromBrief,
  mutateOptionBlueprint,
} from '../server/blueprints.mjs';
import { checkSlop } from '../server/slop-checker.mjs';
import { exportOptionDesignArtifacts } from '../server/exporter.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const ROBOTIC_JARGON_RE =
  /\b(Choreography|Colophon|Touchpoint|Telemetry|Morph|Monograph|Focal lock|Calm floor|Tactile progressive reveal|Sensory Story Stage|Curated Discovery Field|Guided Bespoke Flow|Avant-Garde|Deterministic|SYS\.01|OPEN HORIZON|EDITION THESIS)\b|\s\/\/\s/;

const AI_BUZZWORDS_RE =
  /\b(seamless|seamlessly|elevate|empower|empowering|unleash|revolutionize|cutting-edge|next-gen|next-generation|delve|tapestry|testament|bespoke|curated|synergy|boasts|nestled)\b/i;

test('Preset catalogs and section names use plain, everyday human English free of robotic jargon or slash-kickers', () => {
  for (const nav of NAVIGATION_PRESETS) {
    assert.doesNotMatch(nav.name, ROBOTIC_JARGON_RE, `Nav preset "${nav.name}" sounds robotic`);
    assert.doesNotMatch(nav.whyItWorks, AI_BUZZWORDS_RE, `Nav note "${nav.whyItWorks}" uses AI buzzwords`);
  }
  for (const grid of GRID_PRESETS) {
    assert.doesNotMatch(grid.name, ROBOTIC_JARGON_RE, `Grid preset "${grid.name}" sounds robotic`);
  }
  for (const brand of BRAND_STORY_PRESETS) {
    assert.doesNotMatch(brand.name, ROBOTIC_JARGON_RE, `Brand preset "${brand.name}" sounds robotic`);
  }
  for (const sec of SECTION_CATALOG) {
    assert.doesNotMatch(sec.label, ROBOTIC_JARGON_RE, `Section label "${sec.label}" sounds robotic`);
  }
});

test('Generated website copy for a coffee roastery writes real coffee specifics, plain nav links, and zero meta-UI benchmark gibberish across all 4 voices', () => {
  const options = synthesizeThreeOptionsFromBrief({
    brief: 'Small-batch specialty coffee roastery and weekly bean subscription',
    projectType: 'consumer_web',
  });

  for (const opt of options) {
    assert.doesNotMatch(opt.label, ROBOTIC_JARGON_RE, `Option label "${opt.label}" sounds machine-made`);
    assert.doesNotMatch(
      opt.html,
      /First-Impression Clarity|Open Breathing Room|Interactive Response|60fps|Focal lock|SYS\.01|\s\/\/\s/,
      'Coffee website must never display UI benchmark jargon or sci-fi // slash kickers'
    );
    assert.doesNotMatch(opt.html, AI_BUZZWORDS_RE, 'Generated copy must avoid stock AI marketing words');
    assert.match(opt.html, /roast|bean|bag|harvest|cup/i, 'Coffee website copy must talk concretely about coffee');

    // Switching across all 4 human voice tones keeps domain authenticity without sci-fi cosplay
    for (const tone of ['plain-direct', 'warm-human', 'story-editorial', 'technical-crisp']) {
      const voiced = mutateOptionBlueprint(opt, 'set-brand', { voiceTone: tone });
      assert.doesNotMatch(voiced.html, /SYS\.01|\s\/\/\s|Run Live Sandbox \[Enter\]/, `Tone ${tone} must not inject sci-fi labels`);
    }
  }
});

test('Generated copy for an unfamiliar custom brief adapts naturally to the user topic without falling back to fake design scores', () => {
  const [opt] = synthesizeThreeOptionsFromBrief({
    brief: 'Neighborhood bicycle repair workshop and frame fitting studio',
  });
  assert.match(opt.html, /bicycle|repair|workshop|frame/i);
  assert.doesNotMatch(opt.html, /98\.4 score|Signature Edition 01|Atelier Collection 02|Bespoke Archive 03|\s\/\/\s/);

  const [bookOpt] = synthesizeThreeOptionsFromBrief({
    brief: 'Neighborhood bookstore and evening tea reading room',
  });
  assert.match(bookOpt.html, /reading room|paperback|shelves/i);
  assert.doesNotMatch(bookOpt.html, /Roasted every Tuesday/i);
});

test('Exported DESIGN.md includes concrete copywriting, naming, and microcopy authorship rules, and checkSlop flags AI marketing buzzwords', () => {
  const [opt] = synthesizeThreeOptionsFromBrief({
    brief: 'Independent bookstore and evening reading room',
  });
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-copy-exp-'));
  const exported = exportOptionDesignArtifacts({ targetDir: outDir, option: opt, hardVetoes: [] });
  const md = fs.readFileSync(exported.designMdPath, 'utf8');
  assert.match(md, /Copywriting, Naming, and Microcopy/i);
  assert.match(md, /sentence case/i);

  const slopDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-copy-slop-'));
  const badHero = path.join(slopDir, 'Hero.tsx');
  fs.writeFileSync(
    badHero,
    `export function Hero() {
      return (
        <section>
          <span>01 // NEXT-GEN PLATFORM</span>
          <h1>Empowering seamless digital workflows to elevate your team</h1>
          <button>Click Here</button>
        </section>
      );
    }\n`,
    'utf8'
  );
  const report = checkSlop({ targetPath: badHero });
  assert.ok(report.findings.some((f) => f.ruleId === 'ai-copy-buzzwords'), 'must flag AI buzzword soup');
  assert.ok(report.findings.some((f) => f.ruleId === 'vague-cta-label'), 'must flag vague Click Here CTA');

  const skillCopyDoc = path.join(ROOT, 'skills/design-copilot/references/copywriting-authorship.md');
  assert.ok(fs.existsSync(skillCopyDoc), 'copywriting-authorship.md reference must exist in skill');
});
