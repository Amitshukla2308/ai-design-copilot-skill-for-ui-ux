import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SECTION_CATALOG,
  GRID_PRESETS,
  synthesizeThreeOptionsFromBrief,
  mutateOptionBlueprint,
  applyOfflinePromptIntent,
  renderBlueprintHtml,
} from '../server/blueprints.mjs';
import { computeColorSystem } from '../server/color-theory.mjs';
import { computeTypographySystem } from '../server/typography.mjs';
import { checkSlop } from '../server/slop-checker.mjs';
import { createStudioRuntime } from '../server/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function extractSectionInnerHtml(fullHtml, sectionId) {
  const escId = sectionId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(
    `<section[^>]*data-dc-section-id="${escId}"[^>]*>[\\s\\S]*?<div class="dc-sec-badge">[^<]*<\\/div>([\\s\\S]*?)<\\/section>`
  );
  const m = fullHtml.match(re);
  return m ? m[1].trim() : '';
}

test('Bug A: raw-brief submission does not poison new domain with previous session projectType, and openStudio({ sessionId }) reopens without wiping edits', async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-reg-a-'));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: ROOT });
  t.after(() => runtime.close());

  const opened = await runtime.openStudio({
    brief: 'Algorithmic stock trading portfolio cockpit',
    projectType: 'fintech',
  });
  const sid = opened.structuredContent.sessionId;

  const rebriefed = await runtime.appSubmitPrompt({
    sessionId: sid,
    scope: 'raw-brief',
    prompt: 'Artisanal sourdough bakery and morning pastry club',
  });
  const nextSession = rebriefed.structuredContent.session;
  assert.notEqual(nextSession.projectType, 'fintech', 'new bakery brief must not stay stuck on fintech');
  assert.doesNotMatch(
    nextSession.options[0].html,
    /Sharpe Window|KINETIC \/\/ LEDGER/,
    'bakery brief must not render stock-trading Sharpe metrics'
  );

  // Mutate Option 1 and then call openStudio({ sessionId: sid }) with no brief
  await runtime.appMutateBlueprint({
    sessionId: sid,
    optionId: nextSession.options[0].id,
    action: 'set-navigation',
    payload: { presetId: 'split-rail' },
  });
  await runtime.openStudio({ sessionId: sid });
  const reloaded = await runtime.appGetSession({ sessionId: sid });
  assert.equal(
    reloaded.structuredContent.session.brief,
    'Artisanal sourdough bakery and morning pastry club',
    'openStudio({ sessionId }) must reopen existing session rather than overwriting brief'
  );
  assert.equal(reloaded.structuredContent.session.options[0].system.navigation.style, 'split-rail');
});

test('Bug B: every SECTION_CATALOG kind (including empty-onboarding and all 7 navigation presets) renders distinct HTML for each variant even under avant-garde-artistic', () => {
  const [baseOpt] = synthesizeThreeOptionsFromBrief({
    brief: 'Crafted ceramic studio and exhibition archive',
    projectType: 'consumer_web',
  });
  assert.equal(baseOpt.system.brandStory.artisticLatitude, 'avant-garde-artistic');

  for (const spec of SECTION_CATALOG) {
    let opt = JSON.parse(JSON.stringify(baseOpt));
    let targetSec = opt.page.sections.find((s) => s.kind === spec.kind);
    if (!targetSec) {
      opt = mutateOptionBlueprint(opt, 'add-section', {
        kind: spec.kind,
        variant: spec.variants[0],
      });
      targetSec = opt.page.sections.find((s) => s.kind === spec.kind);
    }
    assert.ok(targetSec, `section kind ${spec.kind} should exist`);

    const seenInner = new Set();
    for (const variant of spec.variants) {
      const mutated = mutateOptionBlueprint(opt, 'cycle-section-variant', {
        sectionId: targetSec.id,
        variant,
      });
      const inner = extractSectionInnerHtml(mutated.html, targetSec.id);
      assert.ok(inner.length > 80, `${spec.kind}:${variant} must render substantive interactive markup`);
      seenInner.add(inner);
    }
    assert.equal(
      seenInner.size,
      spec.variants.length,
      `Every variant of ${spec.kind} (${spec.variants.join(', ')}) must render distinct HTML`
    );
  }
});

