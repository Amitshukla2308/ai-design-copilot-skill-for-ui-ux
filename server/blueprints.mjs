import { COLOR_PRESETS, computeColorSystem } from './color-theory.mjs';
import { TYPOGRAPHY_PRESETS, computeTypographySystem } from './typography.mjs';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const NAVIGATION_PRESETS = Object.freeze([
  {
    id: 'floating-dock',
    name: 'Floating Magnetic Dock',
    style: 'floating-dock',
    placement: 'bottom-center',
    whyItWorks: 'Frees the entire top horizon for expressive art and content while keeping navigation resting naturally near the cursor or thumb.',
  },
  {
    id: 'editorial-spine',
    name: 'Vertical Editorial Spine',
    style: 'editorial-spine',
    placement: 'left-margin',
    whyItWorks: 'Frames the screen like an exhibition monograph with numbered chapter markers along a quiet vertical margin.',
  },
  {
    id: 'curtain-monogram',
    name: 'Corner Monogram + Curtain',
    style: 'curtain-monogram',
    placement: 'corners',
    whyItWorks: 'Reduces chrome to a corner mark and index trigger that unfolds a full-stage typographic navigation curtain on click.',
  },
  {
    id: 'command-portal',
    name: 'Command Lens (Ctrl+K)',
    style: 'command-portal',
    placement: 'top-floating',
    whyItWorks: 'Replaces static tab clutter with an intelligent search/jump capsule and contextual trail.',
  },
  {
    id: 'contextual-morph',
    name: 'Asymmetric Capsule Morph',
    style: 'contextual-morph',
    placement: 'asymmetric-top',
    whyItWorks: 'Pairs an off-grid wordmark with floating action pills that condense cleanly as the user scrolls.',
  },
  {
    id: 'split-rail',
    name: 'Collapsible Workbench Rail',
    style: 'split-rail',
    placement: 'left-rail',
    whyItWorks: 'Dedicates 100% of vertical screen height to live tables and canvases in deep multi-view workspaces.',
  },
  {
    id: 'minimal-horizon',
    name: 'Minimal Hairline Horizon',
    style: 'minimal-horizon',
    placement: 'top-hairline',
    whyItWorks: 'A whisper-thin 1px ruled top horizon used only when flat rapid destination switching is essential.',
  },
]);

export const GRID_PRESETS = Object.freeze([
  {
    id: 'asymmetric-editorial',
    name: 'Asymmetric Editorial (5 / 7)',
    pattern: 'asymmetric-editorial',
    columns: 12,
    gutterPx: 28,
    spacingRhythm: 'airy',
    bleed: 'full-bleed',
    whyItWorks: 'Breaks predictable centered symmetry with an off-center 5/7 focal split, generous negative space, and layered tension.',
  },
  {
    id: 'spatial-canvas',
    name: 'Freeform Spatial Canvas',
    pattern: 'spatial-canvas',
    columns: 12,
    gutterPx: 20,
    spacingRhythm: 'gallery',
    bleed: 'full-bleed',
    whyItWorks: 'Gives over 75% of the viewport directly to an interactive live stage with floating peripheral instruments.',
  },
  {
    id: 'modular-bento',
    name: 'Asymmetric Modular Mosaic',
    pattern: 'modular-bento',
    columns: 12,
    gutterPx: 18,
    spacingRhythm: 'balanced',
    bleed: 'framed',
    whyItWorks: 'Combines unequal module spans (7+5) so every block reflects its true information weight.',
  },
  {
    id: 'split-workbench',
    name: 'Split Inspection Workbench',
    pattern: 'split-workbench',
    columns: 12,
    gutterPx: 16,
    spacingRhythm: 'compact',
    bleed: 'framed',
    whyItWorks: 'Pins streams or facets on a focused rail while live x-ray detail updates beside it with zero page reloads.',
  },
  {
    id: 'swiss-12-col',
    name: 'Architectural 12-Col Drafting Grid',
    pattern: 'swiss-12-col',
    columns: 12,
    gutterPx: 0,
    spacingRhythm: 'balanced',
    bleed: 'framed',
    whyItWorks: 'Uses continuous 1px ruled cells and numbered coordinates to turn structural honesty into the aesthetic itself.',
  },
  {
    id: 'manuscript-spine',
    name: 'Narrative Manuscript Spine',
    pattern: 'manuscript-spine',
    columns: 1,
    gutterPx: 24,
    spacingRhythm: 'airy',
    bleed: 'framed',
    whyItWorks: 'Guides the reader down one calm narrative column with progressive drawers opening only when invited.',
  },
]);

export const BRAND_STORY_PRESETS = Object.freeze([
  {
    id: 'avant-garde-stage',
    name: 'Avant-Garde Artistic Stage',
    artisticLatitude: 'avant-garde-artistic',
    narrativeArc: 'sensory-hook-immersive-proof',
    voiceTone: 'bold-poetic',
    ctaFraming: 'invitation-led',
    cornerRadiusPx: 2,
    surfaceMaterial: 'paper-grain',
    standoutMoment: 'oversized-kinetic-sculpture',
    whyItWorks: 'Grants permission to break rigid boxes with poster-scale typography, asymmetric overlap, and memorable spatial choreography.',
  },
  {
    id: 'editorial-authority',
    name: 'Calm Editorial Authority',
    artisticLatitude: 'expressive-asymmetric',
    narrativeArc: 'thesis-evidence-commitment',
    voiceTone: 'candid-crafted',
    ctaFraming: 'outcome-led',
    cornerRadiusPx: 6,
    surfaceMaterial: 'hairline-ink',
    standoutMoment: 'interactive-proof-calculator',
    whyItWorks: 'Builds instant credibility through unhurried fold pacing, concrete proof artifacts, and zero sales hype.',
  },
  {
    id: 'tactile-human-craft',
    name: 'Tactile Human Craft',
    artisticLatitude: 'expressive-asymmetric',
    narrativeArc: 'warm-orientation-guided-choice',
    voiceTone: 'warm-human',
    ctaFraming: 'reassuring-action',
    cornerRadiusPx: 16,
    surfaceMaterial: 'tonal-ground',
    standoutMoment: 'tactile-comparison-tray',
    whyItWorks: 'Separates reading surfaces from interactive cards via soft warm tonal shifts so complex decisions feel welcoming.',
  },
  {
    id: 'precision-instrument',
    name: 'Precision High-Velocity Instrument',
    artisticLatitude: 'structured-craft',
    narrativeArc: 'instant-signal-deep-xray',
    voiceTone: 'technical-exact',
    ctaFraming: 'verb-first',
    cornerRadiusPx: 4,
    surfaceMaterial: 'hairline-ink',
    standoutMoment: 'inline-row-xray',
    whyItWorks: 'Strips away every decorative flourish so live signals, keyboard shortcuts, and state transitions feel instantaneous.',
  },
  {
    id: 'guided-story-flow',
    name: 'Chaptered Discovery Journey',
    artisticLatitude: 'expressive-asymmetric',
    narrativeArc: 'curiosity-sandbox-decision',
    voiceTone: 'clear-mentor',
    ctaFraming: 'step-by-step',
    cornerRadiusPx: 10,
    surfaceMaterial: 'ambient-depth',
    standoutMoment: 'live-receipt-preview',
    whyItWorks: 'Sequences complex choices across progressive folds so the user sees only what matters at the exact moment they need it.',
  },
]);

export const SECTION_CATALOG = Object.freeze([
  { kind: 'navigation', label: 'Navigation Choreography', variants: ['floating-dock', 'editorial-spine', 'curtain-monogram', 'command-portal', 'contextual-morph', 'split-rail', 'minimal-horizon'] },
  { kind: 'hero-stage', label: 'Focal Entry Stage', variants: ['asymmetric-sculpture', 'poster-manifesto', 'compact-operational'] },
  { kind: 'interactive-simulator', label: 'Interactive Proof Simulator', variants: ['slider-xray', 'dual-dial-sandbox', 'regime-scrubber'] },
  { kind: 'signal-ribbon', label: 'Live Signal & KPI Ribbon', variants: ['hairline-strip', 'asymmetric-callouts', 'ticker-capsule'] },
  { kind: 'filter-command-bar', label: 'Search & Applied Filter Chips', variants: ['segmented-chips', 'command-filter', 'facet-strip'] },
  { kind: 'data-workbench', label: 'Interactive Data Workbench', variants: ['split-xray-table', 'dense-ledger', 'card-mosaic'] },
  { kind: 'feature-atelier', label: 'Asymmetric Craft Showcase', variants: ['offset-7-5', 'numbered-monograph', 'interactive-tabs'] },
  { kind: 'comparison-matrix', label: 'Side-by-Side Decision Matrix', variants: ['diff-highlight', 'basis-toggle', 'compact-spec'] },
  { kind: 'story-proof-band', label: 'Narrative & Evidence Fold', variants: ['editorial-pullquote', 'provenance-timeline', 'before-after-stage'] },
  { kind: 'guided-form', label: 'Guided Input & Live Preview', variants: ['split-receipt', 'progressive-fieldgroup', 'inline-configurator'] },
  { kind: 'empty-onboarding', label: 'First-Run / Empty State Touchpoint', variants: ['guided-starter', 'sample-data-loader'] },
  { kind: 'editorial-footer', label: 'Architectural Colophon & Next-Page Portal', variants: ['next-chapter-portal', 'minimal-colophon'] },
]);

