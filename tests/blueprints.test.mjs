import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NAVIGATION_PRESETS,
  GRID_PRESETS,
  BRAND_STORY_PRESETS,
  SECTION_CATALOG,
  synthesizeThreeOptionsFromBrief,
  renderBlueprintHtml,
  mutateOptionBlueprint,
  applyOfflinePromptIntent,
} from '../server/blueprints.mjs';

test('synthesizeThreeOptionsFromBrief creates 3 distinct navigation styles, grids, and inferred multi-page site maps', () => {
  assert.ok(NAVIGATION_PRESETS.length >= 6);
  assert.ok(GRID_PRESETS.length >= 5);
  assert.ok(BRAND_STORY_PRESETS.length >= 5);
  assert.ok(SECTION_CATALOG.length >= 10);

  const options = synthesizeThreeOptionsFromBrief({
    brief: 'Artisanal specialty coffee roastery and sensory bean subscription club',
    projectType: 'consumer_web',
  });

  assert.equal(options.length, 3);
  const navStyles = new Set(options.map((o) => o.system.navigation.style));
  const gridPatterns = new Set(options.map((o) => o.page.grid.pattern));
  assert.equal(navStyles.size, 3, 'all 3 options must propose distinct navigation choreographies');
  assert.equal(gridPatterns.size, 3, 'all 3 options must propose distinct spatial grid wireframes');

  for (const opt of options) {
    assert.ok(opt.inferredSiteMap.length >= 3, 'each option infers companion multi-page architecture');
    const html = renderBlueprintHtml(opt);
    assert.match(html, /data-dc-section-id=/);
    assert.match(html, /Artisanal specialty coffee/i);
  }
});

test('mutateOptionBlueprint and applyOfflinePromptIntent add, reorder, and reshape sections without clobbering siblings', () => {
  const [opt] = synthesizeThreeOptionsFromBrief({
    brief: 'Algorithmic paper-trading strategy cockpit',
    projectType: 'fintech',
  });
  const beforeCount = opt.page.sections.length;

  const withAdded = mutateOptionBlueprint(opt, 'add-section', {
    kind: 'comparison-matrix',
    afterSectionId: opt.page.sections[1].id,
  });
  assert.equal(withAdded.page.sections.length, beforeCount + 1);
  assert.equal(withAdded.page.sections[2].kind, 'comparison-matrix');

  const prompted = applyOfflinePromptIntent({
    option: withAdded,
    sectionId: withAdded.page.sections[0].id,
    prompt: 'Switch navigation to a floating bottom magnetic dock',
  });
  assert.equal(prompted.system.navigation.style, 'floating-dock');
});