test('Bug C: all 6 GRID_PRESETS apply distinct grid pattern markers/styles and toggle-wireframe syncs across all 3 options', async (t) => {
  const [baseOpt] = synthesizeThreeOptionsFromBrief({ brief: 'Spatial design archive' });
  const patternsSeen = new Set();
  for (const gp of GRID_PRESETS) {
    const mutated = mutateOptionBlueprint(baseOpt, 'set-grid', { presetId: gp.id });
    assert.match(mutated.html, new RegExp(`data-grid-pattern="${gp.pattern}"`));
    patternsSeen.add(gp.pattern);
  }
  assert.equal(patternsSeen.size, GRID_PRESETS.length);

  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-reg-c-'));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: ROOT });
  t.after(() => runtime.close());
  const opened = await runtime.openStudio({ brief: 'Spatial design archive' });
  const sid = opened.structuredContent.sessionId;

  const toggled = await runtime.appMutateBlueprint({
    sessionId: sid,
    action: 'toggle-wireframe',
    payload: { showWireframeOverlay: true },
  });
  for (const o of toggled.structuredContent.session.options) {
    assert.equal(o.page.grid.showWireframeOverlay, true, `option ${o.id} must have wireframe enabled`);
    assert.match(o.html, /data-wireframe="true"/);
  }
});

test('Bug D: offline section prompts visibly update any section, persist across multi-page switches, sync navigation across pages, and prevent duplicate routes', () => {
  let [, , opt3] = synthesizeThreeOptionsFromBrief({
    brief: 'Precision telemetry platform',
  });
  const ribbon = opt3.page.sections.find((s) => s.kind === 'signal-ribbon');
  assert.ok(ribbon);

  opt3 = applyOfflinePromptIntent({
    option: opt3,
    sectionId: ribbon.id,
    prompt: 'Show live roast curve delta and altitude',
  });
  assert.match(opt3.html, /Show live roast curve delta and altitude/);

  // Add companion page /explore, add duplicate /explore (must not duplicate), change nav, switch back to home
  opt3 = mutateOptionBlueprint(opt3, 'add-page', { route: '/explore', title: 'Discovery Field' });
  opt3 = mutateOptionBlueprint(opt3, 'add-page', { route: '/explore', title: 'Discovery Field' });
  assert.equal(opt3.pages.filter((p) => p.route === '/explore').length, 1, 'must not duplicate /explore page');

  opt3 = mutateOptionBlueprint(opt3, 'set-navigation', { presetId: 'split-rail' });
  opt3 = mutateOptionBlueprint(opt3, 'switch-page', { pageId: 'home' });

  assert.match(
    opt3.html,
    /Show live roast curve delta and altitude/,
    'switching back to home page must preserve prompted section changes'
  );
  const homeNav = opt3.page.sections.find((s) => s.kind === 'navigation');
  assert.equal(homeNav.variant, 'split-rail', 'system navigation change must propagate to all companion pages');
});

test('Bug F: apostrophes in product brief or row titles never produce broken inline JS quotes in data-workbench', () => {
  const [, opt2] = synthesizeThreeOptionsFromBrief({
    brief: "Founder's Reserve Coffee & Baker's Table",
  });
  const customized = mutateOptionBlueprint(opt2, 'update-section-content', {
    sectionId: opt2.page.sections.find((s) => s.kind === 'data-workbench').id,
    props: {
      rows: [
        { name: "Founder's Reserve 01", tag: "Roaster's Pick", stat: '99.1', detail: "Hand-selected at dawn's first roast" },
      ],
    },
  });
  assert.doesNotMatch(
    customized.html,
    /textContent='[^']*Founder&#39;s|textContent='[^']*Founder's/,
    'must not interpolate raw single quotes inside single-quoted inline JS strings'
  );
  assert.match(customized.html, /data-row-name=/);
});