export function inferDomainContext(brief = '', projectType = 'general') {
  const cleanBrief = String(brief || 'Interactive Product Experience').trim();
  const twoWordMark = cleanBrief
    .replace(/[^A-Za-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(' ')
    .toUpperCase();

  const briefLower = cleanBrief.toLowerCase();
  const isGenericDefault =
    !cleanBrief || /^interactive product experience$|^modern interactive product experience$/i.test(cleanBrief);
  const matchTarget = isGenericDefault ? `${briefLower} ${String(projectType || '').toLowerCase()}` : briefLower;

  if (/\b(trade|trading|stock|fintech|payment|ledger|portfolio|finance|crypto|treasury)\b/.test(matchTarget)) {
    return {
      domain: 'fintech',
      brandMark: twoWordMark || 'KINETIC // LEDGER',
      headline: cleanBrief,
      subcopy: 'Live regime telemetry, risk-bounded autonomy, and zero-noise execution clarity.',
      ctaPrimary: 'Open Live Sandbox',
      ctaSecondary: 'Inspect Guardrails',
      simLabel: 'CAPITAL ALLOCATION & DRAW-DOWN SIMULATOR',
      simUnit: 'exposure',
      metrics: [
        { label: 'Sharpe Window', value: '2.41', delta: '+0.18' },
        { label: 'Max Drawdown Cap', value: '-1.80%', delta: 'Locked' },
        { label: 'Signal Latency', value: '38ms', delta: 'p95' },
      ],
      rows: [
        { name: 'Momentum Regime Alpha', tag: 'Paper-Active', stat: '+4.82%', detail: 'Volatility filter: clean · 14 simulations verified · 0 rule breaches' },
        { name: 'Mean-Reversion Basket', tag: 'Observing', stat: '+1.94%', detail: 'Awaiting liquidity spread confirmation below 6 bps' },
        { name: 'Event Sentiment Hedge', tag: 'Guarded', stat: '-0.21%', detail: 'Auto-throttled during macro announcement window' },
      ],
      siteMap: [
        { route: '/', title: 'Regime Pulse Stage', role: 'Immediate Thesis & Live Signal Proof', compositionNote: 'Asymmetric focal stage pairing live regime pulse with interactive risk simulator' },
        { route: '/workbench', title: 'Strategy Replay Canvas', role: 'Spatial Analysis & Hypothesis Testing', compositionNote: 'Full-bleed interactive chart stage with collapsible split rail and inline trade x-ray' },
        { route: '/compare', title: 'Hypothesis Matrix', role: 'Side-by-Side Run Comparison', compositionNote: 'Aligned diff matrix highlighting only parameters and drawdown variance across runs' },
        { route: '/journal', title: 'Autonomy Audit Log', role: 'Narrative Decision Provenance', compositionNote: 'Calm manuscript reading spine with expandable evidence snapshots' },
      ],
    };
  }

  if (/\b(home|homes|property|real estate|apartment|villa|listing|rent|arbor|floorplan)\b/.test(matchTarget)) {
    return {
      domain: 'real_estate',
      brandMark: twoWordMark || 'ATELIER // HABITAT',
      headline: cleanBrief,
      subcopy: 'Verified carpet-area truth, daylight orientation, and calm side-by-side home comparison without broker noise.',
      ctaPrimary: 'Explore Verified Homes',
      ctaSecondary: 'Compare True Area',
      simLabel: 'TRUE CARPET-AREA & ALL-IN OWNERSHIP CALCULATOR',
      simUnit: 'sq.ft carpet',
      metrics: [
        { label: 'Verified Carpet Ratio', value: '78.4%', delta: 'Measured' },
        { label: 'All-In Closing Clarity', value: '100%', delta: 'No hidden fees' },
        { label: 'Sun & Acoustic Score', value: '9.2 / 10', delta: 'East-South' },
      ],
      rows: [
        { name: 'Courtyard Residence 4B', tag: '1,640 sq.ft Carpet', stat: '$412k all-in', detail: 'Corner cross-ventilation · 215 sq.ft usable deck · Possession Q4' },
        { name: 'Parkline Loft 12A', tag: '1,490 sq.ft Carpet', stat: '$389k all-in', detail: 'Double-height living · Direct greenway view · Acoustic glazing' },
        { name: 'Terraced Garden 2C', tag: '1,820 sq.ft Carpet', stat: '$455k all-in', detail: 'Private 310 sq.ft terrace · Zero shared walls · EV bay included' },
      ],
      siteMap: [
        { route: '/', title: 'Architectural Entry', role: 'Sensory Orientation & Trust Proof', compositionNote: 'Editorial 5/7 stage leading with true-area transparency and tactile photography space' },
        { route: '/discover', title: 'Spatial Map & Light Canvas', role: 'Interactive Neighbourhood Exploration', compositionNote: '75% live map canvas with floating dock filters and non-intrusive preview cards' },
        { route: '/homes/:slug', title: 'Residence Monograph', role: 'Deep Floorplan & Cost Honesty', compositionNote: 'Chaptered story scroll with carpet-vs-super-area toggle and sticky visit drawer' },
        { route: '/compare', title: 'Two-Home Decision Spine', role: 'Side-by-Side Tradeoff Clarity', compositionNote: 'Pinned difference-only comparison matrix with live EMI calculator' },
      ],
    };
  }

  const inferredDomain =
    /\b(coffee|roastery|bakery|sourdough|pastry|tea|ceramic|retail|shop|club|studio|atelier)\b/.test(briefLower)
      ? 'consumer_web'
      : /\b(ai|agent|ide|api|pipeline|analytics|dashboard|telemetry|dev|code|cloud)\b/.test(briefLower)
        ? 'ai_workspace'
        : !isGenericDefault
          ? 'creative_web'
          : projectType || 'creative_web';

  return {
    domain: inferredDomain,
    brandMark: twoWordMark || 'STUDIO // EDITION',
    headline: cleanBrief,
    subcopy: 'Crafted around one unforgettable interactive moment, purposeful negative space, and effortless narrative flow.',
    ctaPrimary: 'Experience It Live',
    ctaSecondary: 'Explore the Craft',
    simLabel: 'INTERACTIVE EXPERIENCE & OUTCOME SANDBOX',
    simUnit: 'scale',
    metrics: [
      { label: 'First-Impression Clarity', value: '< 3 sec', delta: 'Focal lock' },
      { label: 'Open Breathing Room', value: '44%', delta: 'Calm floor' },
      { label: 'Interactive Response', value: '16ms', delta: '60fps' },
    ],
    rows: [
      { name: 'Signature Edition 01', tag: 'Featured', stat: '98.4 score', detail: 'Hand-tuned proportions · Tactile progressive reveal · Zero filler' },
      { name: 'Atelier Collection 02', tag: 'Seasonal', stat: '94.1 score', detail: 'Asymmetric visual pacing · Direct sensory comparison' },
      { name: 'Bespoke Archive 03', tag: 'Limited', stat: '96.8 score', detail: 'Story-first provenance drawer · Instant customization' },
    ],
    siteMap: [
      { route: '/', title: 'Sensory Story Stage', role: 'Emotional Hook & Signature Artifact', compositionNote: 'Poster-scale asymmetric stage with expressive navigation and tactile interactive proof' },
      { route: '/explore', title: 'Curated Discovery Field', role: 'Visual Browsing Without Grid Fatigue', compositionNote: 'Asymmetric mosaic canvas with live sensory filters and slide-over preview sheet' },
      { route: '/story/:slug', title: 'Deep Craft Monograph', role: 'Immersive Narrative & Specification', compositionNote: 'Editorial spine navigation with full-bleed visual chapters and calm 62ch prose' },
      { route: '/configure', title: 'Guided Bespoke Flow', role: 'Zero-Friction Personalization', compositionNote: 'Two-column guided input paired with live visual outcome receipt' },
    ],
  };
}

export function createSectionInstance(kind, ctx, variantOverride, idx = 0) {
  const spec = SECTION_CATALOG.find((s) => s.kind === kind) || SECTION_CATALOG[1];
  const variant = variantOverride || spec.variants[idx % spec.variants.length];
  const id = `sec-${kind}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    kind: spec.kind,
    label: spec.label,
    variant,
    colSpan: 12,
    props: {
      brandMark: ctx.brandMark,
      headline: ctx.headline,
      subcopy: ctx.subcopy,
      ctaPrimary: ctx.ctaPrimary,
      ctaSecondary: ctx.ctaSecondary,
      simLabel: ctx.simLabel,
      metrics: ctx.metrics,
      rows: ctx.rows,
      navItems: ctx.siteMap.map((p) => p.title),
    },
    customHtml: null,
  };
}

function enforceHardVetoesOnOption(system, grid, hardVetoes = []) {
  const vetoIds = new Set(
    (hardVetoes || []).map((v) => (typeof v === 'string' ? v : v.id)).filter(Boolean)
  );
  if (vetoIds.has('no-large-radii') && system.brandStory.cornerRadiusPx > 8) {
    system.brandStory.cornerRadiusPx = 6;
  }
  if (vetoIds.has('no-drop-shadows') && system.brandStory.surfaceMaterial === 'ambient-depth') {
    system.brandStory.surfaceMaterial = 'hairline-ink';
  }
  if (vetoIds.has('strict-monochrome-surfaces') && system.color.accentWeightPct > 8) {
    system.color.accentWeightPct = 6;
  }
  if (vetoIds.has('no-cramped-density') && grid.spacingRhythm === 'compact') {
    grid.spacingRhythm = 'airy';
  }
}

export function synthesizeThreeOptionsFromBrief({
  brief = 'Modern interactive product experience',
  projectType = 'general',
  pageRoute = '/',
  pageTitle,
  lockedSystem = null,
  ledger = null,
} = {}) {
  const ctx = inferDomainContext(brief, projectType);
  const hardVetoes = ledger?.hardVetoes || [];

  const recipes = [
    {
      id: 'opt-1',
      label: 'Asymmetric Editorial + Curtain',
      navPreset: 'curtain-monogram',
      gridPreset: 'asymmetric-editorial',
      typoPreset: 'editorial-contrast',
      colorPreset: 'split-terracotta-slate',
      brandPreset: 'avant-garde-stage',
      sections: ['navigation', 'hero-stage', 'interactive-simulator', 'feature-atelier', 'story-proof-band', 'editorial-footer'],
      whyItWorks: [
        'Replaces generic top-tab chrome with a quiet corner monogram + full-stage curtain menu so the 5/7 asymmetric story owns the screen.',
        'Pairs expressive serif display sculpture with warm split-complementary stone and terracotta on a 60-30-10 budget.',
      ],
    },
    {
      id: 'opt-2',
      label: 'Spatial Canvas + Floating Dock',
      navPreset: 'floating-dock',
      gridPreset: 'spatial-canvas',
      typoPreset: 'kinetic-condensed',
      colorPreset: 'analogous-forest-stone',
      brandPreset: 'tactile-human-craft',
      sections: ['navigation', 'hero-stage', 'filter-command-bar', 'data-workbench', 'comparison-matrix', 'editorial-footer'],
      whyItWorks: [
        'Anchors navigation in a bottom magnetic floating dock, freeing the upper canvas for hands-on filtering, x-ray inspection, and comparison.',
        'Uses calm analogous botanical-stone harmony and tactile tonal elevation instead of noisy box borders.',
      ],
    },
    {
      id: 'opt-3',
      label: 'Architectural Spine + Workbench',
      navPreset: 'editorial-spine',
      gridPreset: 'swiss-12-col',
      typoPreset: 'architectural-grotesque',
      colorPreset: 'achromatic-obsidian-signal',
      brandPreset: 'precision-instrument',
      sections: ['navigation', 'signal-ribbon', 'hero-stage', 'data-workbench', 'guided-form', 'editorial-footer'],
      whyItWorks: [
        'Runs a vertical numbered chapter spine along the left margin paired with crisp 1px architectural drafting cells and zero drop shadows.',
        'Keeps 92% of the dark obsidian surface monochrome so live tabular metrics and one electric signal guide the eye immediately.',
      ],
    },
  ];

  return recipes.map((r, idx) => {
    const navSpec = NAVIGATION_PRESETS.find((n) => n.id === r.navPreset) || NAVIGATION_PRESETS[0];
    const gridSpec = GRID_PRESETS.find((g) => g.id === r.gridPreset) || GRID_PRESETS[0];
    const typoSpec = TYPOGRAPHY_PRESETS.find((t) => t.id === r.typoPreset) || TYPOGRAPHY_PRESETS[0];
    const colorSpec = COLOR_PRESETS.find((c) => c.id === r.colorPreset) || COLOR_PRESETS[0];
    const brandSpec = BRAND_STORY_PRESETS.find((b) => b.id === r.brandPreset) || BRAND_STORY_PRESETS[0];

    const system = lockedSystem
      ? JSON.parse(JSON.stringify(lockedSystem))
      : {
          navigation: { ...navSpec, presetId: navSpec.id },
          typography: { ...typoSpec, presetId: typoSpec.id },
          color: { ...colorSpec, presetId: colorSpec.id },
          brandStory: { ...brandSpec, presetId: brandSpec.id },
        };

    const grid = {
      presetId: gridSpec.id,
      pattern: gridSpec.pattern,
      columns: gridSpec.columns,
      gutterPx: gridSpec.gutterPx,
      spacingRhythm: gridSpec.spacingRhythm,
      bleed: gridSpec.bleed,
      showWireframeOverlay: false,
    };

    const initialSnapshot = {
      colorPresetId: system.color.presetId,
      navStyle: system.navigation.style,
      cornerRadiusPx: system.brandStory.cornerRadiusPx,
      surfaceMaterial: system.brandStory.surfaceMaterial,
      accentWeightPct: system.color.accentWeightPct,
      spacingRhythm: grid.spacingRhythm,
    };

    enforceHardVetoesOnOption(system, grid, hardVetoes);

    const navStyleForSection = system.navigation.style;
    const sections = r.sections.map((kind, sIdx) =>
      createSectionInstance(
        kind,
        ctx,
        kind === 'navigation' ? navStyleForSection : undefined,
        idx + sIdx
      )
    );

    const opt = {
      id: r.id,
      label: r.label,
      brief,
      projectType: ctx.domain,
      topology: grid.pattern,
      signatureHook: `${ctx.simLabel.toLowerCase()} + live interactive section selection`,
      whyItWorks: r.whyItWorks,
      system,
      initialSnapshot,
      page: {
        pageId: pageRoute === '/' ? 'home' : pageRoute.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, ''),
        route: pageRoute,
        title: pageTitle || ctx.siteMap[0].title,
        grid,
        sections,
      },
      pages: [],
      inferredSiteMap: ctx.siteMap,
      html: '',
    };
    opt.pages = [JSON.parse(JSON.stringify(opt.page))];
    opt.html = renderBlueprintHtml(opt);
    return opt;
  });
}

function syncCurrentPageIntoPagesList(opt) {
  if (!Array.isArray(opt.pages) || opt.pages.length === 0) {
    opt.pages = [JSON.parse(JSON.stringify(opt.page))];
    return;
  }
  const idx = opt.pages.findIndex((p) => p.pageId === opt.page.pageId);
  if (idx >= 0) opt.pages[idx] = JSON.parse(JSON.stringify(opt.page));
  else opt.pages.push(JSON.parse(JSON.stringify(opt.page)));
}

export function composeCompanionPage(option, { route = '/explore', title = 'Discovery Canvas' } = {}) {
  const next = JSON.parse(JSON.stringify(option));
  syncCurrentPageIntoPagesList(next);

  const existingCount = next.pages.length;
  const pageId = route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || `page-${existingCount + 1}`;
  const already = next.pages.find((p) => p.route === route || p.pageId === pageId);
  if (already) {
    next.page = JSON.parse(JSON.stringify(already));
    next.topology = next.page.grid.pattern;
    next.html = renderBlueprintHtml(next);
    return next;
  }

  const ctx = inferDomainContext(next.brief, next.projectType);
  const roleTemplates = [
    { gridId: 'spatial-canvas', sections: ['navigation', 'filter-command-bar', 'data-workbench', 'comparison-matrix', 'editorial-footer'] },
    { gridId: 'manuscript-spine', sections: ['navigation', 'hero-stage', 'story-proof-band', 'interactive-simulator', 'guided-form', 'editorial-footer'] },
    { gridId: 'modular-bento', sections: ['navigation', 'signal-ribbon', 'feature-atelier', 'comparison-matrix', 'editorial-footer'] },
  ];
  const pick = roleTemplates[(existingCount - 1) % roleTemplates.length];
  const gridSpec = GRID_PRESETS.find((g) => g.id === pick.gridId) || GRID_PRESETS[0];

  const newPage = {
    pageId,
    route,
    title,
    grid: {
      presetId: gridSpec.id,
      pattern: gridSpec.pattern,
      columns: gridSpec.columns,
      gutterPx: gridSpec.gutterPx,
      spacingRhythm: gridSpec.spacingRhythm,
      bleed: gridSpec.bleed,
      showWireframeOverlay: Boolean(next.page?.grid?.showWireframeOverlay),
    },
    sections: pick.sections.map((kind, i) =>
      createSectionInstance(
        kind,
        { ...ctx, headline: `${title}: ${ctx.headline}` },
        kind === 'navigation' ? next.system.navigation.style : undefined,
        i + 1
      )
    ),
  };

  next.pages = [...next.pages, newPage];
  next.page = JSON.parse(JSON.stringify(newPage));
  next.topology = newPage.grid.pattern;
  next.html = renderBlueprintHtml(next);
  return next;
}

export function computeOptionCssVars(option) {
  const colorSys = computeColorSystem(option.system.color);
  const typoSys = computeTypographySystem(option.system.typography);
  const brand = option.system.brandStory || {};
  const grid = option.page.grid || {};

  const rad = Number(brand.cornerRadiusPx ?? 6);
  const rhythmMult =
    grid.spacingRhythm === 'compact'
      ? 0.82
      : grid.spacingRhythm === 'airy'
        ? 1.22
        : grid.spacingRhythm === 'gallery'
          ? 1.4
          : 1.0;

  const isDark = colorSys.palette.polarity === 'dark';
  const shadowMd =
    brand.surfaceMaterial === 'ambient-depth'
      ? isDark
        ? '0 14px 36px rgba(0,0,0,0.48)'
        : '0 12px 32px rgba(15,23,42,0.08)'
      : 'none';
  const borderWidth = brand.surfaceMaterial === 'tonal-ground' ? '0px' : '1px';

  const sp = (n) => `${Math.round(8 * n * rhythmMult)}px`;

  return {
    cssVars: {
      ...colorSys.cssVars,
      ...typoSys.cssVars,
      '--dc-radius-sm': `${Math.max(0, Math.round(rad * 0.65))}px`,
      '--dc-radius-md': `${rad}px`,
      '--dc-radius-lg': `${Math.round(rad * 1.5)}px`,
      '--dc-border-width': borderWidth,
      '--dc-shadow-md': shadowMd,
      '--dc-gutter': `${grid.gutterPx ?? 20}px`,
      '--dc-space-2': sp(1),
      '--dc-space-3': sp(1.5),
      '--dc-space-4': sp(2),
      '--dc-space-6': sp(3.2),
      '--dc-space-8': sp(4.5),
    },
    colorSys,
    typoSys,
  };
}

function shortFontName(stack = '') {
  const first = String(stack).split(',')[0].replace(/['"]/g, '').trim();
  return first || 'Sans';
}

function propagateNavigationVariantAcrossPages(opt, navStyle) {
  opt.page.sections.forEach((s) => {
    if (s.kind === 'navigation') {
      s.variant = navStyle;
      s.customHtml = null;
    }
  });
  (opt.pages || []).forEach((pg) => {
    pg.sections.forEach((s) => {
      if (s.kind === 'navigation') {
        s.variant = navStyle;
        s.customHtml = null;
      }
    });
  });
}

export function mutateOptionBlueprint(option, action, payload = {}) {
  const next = JSON.parse(JSON.stringify(option));
  const ctx = inferDomainContext(next.brief, next.projectType);

  if (action === 'set-navigation') {
    const preset = NAVIGATION_PRESETS.find((n) => n.id === payload.presetId || n.style === payload.style);
    if (preset) {
      next.system.navigation = { ...preset, presetId: preset.id, ...payload };
      propagateNavigationVariantAcrossPages(next, next.system.navigation.style);
    }
  } else if (action === 'set-grid') {
    const preset = payload.presetId ? GRID_PRESETS.find((g) => g.id === payload.presetId) : null;
    const onlyOverlayToggle =
      !payload.presetId &&
      Object.keys(payload).length === 1 &&
      Object.prototype.hasOwnProperty.call(payload, 'showWireframeOverlay');
    next.page.grid = {
      ...next.page.grid,
      ...(preset ? { ...preset, presetId: preset.id } : onlyOverlayToggle ? {} : { presetId: 'custom' }),
      ...payload,
    };
    next.topology = next.page.grid.pattern;
  } else if (action === 'set-typography') {
    const preset = payload.presetId ? TYPOGRAPHY_PRESETS.find((t) => t.id === payload.presetId) : null;
    const merged = {
      ...next.system.typography,
      ...(preset ? { ...preset, presetId: preset.id } : { presetId: 'custom' }),
      ...payload,
    };
    if (!preset) {
      merged.name = `Custom (${shortFontName(merged.fontDisplay)} + ${shortFontName(merged.fontBody)})`;
    }
    next.system.typography = merged;
  } else if (action === 'set-color') {
    const preset = payload.presetId ? COLOR_PRESETS.find((c) => c.id === payload.presetId) : null;
    next.system.color = {
      ...next.system.color,
      ...(preset ? { ...preset, presetId: preset.id } : { presetId: 'custom', name: 'Custom Palette' }),
      ...payload,
    };
  } else if (action === 'set-brand') {
    const preset = payload.presetId ? BRAND_STORY_PRESETS.find((b) => b.id === payload.presetId) : null;
    next.system.brandStory = {
      ...next.system.brandStory,
      ...(preset ? { ...preset, presetId: preset.id } : { presetId: 'custom', name: 'Custom Posture' }),
      ...payload,
    };
  } else if (action === 'add-section') {
    const newSec = createSectionInstance(payload.kind || 'feature-atelier', ctx, payload.variant);
    const afterIdx = next.page.sections.findIndex((s) => s.id === payload.afterSectionId);
    if (afterIdx >= 0) {
      next.page.sections.splice(afterIdx + 1, 0, newSec);
    } else {
      next.page.sections.push(newSec);
    }
    next.lastAddedSectionId = newSec.id;
  } else if (action === 'delete-section') {
    if (next.page.sections.length > 1) {
      next.page.sections = next.page.sections.filter((s) => s.id !== payload.sectionId);
    }
  } else if (action === 'move-section') {
    const idx = next.page.sections.findIndex((s) => s.id === payload.sectionId);
    const dir = payload.direction === 'up' ? -1 : 1;
    const swapIdx = idx + dir;
    if (idx >= 0 && swapIdx >= 0 && swapIdx < next.page.sections.length) {
      const tmp = next.page.sections[idx];
      next.page.sections[idx] = next.page.sections[swapIdx];
      next.page.sections[swapIdx] = tmp;
    }
  } else if (action === 'cycle-section-variant') {
    const sec = next.page.sections.find((s) => s.id === payload.sectionId);
    if (sec) {
      const spec = SECTION_CATALOG.find((c) => c.kind === sec.kind);
      const variants = spec ? spec.variants : ['default'];
      const nextVar = payload.variant || variants[(variants.indexOf(sec.variant) + 1) % variants.length];
      sec.variant = nextVar;
      sec.customHtml = null;
      if (sec.kind === 'navigation') {
        const navSpec = NAVIGATION_PRESETS.find((n) => n.style === nextVar);
        if (navSpec) next.system.navigation = { ...navSpec, presetId: navSpec.id };
        propagateNavigationVariantAcrossPages(next, nextVar);
      }
    }
  } else if (action === 'update-section-content') {
    const sec = next.page.sections.find((s) => s.id === payload.sectionId);
    if (sec) {
      if (payload.variant) {
        sec.variant = payload.variant;
        if (payload.customHtml === undefined) sec.customHtml = null;
      }
      if (payload.customHtml !== undefined) sec.customHtml = payload.customHtml;
      if (payload.label) sec.label = payload.label;
      if (payload.props) sec.props = { ...sec.props, ...payload.props };
    }
  } else if (action === 'add-page') {
    return composeCompanionPage(next, payload);
  } else if (action === 'switch-page') {
    syncCurrentPageIntoPagesList(next);
    const target = (next.pages || []).find((p) => p.pageId === payload.pageId);
    if (target) {
      next.page = JSON.parse(JSON.stringify(target));
      next.topology = next.page.grid.pattern;
    }
  }

  syncCurrentPageIntoPagesList(next);
  next.html = renderBlueprintHtml(next);
  return next;
}

export function applyOfflinePromptIntent({ option, sectionId, prompt = '' }) {
  const p = String(prompt || '').toLowerCase();
  let next = JSON.parse(JSON.stringify(option));
  let structuralActionTaken = false;

  if (/floating dock|bottom dock|magnetic dock/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'floating-dock' });
    structuralActionTaken = true;
  } else if (/curtain|monogram|full-screen menu/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'curtain-monogram' });
    structuralActionTaken = true;
  } else if (/editorial spine|vertical chapter|margin nav/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'editorial-spine' });
    structuralActionTaken = true;
  } else if (/split rail|collapsible rail|sidebar rail/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'split-rail' });
    structuralActionTaken = true;
  } else if (/capsule morph|asymmetric capsule/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'contextual-morph' });
    structuralActionTaken = true;
  } else if (/command|ctrl\+k|search lens/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-navigation', { presetId: 'command-portal' });
    structuralActionTaken = true;
  }

  if (/dark mode|obsidian|midnight/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-color', { polarity: 'dark' });
  } else if (/light mode|paper|ivory|warm/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-color', { polarity: 'light', neutralTint: 'warm-stone' });
  }

  if (/serif|editorial font|literary/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-typography', { presetId: 'editorial-contrast' });
  } else if (/poster|avant-garde|huge type|artistic/.test(p)) {
    next = mutateOptionBlueprint(next, 'set-typography', { presetId: 'poster-expressive' });
    next = mutateOptionBlueprint(next, 'set-brand', { presetId: 'avant-garde-stage' });
  }

  if (/add.*comparison|compare matrix/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'comparison-matrix', afterSectionId: sectionId });
  } else if (/add.*filter|search bar/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'filter-command-bar', afterSectionId: sectionId });
  } else if (/add.*table|workbench|ledger/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'data-workbench', afterSectionId: sectionId });
  } else if (/add.*simulator|slider|calculator/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'interactive-simulator', afterSectionId: sectionId });
  } else if (/add.*form|input|booking/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'guided-form', afterSectionId: sectionId });
  } else if (/add.*onboarding|empty state|starter/.test(p)) {
    next = mutateOptionBlueprint(next, 'add-section', { kind: 'empty-onboarding', afterSectionId: sectionId });
  } else if (!structuralActionTaken && sectionId && prompt.trim()) {
    const sec = next.page.sections.find((s) => s.id === sectionId);
    if (sec) {
      next = mutateOptionBlueprint(next, 'update-section-content', {
        sectionId: sec.id,
        props: {
          promptNote: prompt.trim(),
          ...(sec.kind === 'hero-stage' ? { headline: prompt.trim() } : {}),
        },
      });
    }
  }

  return next;
}

function renderPromptNoteBanner(p) {
  if (!p?.promptNote) return '';
  return `<div class="dc-prompt-note"><span class="dc-mono" style="font-size:var(--dc-text-xs);color:var(--dc-accent);font-weight:600;">DIRECTIVE:</span> <span>${esc(p.promptNote)}</span></div>`;
}

function resolveVoiceOverlay(p, brandStory = {}) {
  const tone = brandStory.voiceTone || 'candid-crafted';
  if (tone === 'bold-poetic') {
    return {
      kicker: 'EDITION 01 // SENSORY MANIFESTO',
      subcopy: `${p.subcopy || ''} Composed with unhurried rhythm, dramatic stillness, and tactile presence.`.trim(),
      ctaPrimary: `${p.ctaPrimary || 'Enter Stage'} →`,
      ctaSecondary: 'Read the Monograph',
      quote: '"Great interfaces feel less like software forms and more like walking into a thoughtfully lit room."',
    };
  }
  if (tone === 'warm-human') {
    return {
      kicker: 'WELCOME // GUIDED WALKTHROUGH',
      subcopy: `Everything here is laid out in plain language so you can explore comfortably at your own pace.`,
      ctaPrimary: `Start Together`,
      ctaSecondary: 'See How It Works',
      quote: '"Clarity is kindness: show people what matters right now and tuck the complexity away until they ask."',
    };
  }
  if (tone === 'technical-exact') {
    return {
      kicker: 'SYS.01 // DETERMINISTIC TELEMETRY',
      subcopy: `Zero-ambiguity state inspection, sub-16ms feedback loops, and strict constraint verification.`,
      ctaPrimary: `Run Live Sandbox [Enter]`,
      ctaSecondary: 'Inspect Raw Spec',
      quote: '"Precision earns trust: align every figure to a tabular baseline and verify every claim against live state."',
    };
  }
  return {
    kicker: '01 // VERIFIED PRODUCT THESIS',
    subcopy: p.subcopy || 'Crafted around one unforgettable interactive moment and purposeful negative space.',
    ctaPrimary: p.ctaPrimary || 'Experience It Live',
    ctaSecondary: p.ctaSecondary || 'Explore the Craft',
    quote: '"Every element on the screen earns its space by clarifying a real truth rather than decorating an empty box."',
  };
}

function renderSectionInner(sec, option) {
  if (sec.customHtml) return sec.customHtml;
  const p = sec.props || {};
  const voice = resolveVoiceOverlay(p, option.system?.brandStory);
  const noteBanner = renderPromptNoteBanner(p);

  switch (sec.kind) {
    case 'navigation': {
      const items = (p.navItems || ['Story', 'Canvas', 'Compare', 'Journal']).slice(0, 4);
      if (sec.variant === 'floating-dock') {
        return `<div class="dc-floating-dock" role="navigation" aria-label="Floating Dock">
          <span class="dc-dock-brand">${esc(p.brandMark)}</span>
          ${items.map((it, i) => `<button class="dc-dock-pill" data-active="${i === 0}" onclick="this.parentElement.querySelectorAll('.dc-dock-pill').forEach(function(b){b.setAttribute('data-active','false');});this.setAttribute('data-active','true');">${esc(it)}</button>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:var(--dc-space-2);">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);letter-spacing:0.08em;">${esc(p.brandMark)} // OPEN HORIZON</span>
          <span class="dc-tag">Floating Magnetic Dock Active (Bottom)</span>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'curtain-monogram') {
        return `<div style="display:flex;justify-content:space-between;align-items:center;">
          <strong class="dc-display" style="font-size:var(--dc-text-lg);letter-spacing:0.04em;">${esc(p.brandMark)}</strong>
          <button class="dc-btn-ghost dc-mono" onclick="const c=this.parentElement.nextElementSibling;c.hidden=!c.hidden;this.textContent=c.hidden?'INDEX [ + ]':'CLOSE [ x ]';">INDEX [ + ]</button>
        </div>
        <div hidden class="dc-surface" style="margin-top:var(--dc-space-3);padding:var(--dc-space-6);">
          <div class="dc-muted dc-mono" style="margin-bottom:var(--dc-space-3);">FULL-STAGE CURTAIN CHAPTERS</div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:var(--dc-space-3);">
            ${items.map((it, i) => `<div class="dc-display" style="font-size:var(--dc-text-2xl);cursor:pointer;">0${i + 1} / ${esc(it)}</div>`).join('')}
          </div>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'editorial-spine') {
        return `<aside class="dc-left-spine-nav">
          <div class="dc-mono" style="font-size:var(--dc-text-xs);letter-spacing:0.1em;color:var(--dc-accent);font-weight:600;">${esc(p.brandMark)}</div>
          <div class="dc-spine-chapters dc-mono">
            ${items.map((it, i) => `<div class="dc-spine-item" data-active="${i === 0}" onclick="this.parentElement.querySelectorAll('.dc-spine-item').forEach(function(x){x.setAttribute('data-active','false');});this.setAttribute('data-active','true');"><span>0${i + 1}</span><span>${esc(it)}</span></div>`).join('')}
          </div>
          <div class="dc-mono dc-muted" style="font-size:10px;margin-top:auto;">VERTICAL SPINE</div>
        </aside>${noteBanner}`;
      }
      if (sec.variant === 'command-portal') {
        return `<div style="max-width:680px;margin:0 auto;">
          <div class="dc-surface-elev" style="border-radius:999px;display:flex;justify-content:space-between;align-items:center;padding:10px 18px;cursor:pointer;border-color:var(--dc-accent);" onclick="const p=this.nextElementSibling;p.hidden=!p.hidden;">
            <span class="dc-muted">Search or jump in <strong style="color:var(--dc-ink);">${esc(p.brandMark)}</strong>...</span>
            <span class="dc-tag dc-mono" style="border-radius:999px;">Ctrl + K</span>
          </div>
          <div hidden class="dc-surface-elev" style="margin-top:8px;display:grid;gap:6px;">
            ${items.map((it, i) => `<div class="dc-row-item" data-active="${i === 0}"><span>Jump to ${esc(it)}</span><span class="dc-mono dc-muted">0${i + 1}</span></div>`).join('')}
          </div>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'contextual-morph') {
        return `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:start;gap:16px;padding:4px 0;">
          <div>
            <div class="dc-display" style="font-size:var(--dc-text-2xl);line-height:0.95;">${esc(p.brandMark)}</div>
            <span class="dc-mono dc-muted" style="font-size:10px;letter-spacing:0.12em;">OFF-GRID CAPSULE MORPH</span>
          </div>
          <div style="display:inline-flex;flex-wrap:wrap;gap:6px;padding:6px;border-radius:999px;background:var(--dc-surface-2);border:1px solid var(--dc-hairline);box-shadow:var(--dc-shadow-md);">
            ${items.map((it, i) => `<button class="dc-tag" style="border-radius:999px;cursor:pointer;${i === 0 ? 'background:var(--dc-accent);color:var(--dc-accent-fg);border-color:transparent;' : ''}" onclick="this.parentElement.querySelectorAll('button').forEach(function(b){b.style.background='';b.style.color='';});this.style.background='var(--dc-accent)';this.style.color='var(--dc-accent-fg)';">${esc(it)}</button>`).join('')}
          </div>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'split-rail') {
        return `<aside class="dc-left-rail-nav dc-surface">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--dc-space-3);">
            <strong style="font-size:var(--dc-text-sm);">${esc(p.brandMark)}</strong>
            <span class="dc-tag dc-mono" style="font-size:10px;">RAIL</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            ${items.map((it, i) => `<div class="dc-row-item" data-active="${i === 0}" onclick="this.parentElement.querySelectorAll('.dc-row-item').forEach(function(x){x.setAttribute('data-active','false');});this.setAttribute('data-active','true');"><span>${esc(it)}</span><span class="dc-mono dc-muted" style="font-size:10px;">0${i + 1}</span></div>`).join('')}
          </div>
          <div style="margin-top:auto;padding-top:var(--dc-space-3);border-top:1px solid var(--dc-hairline);">
            <button class="dc-btn-primary" style="width:100%;padding:8px 12px;min-height:34px;">${esc(voice.ctaPrimary)}</button>
          </div>
        </aside>${noteBanner}`;
      }
      return `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid var(--dc-hairline);padding-bottom:var(--dc-space-3);">
        <strong>${esc(p.brandMark)}</strong>
        <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;">
          ${items.map((it) => `<span class="dc-muted" style="cursor:pointer;">${esc(it)}</span>`).join('')}
          <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
        </div>
      </div>${noteBanner}`;
    }

    case 'hero-stage': {
      if (sec.variant === 'poster-manifesto') {
        return `<div class="dc-hero-block" style="padding:var(--dc-space-6) 0;position:relative;">
          <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);letter-spacing:0.12em;text-transform:uppercase;margin-bottom:var(--dc-space-3);">${esc(voice.kicker)}</div>
          <h1 class="dc-display dc-hero-title" style="font-size:var(--dc-text-4xl);max-width:16ch;">${esc(p.headline)}</h1>
          <div style="display:grid;grid-template-columns:7fr 5fr;gap:var(--dc-space-6);margin-top:var(--dc-space-6);align-items:end;">
            <p class="dc-prose">${esc(voice.subcopy)}</p>
            <div class="dc-surface dc-focal-offset" style="border-left:3px solid var(--dc-accent);">
              <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">LIVE FOCAL PROOF</div>
              <div class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);margin:6px 0;">${esc(p.metrics?.[0]?.value || '99.4%')}</div>
              <div style="display:flex;gap:8px;margin-top:var(--dc-space-3);">
                <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
              </div>
            </div>
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'compact-operational') {
        return `<div class="dc-hero-block dc-surface" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;">
          <div>
            <span class="dc-tag dc-mono">${esc(voice.kicker)}</span>
            <h1 class="dc-display dc-hero-title" style="font-size:var(--dc-text-2xl);margin-top:8px;">${esc(p.headline)}</h1>
            <p class="dc-muted" style="font-size:var(--dc-text-sm);margin-top:4px;">${esc(voice.subcopy)}</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="dc-btn-ghost">${esc(voice.ctaSecondary)}</button>
            <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
          </div>
        </div>${noteBanner}`;
      }
      return `<div class="dc-hero-block dc-grid-5-7" style="align-items:center;padding:var(--dc-space-4) 0;">
        <div>
          <span class="dc-tag">${esc(voice.kicker)}</span>
          <h1 class="dc-display dc-hero-title" style="font-size:var(--dc-text-3xl);margin-top:var(--dc-space-3);">${esc(p.headline)}</h1>
          <p class="dc-prose" style="margin-top:var(--dc-space-3);">${esc(voice.subcopy)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:var(--dc-space-4);">
            <button class="dc-btn-primary">${esc(voice.ctaPrimary)}</button>
            <button class="dc-btn-ghost">${esc(voice.ctaSecondary)}</button>
          </div>
        </div>
        <div class="dc-surface-elev dc-focal-offset" style="padding:var(--dc-space-6);">
          <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);margin-bottom:var(--dc-space-3);">SIGNATURE SNAPSHOT</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--dc-space-3);">
            ${(p.metrics || []).map((m) => `<div><div class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}</div><div class="dc-display dc-mono" style="font-size:var(--dc-text-xl);margin-top:4px;">${esc(m.value)}</div><span class="dc-mono" style="font-size:var(--dc-text-xs);color:var(--dc-accent);">${esc(m.delta)}</span></div>`).join('')}
          </div>
        </div>
      </div>${noteBanner}`;
    }

    case 'interactive-simulator': {
      if (sec.variant === 'dual-dial-sandbox') {
        return `<div class="dc-surface">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:var(--dc-space-3);">
            <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">DUAL-PARAMETER SANDBOX // ${esc(p.simLabel)}</span>
            <strong class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);" data-dual-out>$24,150</strong>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-4);">
            <label><span class="dc-muted" style="font-size:var(--dc-text-xs);">Scale Volume</span>
              <input type="range" min="10" max="250" value="115" data-dial-a style="width:100%;accent-color:var(--dc-accent);" oninput="const box=this.closest('.dc-surface');const a=Number(box.querySelector('[data-dial-a]').value);const b=Number(box.querySelector('[data-dial-b]').value);box.querySelector('[data-dual-out]').textContent='$'+(a*b).toLocaleString();" />
            </label>
            <label><span class="dc-muted" style="font-size:var(--dc-text-xs);">Intensity Factor</span>
              <input type="range" min="80" max="320" value="210" data-dial-b style="width:100%;accent-color:var(--dc-accent-2);" oninput="const box=this.closest('.dc-surface');const a=Number(box.querySelector('[data-dial-a]').value);const b=Number(box.querySelector('[data-dial-b]').value);box.querySelector('[data-dual-out]').textContent='$'+(a*b).toLocaleString();" />
            </label>
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'regime-scrubber') {
        return `<div class="dc-surface">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:var(--dc-space-3);">
            <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">SCENARIO REGIME SCRUBBER</span>
            <div style="display:flex;gap:6px;">
              <button class="dc-tag" data-val="$11,200" onclick="this.closest('.dc-surface').querySelector('[data-reg-out]').textContent=this.getAttribute('data-val');">Conservative</button>
              <button class="dc-tag" data-val="$18,400" style="border-color:var(--dc-accent);color:var(--dc-ink);" onclick="this.closest('.dc-surface').querySelector('[data-reg-out]').textContent=this.getAttribute('data-val');">Balanced</button>
              <button class="dc-tag" data-val="$29,800" onclick="this.closest('.dc-surface').querySelector('[data-reg-out]').textContent=this.getAttribute('data-val');">Expressive</button>
            </div>
          </div>
          <div class="dc-display dc-mono" data-reg-out style="font-size:var(--dc-text-3xl);">$18,400</div>
          ${noteBanner}
        </div>`;
      }
      return `<div class="dc-surface">
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;margin-bottom:var(--dc-space-3);">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">${esc(p.simLabel)}</span>
          <strong class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);" data-sim-out>$18,400</strong>
        </div>
        <input type="range" min="20" max="300" value="115" style="width:100%;accent-color:var(--dc-accent);cursor:pointer;"
          oninput="const v=Number(this.value);const box=this.closest('.dc-surface');box.querySelector('[data-sim-out]').textContent='$'+(v*160).toLocaleString();box.querySelector('[data-sim-sub]').textContent=v+' units active';" />
        <div style="display:flex;justify-content:space-between;margin-top:8px;" class="dc-mono dc-muted">
          <span>Floor: 20</span><span data-sim-sub>115 units active</span><span>Peak: 300</span>
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'signal-ribbon': {
      const metrics = p.metrics || [];
      if (sec.variant === 'asymmetric-callouts') {
        const lead = metrics[0] || { label: 'Primary Signal', value: '99.2%', delta: 'Live' };
        const rest = metrics.slice(1);
        return `<div>
          <div class="dc-grid-5-7">
            <div class="dc-surface-elev">
              <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">${esc(lead.label)}</span>
              <div class="dc-display dc-mono" style="font-size:var(--dc-text-3xl);margin-top:4px;">${esc(lead.value)}</div>
              <span class="dc-tag dc-mono" style="margin-top:8px;">${esc(lead.delta)}</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-3);">
              ${rest.map((m) => `<div class="dc-surface"><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}</span><div class="dc-mono" style="font-size:var(--dc-text-xl);margin-top:6px;font-weight:600;">${esc(m.value)}</div><span class="dc-mono" style="font-size:var(--dc-text-xs);color:var(--dc-accent);">${esc(m.delta)}</span></div>`).join('')}
            </div>
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'ticker-capsule') {
        return `<div class="dc-surface" style="border-radius:999px;padding:10px 18px;display:flex;flex-wrap:wrap;justify-content:space-around;gap:14px;align-items:center;">
          ${metrics.map((m) => `<div style="display:inline-flex;align-items:baseline;gap:8px;"><span style="width:7px;height:7px;border-radius:999px;background:var(--dc-success);display:inline-block;"></span><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}:</span><strong class="dc-mono">${esc(m.value)}</strong><span class="dc-mono" style="font-size:var(--dc-text-xs);color:var(--dc-accent);">${esc(m.delta)}</span></div>`).join('')}
        </div>${noteBanner}`;
      }
      return `<div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--dc-hairline);border-bottom:1px solid var(--dc-hairline);">
          ${metrics.map((m, i) => `<div style="padding:var(--dc-space-3);${i > 0 ? 'border-left:1px solid var(--dc-hairline);' : ''}"><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(m.label)}</span><div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;"><strong class="dc-mono" style="font-size:var(--dc-text-xl);">${esc(m.value)}</strong><span class="dc-mono" style="font-size:var(--dc-text-xs);color:var(--dc-accent-2);">${esc(m.delta)}</span></div></div>`).join('')}
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'filter-command-bar': {
      if (sec.variant === 'command-filter') {
        return `<div class="dc-surface" style="display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:10px 12px;">
          <input type="search" placeholder="Filter ${esc(p.brandMark)} records by signal, tag, or threshold..." style="width:100%;padding:8px 10px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-surface-2);color:var(--dc-ink);font:inherit;" />
          <span class="dc-tag dc-mono">Sort: Highest Signal</span>
        </div>${noteBanner}`;
      }
      if (sec.variant === 'facet-strip') {
        return `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:var(--dc-space-2) 0;border-bottom:1px solid var(--dc-hairline);">
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <span class="dc-tag">Scope: All Verified</span>
            <span class="dc-tag">Readiness: Live</span>
            <span class="dc-tag">Confidence: >= 95%</span>
          </div>
          <button class="dc-btn-ghost" style="min-height:30px;padding:4px 10px;">Reset Facets</button>
        </div>${noteBanner}`;
      }
      return `<div class="dc-surface" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:var(--dc-space-3);">
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);margin-right:4px;">ACTIVE LENS:</span>
          <button class="dc-tag" data-chip-on="true" style="cursor:pointer;border-color:var(--dc-accent);" onclick="const on=this.getAttribute('data-chip-on')==='true';this.setAttribute('data-chip-on',String(!on));this.style.opacity=on?'0.5':'1';">Verified Truth</button>
          <button class="dc-tag" data-chip-on="true" style="cursor:pointer;border-color:var(--dc-accent);" onclick="const on=this.getAttribute('data-chip-on')==='true';this.setAttribute('data-chip-on',String(!on));this.style.opacity=on?'0.5':'1';">High Signal</button>
        </div>
        <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">3 curated matches</span>
        ${noteBanner}
      </div>`;
    }

    case 'data-workbench': {
      const rows = p.rows || [];
      if (sec.variant === 'dense-ledger') {
        return `<div class="dc-surface" style="padding:0;overflow:hidden;">
          <div style="display:grid;grid-template-columns:2fr 1fr 1fr;padding:10px 14px;border-bottom:1px solid var(--dc-hairline);font-size:var(--dc-text-xs);" class="dc-mono dc-muted">
            <span>EDITION / RECORD</span><span>STATUS</span><span style="text-align:right;">SIGNAL</span>
          </div>
          ${rows.map((r, i) => `<div class="dc-row-item" data-active="${i === 0}" data-row-name="${esc(r.name)}" data-row-stat="${esc(r.stat)}" data-row-detail="${esc(r.detail)}" style="display:grid;grid-template-columns:2fr 1fr 1fr;border-radius:0;" onclick="const box=this.parentElement;box.querySelectorAll('.dc-row-item').forEach(function(el){el.setAttribute('data-active','false');});this.setAttribute('data-active','true');box.querySelector('[data-ledger-foot]').textContent=this.getAttribute('data-row-detail');">
            <strong>${esc(r.name)}</strong><span class="dc-muted">${esc(r.tag)}</span><span class="dc-mono" style="text-align:right;color:var(--dc-accent);font-weight:600;">${esc(r.stat)}</span>
          </div>`).join('')}
          <div data-ledger-foot class="dc-muted" style="padding:10px 14px;border-top:1px solid var(--dc-hairline);font-size:var(--dc-text-xs);">${esc(rows[0]?.detail || '')}</div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'card-mosaic') {
        return `<div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--dc-space-3);">
            ${rows.map((r, i) => `<div class="dc-surface" data-row-name="${esc(r.name)}" style="cursor:pointer;${i === 0 ? 'border-color:var(--dc-accent);' : ''}" onclick="this.parentElement.querySelectorAll('.dc-surface').forEach(function(c){c.style.borderColor='';});this.style.borderColor='var(--dc-accent)';"><span class="dc-tag dc-mono">${esc(r.tag)}</span><h3 class="dc-display" style="font-size:var(--dc-text-lg);margin-top:8px;">${esc(r.name)}</h3><div class="dc-mono" style="color:var(--dc-accent);margin:6px 0;font-weight:600;">${esc(r.stat)}</div><p class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.detail)}</p></div>`).join('')}
          </div>
          ${noteBanner}
        </div>`;
      }
      return `<div>
        <div class="dc-grid-5-7">
          <div class="dc-surface" style="display:flex;flex-direction:column;gap:6px;">
            <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">SELECT ITEM TO X-RAY</div>
            ${rows.map((r, i) => `<div class="dc-row-item" data-active="${i === 0}" data-row-name="${esc(r.name)}" data-row-stat="${esc(r.stat)}" data-row-detail="${esc(r.detail)}" onclick="const root=this.closest('.dc-grid-5-7');root.querySelectorAll('.dc-row-item').forEach(function(el){el.setAttribute('data-active','false');});this.setAttribute('data-active','true');root.querySelector('[data-xray-title]').textContent=this.getAttribute('data-row-name');root.querySelector('[data-xray-stat]').textContent=this.getAttribute('data-row-stat');root.querySelector('[data-xray-detail]').textContent=this.getAttribute('data-row-detail');">
              <div><strong>${esc(r.name)}</strong><div class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.tag)}</div></div>
              <span class="dc-mono" style="color:var(--dc-accent);font-weight:600;">${esc(r.stat)}</span>
            </div>`).join('')}
          </div>
          <div class="dc-surface-elev" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <span class="dc-tag dc-mono">INLINE X-RAY STAGE</span>
              <h3 class="dc-display" data-xray-title style="font-size:var(--dc-text-2xl);margin-top:var(--dc-space-2);">${esc(rows[0]?.name || 'Primary Item')}</h3>
              <div class="dc-mono" data-xray-stat style="font-size:var(--dc-text-xl);color:var(--dc-accent);margin-top:4px;">${esc(rows[0]?.stat || '')}</div>
              <p class="dc-prose" data-xray-detail style="margin-top:var(--dc-space-3);">${esc(rows[0]?.detail || '')}</p>
            </div>
            <div style="margin-top:var(--dc-space-4);padding-top:var(--dc-space-3);border-top:1px solid var(--dc-hairline);display:flex;justify-content:space-between;align-items:center;">
              <span class="dc-muted" style="font-size:var(--dc-text-xs);">Provenance verified</span>
              <button class="dc-btn-ghost">Open Detail Sheet</button>
            </div>
          </div>
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'feature-atelier': {
      const rows = p.rows || [];
      if (sec.variant === 'numbered-monograph') {
        return `<div style="display:flex;flex-direction:column;gap:var(--dc-space-3);">
          ${rows.map((r, i) => `<div style="display:grid;grid-template-columns:64px 1fr auto;align-items:baseline;gap:14px;padding:var(--dc-space-3) 0;border-bottom:1px solid var(--dc-hairline);"><span class="dc-mono dc-muted">0${i + 1} //</span><div><strong class="dc-display" style="font-size:var(--dc-text-xl);">${esc(r.name)}</strong><p class="dc-prose" style="margin-top:4px;">${esc(r.detail)}</p></div><span class="dc-tag dc-mono">${esc(r.stat)}</span></div>`).join('')}
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'interactive-tabs') {
        return `<div class="dc-surface">
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:var(--dc-space-3);">
            ${rows.map((r, i) => `<button class="dc-tag" data-tab-title="${esc(r.name)}" data-tab-body="${esc(r.detail)}" style="cursor:pointer;${i === 0 ? 'border-color:var(--dc-accent);color:var(--dc-ink);' : ''}" onclick="const box=this.closest('.dc-surface');box.querySelector('[data-at-title]').textContent=this.getAttribute('data-tab-title');box.querySelector('[data-at-body]').textContent=this.getAttribute('data-tab-body');">${esc(r.name)}</button>`).join('')}
          </div>
          <h3 class="dc-display" data-at-title style="font-size:var(--dc-text-2xl);">${esc(rows[0]?.name || 'Primary Pillar')}</h3>
          <p class="dc-prose" data-at-body style="margin-top:var(--dc-space-2);">${esc(rows[0]?.detail || '')}</p>
          ${noteBanner}
        </div>`;
      }
      return `<div>
        <div style="display:grid;grid-template-columns:7fr 5fr;gap:var(--dc-gutter);">
          <div class="dc-surface" style="padding:var(--dc-space-6);">
            <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">01 // SIGNATURE ARCHITECTURE</span>
            <h2 class="dc-display" style="font-size:var(--dc-text-2xl);margin-top:var(--dc-space-2);">${esc(rows[0]?.name || 'Primary Pillar')}</h2>
            <p class="dc-prose" style="margin-top:var(--dc-space-2);">${esc(rows[0]?.detail || '')}</p>
          </div>
          <div class="dc-surface-alt" style="padding:var(--dc-space-6);border-top:3px solid var(--dc-accent-2);">
            <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">02 // COUNTERPOINT</span>
            <h3 class="dc-display" style="font-size:var(--dc-text-xl);margin-top:var(--dc-space-2);">${esc(rows[1]?.name || 'Secondary Craft')}</h3>
            <p class="dc-prose" style="margin-top:var(--dc-space-2);">${esc(rows[1]?.detail || '')}</p>
          </div>
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'comparison-matrix': {
      const rows = (p.rows || []).slice(0, 2);
      if (sec.variant === 'basis-toggle') {
        return `<div class="dc-surface">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:var(--dc-space-3);">
            <strong class="dc-display" style="font-size:var(--dc-text-lg);">Verified Basis Comparison</strong>
            <button class="dc-btn-ghost dc-mono" style="min-height:30px;padding:4px 10px;" onclick="const m=this.getAttribute('data-alt')==='1';this.setAttribute('data-alt',m?'0':'1');this.textContent=m?'Basis: Verified Net':'Basis: Raw Gross';">Basis: Verified Net</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-3);">
            ${rows.map((r) => `<div class="dc-surface-elev"><span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.tag)}</span><div style="font-weight:600;margin-top:4px;">${esc(r.name)}</div><div class="dc-mono" style="color:var(--dc-accent);margin-top:4px;">${esc(r.stat)}</div></div>`).join('')}
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'compact-spec') {
        return `<div class="dc-surface">
          <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);margin-bottom:var(--dc-space-2);">ALIGNED SPECIFICATION DIFF</div>
          ${rows.map((r) => `<div style="display:grid;grid-template-columns:1.4fr 1fr 2fr;gap:10px;padding:8px 0;border-top:1px solid var(--dc-hairline);align-items:baseline;"><strong>${esc(r.name)}</strong><span class="dc-mono" style="color:var(--dc-accent);">${esc(r.stat)}</span><span class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.detail)}</span></div>`).join('')}
          ${noteBanner}
        </div>`;
      }
      return `<div class="dc-surface">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--dc-space-3);">
          <strong class="dc-display" style="font-size:var(--dc-text-lg);">Side-by-Side Decision Spine</strong>
          <span class="dc-tag dc-mono">Differences Highlighted</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-3);">
          ${rows.map((r) => `<div class="dc-surface-alt"><strong>${esc(r.name)}</strong><div class="dc-mono" style="font-size:var(--dc-text-lg);margin:6px 0;color:var(--dc-accent);">${esc(r.stat)}</div><p class="dc-muted" style="font-size:var(--dc-text-xs);">${esc(r.detail)}</p></div>`).join('')}
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'story-proof-band': {
      if (sec.variant === 'provenance-timeline') {
        return `<div class="dc-surface">
          <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);margin-bottom:var(--dc-space-3);">PROVENANCE &amp; VERIFICATION SEQUENCE</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--dc-space-3);">
            <div style="border-top:2px solid var(--dc-accent);padding-top:8px;"><span class="dc-mono" style="font-size:var(--dc-text-xs);">01. SOURCE</span><p class="dc-muted" style="margin-top:4px;font-size:var(--dc-text-sm);">Primary measurement captured without middleman edits.</p></div>
            <div style="border-top:2px solid var(--dc-accent-2);padding-top:8px;"><span class="dc-mono" style="font-size:var(--dc-text-xs);">02. AUDIT</span><p class="dc-muted" style="margin-top:4px;font-size:var(--dc-text-sm);">Every trade-off surfaced side by side in plain language.</p></div>
            <div style="border-top:2px solid var(--dc-hairline);padding-top:8px;"><span class="dc-mono" style="font-size:var(--dc-text-xs);">03. COMMIT</span><p class="dc-muted" style="margin-top:4px;font-size:var(--dc-text-sm);">Reversible sandbox preview before final commitment.</p></div>
          </div>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'before-after-stage') {
        return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-4);">
          <div class="dc-surface" style="opacity:0.78;"><span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">WITHOUT METHODOLOGY</span><p class="dc-prose" style="margin-top:6px;">Noisy badge walls, competing CTAs, and hidden fine-print assumptions.</p></div>
          <div class="dc-surface-elev" style="border-left:3px solid var(--dc-accent);"><span class="dc-mono" style="font-size:var(--dc-text-xs);color:var(--dc-accent);">CRAFTED CLARITY</span><p class="dc-prose" style="margin-top:6px;">One calm focal anchor, verified numbers, and progressive disclosure on demand.</p></div>
          ${noteBanner}
        </div>`;
      }
      return `<div style="padding:var(--dc-space-6);border-top:1px solid var(--dc-hairline);border-bottom:1px solid var(--dc-hairline);display:grid;grid-template-columns:4fr 8fr;gap:var(--dc-space-6);align-items:start;">
        <div class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);letter-spacing:0.08em;">STORY &amp; PROVENANCE</div>
        <div>
          <blockquote class="dc-display" style="font-size:var(--dc-text-2xl);">${esc(voice.quote)}</blockquote>
          <p class="dc-muted" style="margin-top:var(--dc-space-3);">${esc(p.promptNote || 'Progressive disclosure keeps secondary specifications tucked away until requested.')}</p>
        </div>
      </div>`;
    }

    case 'guided-form': {
      if (sec.variant === 'progressive-fieldgroup') {
        return `<div class="dc-surface">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--dc-space-3);">
            <strong class="dc-display" style="font-size:var(--dc-text-xl);">Guided 2-Step Configuration</strong>
            <span class="dc-tag dc-mono">Step 1 of 2</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--dc-space-3);margin-bottom:var(--dc-space-3);">
            <input type="text" value="${esc(p.rows?.[0]?.name || 'Primary Edition')}" aria-label="Edition" style="padding:9px 11px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-surface-2);color:var(--dc-ink);font-size:16px;" />
            <input type="text" value="${esc(p.rows?.[0]?.tag || 'Standard Cadence')}" aria-label="Cadence" style="padding:9px 11px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-surface-2);color:var(--dc-ink);font-size:16px;" />
          </div>
          <button class="dc-btn-primary">${esc(p.ctaPrimary)}</button>
          ${noteBanner}
        </div>`;
      }
      if (sec.variant === 'inline-configurator') {
        return `<div class="dc-surface-elev" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">
          <strong class="dc-display" style="font-size:var(--dc-text-lg);">Quick Launch</strong>
          <input type="text" value="${esc(p.rows?.[0]?.name || 'Primary Edition')}" aria-label="Quick Scope" style="flex:1;min-width:180px;padding:9px 11px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-canvas);color:var(--dc-ink);font-size:16px;" />
          <button class="dc-btn-primary">${esc(p.ctaPrimary)}</button>
          ${noteBanner}
        </div>`;
      }
      return `<div class="dc-grid-5-7">
        <div class="dc-surface">
          <h3 class="dc-display" style="font-size:var(--dc-text-xl);margin-bottom:var(--dc-space-3);">Configure Parameters</h3>
          <label style="display:block;margin-bottom:var(--dc-space-3);">
            <span class="dc-muted" style="font-size:var(--dc-text-xs);display:block;margin-bottom:4px;">Target Scope</span>
            <input type="text" value="${esc(p.rows?.[0]?.name || 'Primary Edition')}" style="width:100%;padding:9px 11px;border-radius:var(--dc-radius-sm);border:1px solid var(--dc-hairline);background:var(--dc-surface-2);color:var(--dc-ink);font-size:16px;" />
          </label>
          <button class="dc-btn-primary" style="width:100%;">${esc(p.ctaPrimary)}</button>
          ${noteBanner}
        </div>
        <div class="dc-surface-alt" style="display:flex;flex-direction:column;justify-content:center;">
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">LIVE OUTCOME RECEIPT</span>
          <div class="dc-display dc-mono" style="font-size:var(--dc-text-2xl);margin-top:6px;">Ready in 1 step</div>
          <p class="dc-muted" style="margin-top:6px;">Inline validation and clear focus states keep form completion effortless.</p>
        </div>
      </div>`;
    }

    case 'empty-onboarding': {
      if (sec.variant === 'sample-data-loader') {
        return `<div class="dc-surface" style="text-align:center;padding:var(--dc-space-6);">
          <span class="dc-tag dc-mono">ZERO-FRICTION SANDBOX</span>
          <h3 class="dc-display" style="font-size:var(--dc-text-2xl);margin-top:var(--dc-space-2);">Explore with Verified Sample Data First</h3>
          <p class="dc-prose" style="margin:var(--dc-space-2) auto var(--dc-space-4) auto;">Preview realistic telemetry and comparison states immediately before connecting your own records.</p>
          <button class="dc-btn-primary" onclick="this.textContent='Sample Workspace Loaded (3 Records)';">Load Sample Dataset</button>
          ${noteBanner}
        </div>`;
      }
      return `<div class="dc-surface-elev" style="display:grid;grid-template-columns:7fr 5fr;gap:var(--dc-space-4);align-items:center;">
        <div>
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">FIRST-RUN ORIENTATION</span>
          <h3 class="dc-display" style="font-size:var(--dc-text-xl);margin-top:4px;">Start Your First ${esc(p.brandMark)} Session</h3>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:var(--dc-space-3);">
            <span class="dc-tag">1. Pick Scope</span>
            <span class="dc-tag">2. Inspect Proof</span>
            <span class="dc-tag">3. Commit Cleanly</span>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="dc-btn-primary">${esc(p.ctaPrimary)}</button>
        </div>
        ${noteBanner}
      </div>`;
    }

    case 'editorial-footer': {
      const nextRoute = option.inferredSiteMap?.[1];
      if (sec.variant === 'minimal-colophon') {
        return `<footer style="padding-top:var(--dc-space-4);border-top:1px solid var(--dc-hairline);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
          <span class="dc-mono" style="font-size:var(--dc-text-xs);">${esc(p.brandMark)} // ARCHITECTURAL COLOPHON</span>
          <div style="display:flex;gap:12px;" class="dc-mono dc-muted">
            ${(option.inferredSiteMap || []).slice(0, 4).map((r) => `<span style="font-size:var(--dc-text-xs);">${esc(r.route)}</span>`).join('')}
          </div>
        </footer>${noteBanner}`;
      }
      return `<footer style="padding-top:var(--dc-space-6);border-top:1px solid var(--dc-hairline);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:16px;">
        <div>
          <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">NEXT COMPANION PAGE IN SITE ARCHITECTURE</span>
          <div class="dc-display" style="font-size:var(--dc-text-xl);margin-top:4px;">${esc(nextRoute ? `${nextRoute.title} (${nextRoute.route})` : '/explore')} →</div>
        </div>
        <span class="dc-mono dc-muted" style="font-size:var(--dc-text-xs);">${esc(p.brandMark)} · Multi-Page Methodology</span>
        ${noteBanner}
      </footer>`;
    }

    default:
      return `<div class="dc-surface"><strong>${esc(sec.label)}</strong>${noteBanner}</div>`;
  }
}

export function renderBlueprintHtml(option) {
  const { cssVars } = computeOptionCssVars(option);
  const varsDecl = Object.entries(cssVars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(' ');
  const wf = Boolean(option.page?.grid?.showWireframeOverlay);
  const gridPattern = option.page?.grid?.pattern || 'asymmetric-editorial';
  const navStyle = option.system?.navigation?.style || 'minimal-horizon';
  const latitude = option.system?.brandStory?.artisticLatitude || 'expressive-asymmetric';
  const material = option.system?.brandStory?.surfaceMaterial || 'hairline-ink';
  const hasSpine = navStyle === 'editorial-spine';
  const hasRail = navStyle === 'split-rail';
  const hasFloatingDock = navStyle === 'floating-dock';

  const sectionsHtml = (option.page?.sections || [])
    .map(
      (sec, idx) => `
      <section class="dc-sec" data-dc-section-id="${esc(sec.id)}" data-dc-section-kind="${esc(sec.kind)}" data-dc-section-label="${esc(sec.label)}" data-sec-idx="0${idx + 1}">
        <div class="dc-sec-badge">${esc(sec.label)} · ${esc(sec.variant)}</div>
        ${renderSectionInner(sec, option)}
      </section>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&family=Syne:wght@700;800&display=swap" />
  <style id="dc-live-vars">:root { ${varsDecl} }</style>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--dc-canvas);
      color: var(--dc-ink);
      font-family: var(--dc-font-body);
      font-size: var(--dc-text-base);
      line-height: var(--dc-leading-body);
      -webkit-font-smoothing: antialiased;
      padding: var(--dc-space-6);
      padding-bottom: ${hasFloatingDock ? '96px' : 'var(--dc-space-6)'};
      transition: background-color 180ms ease-out, color 180ms ease-out;
    }
    /* Surface Materiality Physics */
    body[data-material="paper-grain"] {
      background-image:
        radial-gradient(rgba(120, 95, 70, 0.07) 1px, transparent 0),
        radial-gradient(rgba(120, 95, 70, 0.04) 1px, transparent 0);
      background-size: 18px 18px;
      background-position: 0 0, 9px 9px;
    }
    body[data-material="paper-grain"] .dc-surface,
    body[data-material="paper-grain"] .dc-surface-elev {
      border-style: double;
      border-width: 3px;
    }
    body[data-material="tonal-ground"] .dc-surface,
    body[data-material="tonal-ground"] .dc-surface-elev,
    body[data-material="tonal-ground"] .dc-surface-alt {
      border-color: transparent;
    }
    body[data-material="ambient-depth"] .dc-surface,
    body[data-material="ambient-depth"] .dc-surface-elev {
      box-shadow: 0 14px 34px rgba(15, 23, 42, 0.11), 0 2px 6px rgba(15, 23, 42, 0.06);
    }

    /* Artistic Latitude Choreography */
    .dc-hero-title {
      overflow-wrap: break-word;
      word-break: break-word;
    }
    .dc-page-frame[data-latitude="avant-garde-artistic"] .dc-hero-title {
      font-size: clamp(32px, 6.2vw, calc(var(--dc-text-4xl) * 1.12)) !important;
      letter-spacing: -0.035em;
    }
    .dc-page-frame[data-latitude="avant-garde-artistic"] .dc-focal-offset {
      transform: translateY(-10px);
      border-top: 3px solid var(--dc-accent);
    }
    .dc-page-frame[data-latitude="expressive-asymmetric"] .dc-hero-block {
      border-left: 3px solid var(--dc-accent);
      padding-left: var(--dc-space-4) !important;
    }
    .dc-page-frame[data-latitude="structured-craft"] .dc-focal-offset {
      transform: none;
    }

    .dc-page-frame {
      position: relative;
      max-width: ${option.page?.grid?.bleed === 'full-bleed' ? '1280px' : '1080px'};
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: var(--dc-space-6);
    }

    body[data-has-dock="true"] {
      padding-bottom: 96px;
    }

    /* True Left Sidebar Rail & Left Vertical Editorial Spine Choreographies */
    @media (min-width: 520px) {
      .dc-page-frame[data-nav-style="split-rail"] {
        margin-left: 178px;
      }
      .dc-page-frame[data-nav-style="split-rail"] > .dc-sec[data-dc-section-kind="navigation"] {
        position: fixed;
        top: 16px;
        left: 14px;
        bottom: 16px;
        width: 168px;
        z-index: 45;
      }
      .dc-left-rail-nav {
        height: 100%;
        display: flex;
        flex-direction: column;
      }
      .dc-page-frame[data-nav-style="editorial-spine"] {
        margin-left: 136px;
      }
      .dc-page-frame[data-nav-style="editorial-spine"] > .dc-sec[data-dc-section-kind="navigation"] {
        position: fixed;
        top: 20px;
        left: 14px;
        bottom: 20px;
        width: 122px;
        z-index: 45;
      }
      .dc-left-spine-nav {
        height: 100%;
        border-right: 1px solid var(--dc-hairline);
        padding-right: 12px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
    }
    .dc-spine-chapters {
      display: flex;
      flex-direction: column;
      gap: 12px;
      font-size: var(--dc-text-xs);
    }
    .dc-spine-item {
      display: flex;
      gap: 8px;
      color: var(--dc-ink-muted);
      cursor: pointer;
    }
    .dc-spine-item[data-active="true"] {
      color: var(--dc-ink);
      font-weight: 600;
      border-left: 2px solid var(--dc-accent);
      padding-left: 6px;
    }

    /* 6 Distinct Spatial Page Grids */
    .dc-page-frame[data-grid-pattern="manuscript-spine"] {
      max-width: 680px;
      padding: var(--dc-space-4) var(--dc-space-6);
      border-left: 1px solid var(--dc-hairline);
      border-right: 1px solid var(--dc-hairline);
    }
    .dc-page-frame[data-grid-pattern="manuscript-spine"] .dc-grid-5-7 {
      grid-template-columns: 1fr;
    }
    .dc-page-frame[data-grid-pattern="swiss-12-col"] {
      border: 1px solid var(--dc-ink);
      padding: 0;
      gap: 0;
    }
    .dc-page-frame[data-grid-pattern="swiss-12-col"] > .dc-sec {
      padding: var(--dc-space-4);
      border-bottom: 1px solid var(--dc-hairline);
      border-radius: 0;
    }
    .dc-page-frame[data-grid-pattern="swiss-12-col"] > .dc-sec::before {
      content: "CELL // " attr(data-sec-idx);
      display: block;
      font-family: var(--dc-font-mono);
      font-size: 10px;
      letter-spacing: 0.1em;
      color: var(--dc-ink-muted);
      margin-bottom: 8px;
    }
    .dc-page-frame[data-grid-pattern="swiss-12-col"] .dc-surface,
    .dc-page-frame[data-grid-pattern="swiss-12-col"] .dc-surface-elev,
    .dc-page-frame[data-grid-pattern="swiss-12-col"] .dc-btn-primary,
    .dc-page-frame[data-grid-pattern="swiss-12-col"] .dc-btn-ghost {
      border-radius: 0 !important;
    }
    body:has(.dc-page-frame[data-grid-pattern="spatial-canvas"]) {
      background-image: radial-gradient(var(--dc-hairline) 1.25px, transparent 1.25px);
      background-size: 22px 22px;
    }
    .dc-page-frame[data-grid-pattern="spatial-canvas"] {
      max-width: 1340px;
    }
    @media (min-width: 520px) {
      .dc-page-frame[data-grid-pattern="modular-bento"] {
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: var(--dc-gutter);
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec {
        grid-column: span 12;
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec:not([data-dc-section-kind="navigation"]):not([data-dc-section-kind="hero-stage"]):not([data-dc-section-kind="editorial-footer"]) {
        background: var(--dc-surface-1);
        border: 1px solid var(--dc-hairline);
        border-radius: var(--dc-radius-lg);
        padding: var(--dc-space-4);
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec:not([data-dc-section-kind="navigation"]):not([data-dc-section-kind="hero-stage"]):not([data-dc-section-kind="editorial-footer"]):nth-of-type(odd) {
        grid-column: span 7;
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec:not([data-dc-section-kind="navigation"]):not([data-dc-section-kind="hero-stage"]):not([data-dc-section-kind="editorial-footer"]):nth-of-type(even) {
        grid-column: span 5;
      }
      .dc-page-frame[data-grid-pattern="modular-bento"] > .dc-sec[data-dc-section-kind="data-workbench"] {
        grid-column: span 12;
      }
      .dc-page-frame[data-grid-pattern="split-workbench"] {
        max-width: 1300px;
        display: grid;
        grid-template-columns: 5fr 7fr;
        gap: var(--dc-gutter);
        align-items: start;
      }
      .dc-page-frame[data-grid-pattern="split-workbench"] > .dc-sec[data-dc-section-kind="navigation"],
      .dc-page-frame[data-grid-pattern="split-workbench"] > .dc-sec[data-dc-section-kind="editorial-footer"] {
        grid-column: 1 / -1;
      }
      .dc-page-frame[data-grid-pattern="split-workbench"] > .dc-sec[data-dc-section-kind="hero-stage"] {
        grid-column: 1 / 2;
        position: sticky;
        top: 20px;
      }
      .dc-page-frame[data-grid-pattern="split-workbench"] > .dc-sec:not([data-dc-section-kind="navigation"]):not([data-dc-section-kind="hero-stage"]):not([data-dc-section-kind="editorial-footer"]) {
        grid-column: 2 / 3;
      }
    }
    .dc-display {
      font-family: var(--dc-font-display);
      font-weight: var(--dc-weight-display);
      letter-spacing: var(--dc-tracking-display);
      line-height: var(--dc-leading-display);
    }
    .dc-prose {
      color: var(--dc-ink-secondary);
      max-width: var(--typeset-measure);
      line-height: var(--typeset-leading);
    }
    .dc-mono { font-family: var(--dc-font-mono); font-variant-numeric: tabular-nums; }
    .dc-muted { color: var(--dc-ink-muted); }
    .dc-surface {
      background: var(--dc-surface-1);
      border: var(--dc-border-width) solid var(--dc-hairline);
      border-radius: var(--dc-radius-md);
      padding: var(--dc-space-4);
    }
    .dc-surface-elev {
      background: var(--dc-surface-2);
      border: var(--dc-border-width) solid var(--dc-hairline);
      border-radius: var(--dc-radius-lg);
      box-shadow: var(--dc-shadow-md);
      padding: var(--dc-space-4);
    }
    .dc-surface-alt {
      background: var(--dc-accent-soft);
      border: var(--dc-border-width) solid var(--dc-hairline);
      border-radius: var(--dc-radius-md);
      padding: var(--dc-space-4);
    }
    .dc-prompt-note {
      margin-top: var(--dc-space-3);
      padding: 8px 11px;
      border-radius: var(--dc-radius-sm);
      border-left: 3px solid var(--dc-accent);
      background: var(--dc-surface-2);
      font-size: var(--dc-text-xs);
      color: var(--dc-ink-secondary);
      grid-column: 1 / -1;
    }
    .dc-grid-5-7 {
      display: grid;
      grid-template-columns: 5fr 7fr;
      gap: var(--dc-gutter);
    }
    @media (max-width: 519px) {
      .dc-grid-5-7 { grid-template-columns: 1fr; }
    }
    .dc-btn-primary {
      background: var(--dc-accent);
      color: var(--dc-accent-fg);
      border: 1px solid transparent;
      border-radius: var(--dc-radius-sm);
      padding: 10px 18px;
      min-height: 40px;
      font: inherit;
      font-size: var(--dc-text-sm);
      font-weight: 600;
      cursor: pointer;
      transition: transform 150ms ease-out, opacity 150ms ease-out;
    }
    .dc-btn-primary:hover { opacity: 0.92; }
    .dc-btn-primary:active { transform: scale(0.98); }
    .dc-btn-ghost {
      background: transparent;
      color: var(--dc-ink);
      border: 1px solid var(--dc-hairline);
      border-radius: var(--dc-radius-sm);
      padding: 9px 15px;
      min-height: 40px;
      font: inherit;
      font-size: var(--dc-text-sm);
      cursor: pointer;
    }
    .dc-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: var(--dc-radius-sm);
      border: 1px solid var(--dc-hairline);
      background: var(--dc-surface-2);
      color: var(--dc-ink-secondary);
      font-size: var(--dc-text-xs);
    }
    .dc-row-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      border-radius: var(--dc-radius-sm);
      border: 1px solid transparent;
      cursor: pointer;
      transition: background-color 140ms ease-out;
    }
    .dc-row-item:hover, .dc-row-item[data-active="true"] {
      background: var(--dc-surface-2);
      border-color: var(--dc-hairline);
    }
    .dc-floating-dock {
      position: fixed;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 60;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 10px;
      border-radius: 999px;
      background: var(--dc-ink);
      color: var(--dc-canvas);
      box-shadow: 0 10px 28px rgba(0,0,0,0.22);
    }
    .dc-dock-brand {
      font-family: var(--dc-font-mono);
      font-size: 11px;
      padding: 0 8px;
      opacity: 0.75;
    }
    .dc-dock-pill {
      border: 0;
      border-radius: 999px;
      padding: 6px 12px;
      font: inherit;
      font-size: 12px;
      cursor: pointer;
      background: transparent;
      color: inherit;
      opacity: 0.75;
    }
    .dc-dock-pill[data-active="true"] {
      background: var(--dc-accent);
      color: var(--dc-accent-fg);
      opacity: 1;
      font-weight: 600;
    }
    .dc-sec {
      position: relative;
      border-radius: var(--dc-radius-md);
      transition: outline-color 140ms ease-out;
      cursor: pointer;
    }
    .dc-sec:hover {
      outline: 1px dashed var(--dc-accent);
      outline-offset: 6px;
    }
    .dc-sec[data-selected-sec="true"] {
      outline: 2px solid var(--dc-accent);
      outline-offset: 6px;
    }
    .dc-sec-badge {
      display: none;
      position: absolute;
      top: -11px;
      right: 8px;
      z-index: 10;
      background: var(--dc-accent);
      color: var(--dc-accent-fg);
      font-family: var(--dc-font-mono);
      font-size: 10px;
      padding: 2px 7px;
      border-radius: 4px;
    }
    body[data-wireframe="true"] .dc-sec-badge,
    .dc-sec[data-selected-sec="true"] .dc-sec-badge {
      display: inline-block;
    }
    body[data-wireframe="true"] .dc-sec {
      outline: 1px dashed var(--dc-ink-muted);
      outline-offset: 4px;
    }
    body[data-wireframe="true"]::before {
      content: "";
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 5;
      background-image: repeating-linear-gradient(
        to right,
        rgba(128, 128, 140, 0.07) 0,
        rgba(128, 128, 140, 0.07) calc(8.333% - 10px),
        transparent calc(8.333% - 10px),
        transparent 8.333%
      );
    }
  </style>
</head>
<body data-wireframe="${wf}" data-material="${esc(material)}" data-has-dock="${hasFloatingDock}">
  <div class="dc-page-frame" id="dc-page-frame" data-grid-pattern="${esc(gridPattern)}" data-nav-style="${esc(navStyle)}" data-latitude="${esc(latitude)}">
    <!--DC_FRAME_START-->
    ${sectionsHtml}
    <!--DC_FRAME_END-->
  </div>
  <script>
    (function() {
      function bindSections() {
        document.querySelectorAll('[data-dc-section-id]').forEach(function(el) {
          if (el.getAttribute('data-dc-bound') === '1') return;
          el.setAttribute('data-dc-bound', '1');
          el.addEventListener('click', function(ev) {
            ev.stopPropagation();
            const id = el.getAttribute('data-dc-section-id');
            document.querySelectorAll('[data-dc-section-id]').forEach(function(s) {
              s.setAttribute('data-selected-sec', String(s.getAttribute('data-dc-section-id') === id));
            });
            window.parent.postMessage({
              source: 'dc-preview',
              type: 'select-section',
              sectionId: id,
              label: el.getAttribute('data-dc-section-label')
            }, '*');
          });
        });
      }
      bindSections();

      let scrollTick = false;
      window.addEventListener('scroll', function() {
        if (scrollTick) return;
        scrollTick = true;
        requestAnimationFrame(function() {
          scrollTick = false;
          window.parent.postMessage({
            source: 'dc-preview',
            type: 'scroll',
            scrollY: window.scrollY || 0
          }, '*');
        });
      }, { passive: true });

      window.addEventListener('message', function(ev) {
        if (!ev.data || ev.data.source !== 'dc-studio') return;
        if (ev.data.cssVars) {
          const st = document.getElementById('dc-live-vars');
          if (st) {
            st.textContent = ':root { ' + Object.entries(ev.data.cssVars).map(function(e){ return e[0] + ': ' + e[1] + ';'; }).join(' ') + ' }';
          }
        }
        if (typeof ev.data.material === 'string') {
          document.body.setAttribute('data-material', ev.data.material);
        }
        if (typeof ev.data.hasDock === 'boolean') {
          document.body.setAttribute('data-has-dock', String(ev.data.hasDock));
        }
        const frame = document.getElementById('dc-page-frame');
        if (frame) {
          if (typeof ev.data.gridPattern === 'string') frame.setAttribute('data-grid-pattern', ev.data.gridPattern);
          if (typeof ev.data.navStyle === 'string') frame.setAttribute('data-nav-style', ev.data.navStyle);
          if (typeof ev.data.latitude === 'string') frame.setAttribute('data-latitude', ev.data.latitude);
          if (typeof ev.data.bleed === 'string') frame.style.maxWidth = ev.data.bleed === 'full-bleed' ? '1280px' : '1080px';
          if (typeof ev.data.frameInnerHtml === 'string') {
            frame.innerHTML = ev.data.frameInnerHtml;
            bindSections();
          }
        }
        if (typeof ev.data.scrollY === 'number' && ev.data.scrollY > 0 && !ev.data.scrollIntoView) {
          window.scrollTo(0, ev.data.scrollY);
        }
        if (ev.data.selectedSectionId) {
          let targetEl = null;
          document.querySelectorAll('[data-dc-section-id]').forEach(function(s) {
            const match = s.getAttribute('data-dc-section-id') === ev.data.selectedSectionId;
            s.setAttribute('data-selected-sec', String(match));
            if (match) targetEl = s;
          });
          if (ev.data.scrollIntoView && targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
        if (typeof ev.data.wireframe === 'boolean') {
          document.body.setAttribute('data-wireframe', String(ev.data.wireframe));
        }
      });
    })();
  </script>
</body>
</html>`;
}