test('Bug G: monochromatic harmony respects custom hue/chroma sliders, achromatic-signal respects neutralTint, and Customise mutations set presetId to custom', () => {
  const monoWarm = computeColorSystem({
    harmonyRule: 'monochromatic',
    polarity: 'light',
    primaryHue: 25,
    primaryChroma: 0.17,
  });
  const monoCool = computeColorSystem({
    harmonyRule: 'monochromatic',
    polarity: 'light',
    primaryHue: 250,
    primaryChroma: 0.17,
  });
  assert.notEqual(
    monoWarm.palette.accent,
    monoCool.palette.accent,
    'monochromatic harmony must reflect custom hue and chroma changes'
  );

  const achroNeutral = computeColorSystem({
    harmonyRule: 'achromatic-signal',
    polarity: 'dark',
    neutralTint: 'pure-neutral',
  });
  const achroSand = computeColorSystem({
    harmonyRule: 'achromatic-signal',
    polarity: 'dark',
    neutralTint: 'sand-taupe',
  });
  assert.notEqual(
    achroNeutral.palette.canvas,
    achroSand.palette.canvas,
    'achromatic-signal must reflect neutral surface warmth dropdown'
  );

  let [opt1] = synthesizeThreeOptionsFromBrief({ brief: 'Editorial design magazine' });
  opt1 = mutateOptionBlueprint(opt1, 'set-typography', {
    fontDisplay: "'Syne', 'Space Grotesk', system-ui, sans-serif",
  });
  assert.equal(opt1.system.typography.presetId, 'custom');
  const typoSys = computeTypographySystem(opt1.system.typography);
  assert.match(typoSys.resolved.name, /Custom/i);

  opt1 = mutateOptionBlueprint(opt1, 'set-color', { primaryHue: 185 });
  assert.equal(opt1.system.color.presetId, 'custom');

  // Every Brand & Story Customise control (Voice, Materiality, Latitude) must visibly transform rendered HTML
  const voices = new Set();
  for (const v of ['bold-poetic', 'candid-crafted', 'warm-human', 'technical-exact']) {
    voices.add(mutateOptionBlueprint(opt1, 'set-brand', { voiceTone: v }).html);
  }
  assert.equal(voices.size, 4, 'all 4 Voice & Copy Postures must visibly rewrite preview copy');

  const materials = new Set();
  for (const m of ['hairline-ink', 'tonal-ground', 'ambient-depth', 'paper-grain']) {
    materials.add(mutateOptionBlueprint(opt1, 'set-brand', { surfaceMaterial: m }).html);
  }
  assert.equal(materials.size, 4, 'all 4 Surface Materiality settings must visibly change preview rendering');

  const latitudes = new Set();
  for (const l of ['structured-craft', 'expressive-asymmetric', 'avant-garde-artistic']) {
    latitudes.add(mutateOptionBlueprint(opt1, 'set-brand', { artisticLatitude: l }).html);
  }
  assert.equal(latitudes.size, 3, 'all 3 Artistic Latitude settings must visibly change preview rendering');
});

test('Bug H: locking Option 2 diffs against Option 2 initial snapshot, active hardVetoes constrain new sessions, and HTTP /api/veto/remove deletes vetoes', async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-reg-h-'));
  const repoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-reg-h-repo-'));
  const runtime = await createStudioRuntime({ dataDir, pluginRoot: ROOT });
  t.after(() => runtime.close());

  let lockRes;
  for (let i = 1; i <= 3; i++) {
    const opened = await runtime.openStudio({
      brief: `Consumer craft release ${i}`,
      projectType: 'consumer_web',
      repoPath: repoDir,
    });
    const sid = opened.structuredContent.sessionId;
    // Select Option 2 (starts with 16px soft corners, whereas Option 1 starts with 2px sharp!)
    await runtime.appMutateBlueprint({
      sessionId: sid,
      action: 'select-option',
      payload: { optionId: 'opt-2' },
    });
    await runtime.appMutateBlueprint({
      sessionId: sid,
      optionId: 'opt-2',
      action: 'set-brand',
      payload: { cornerRadiusPx: 2 },
    });
    lockRes = await runtime.appLockDesign({ sessionId: sid });
  }

  assert.equal(
    lockRes.structuredContent.pendingVetoCandidate?.ruleId,
    'no-large-radii',
    'dialing Option 2 from 16px down to 2px 3x must trigger no-large-radii veto candidate'
  );

  await runtime.appConfirmVeto({ ruleId: 'no-large-radii', accept: true });

  // Newly opened session must enforce no-large-radii across all 3 options
  const nextOpen = await runtime.openStudio({
    brief: 'New consumer store after hard veto',
    projectType: 'consumer_web',
  });
  const nextFull = await runtime.appGetSession({ sessionId: nextOpen.structuredContent.sessionId });
  for (const o of nextFull.structuredContent.session.options) {
    assert.ok(
      o.system.brandStory.cornerRadiusPx <= 8,
      `option ${o.id} radius (${o.system.brandStory.cornerRadiusPx}px) must obey active no-large-radii hard veto`
    );
  }

  // HTTP bridge /api/veto/remove must actually remove the confirmed hard veto
  const bridge = runtime.getBridgeInfo();
  const delRes = await fetch(`http://127.0.0.1:${bridge.port}/api/veto/remove?key=${bridge.key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ruleId: 'no-large-radii' }),
  });
  assert.equal(delRes.status, 200);
  const delBody = await delRes.json();
  assert.equal(delBody.hardVetoes.length, 0);
});

test('Bug 20: checkSlop catches raw CSS box-shadow under no-drop-shadows veto and allows un-nested sibling shadow-md cards when no veto is active', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dc-reg-slop-'));
  const cssPath = path.join(dir, 'card.css');
  fs.writeFileSync(cssPath, '.panel { box-shadow: 0 14px 30px rgba(0, 0, 0, 0.2); }\n', 'utf8');

  const vetoReport = checkSlop({
    targetPath: cssPath,
    hardVetoes: [{ id: 'no-drop-shadows', rule: 'No drop shadows' }],
  });
  assert.equal(vetoReport.passed, false);
  assert.ok(vetoReport.findings.some((f) => f.ruleId === 'veto-no-drop-shadows'));

  const jsxPath = path.join(dir, 'Grid.tsx');
  fs.writeFileSync(
    jsxPath,
    [
      'export function Grid() {',
      '  return (<div>',
      '    <article className="p-4 shadow-md">One</article>',
      '    <article className="p-4 shadow-md">Two</article>',
      '    <article className="p-4 shadow-md">Three</article>',
      '  </div>);',
      '}',
    ].join('\n'),
    'utf8'
  );
  const cleanSiblings = checkSlop({ targetPath: jsxPath, hardVetoes: [] });
  assert.equal(cleanSiblings.findings.some((f) => f.ruleId === 'nested-shadow-cards'), false);
});

test('Bug E & I: UI source & styles never overlay proto-picker at bottom of iframe (colliding with Floating Dock), wire /api/veto/remove, check HTTP res.ok, and support Wireframe toggle-wireframe', () => {
  const styles = fs.readFileSync(path.join(ROOT, 'ui/src/styles.css'), 'utf8');
  const protoRule = styles.match(/\.proto-picker\s*\{[^}]*\}/)?.[0] || '';
  assert.doesNotMatch(
    protoRule,
    /position:\s*absolute/i,
    '.proto-picker must not be position:absolute overlapping Option 2 bottom floating dock'
  );

  const mainTs = fs.readFileSync(path.join(ROOT, 'ui/src/main.ts'), 'utf8');
  assert.match(mainTs, /\/api\/veto\/remove/, 'HTTP fallback removeVeto must hit /api/veto/remove');
  assert.match(mainTs, /!res\.ok/, 'HTTP fallback must check !res.ok and surface server errors');
  assert.match(mainTs, /EventSource/, 'HTTP fallback must subscribe to /api/events SSE for live agent updates');

  const studioTs = fs.readFileSync(path.join(ROOT, 'ui/src/studio.ts'), 'utf8');
  assert.match(studioTs, /toggle-wireframe/, 'Top-bar Wireframe Grid button must toggle across all options');
  assert.match(studioTs, /transport\.isMcpApp\s*&&\s*state\.previewUrl/, 'Pop Out button should only appear inside MCP side pane');

  const compareIframeRule = styles.match(/\.compare-iframe-box\s+iframe\s*\{[^}]*\}/)?.[0] || '';
  assert.match(
    compareIframeRule,
    /position:\s*absolute/i,
    'Compare 3 iframe must use position:absolute inside position:relative box so Chromium flex height never collapses to white'
  );

  const [sampleOpt] = synthesizeThreeOptionsFromBrief({ brief: 'Visual craft check' });
  assert.match(sampleOpt.html, /@media\s*\(min-width:\s*520px\)/, '2-col grids and left rails must activate at >=520px when Studio drawer is open');
  assert.match(sampleOpt.html, /DC_FRAME_START/, 'Blueprint HTML must include zero-flash live DOM patch markers');
});

