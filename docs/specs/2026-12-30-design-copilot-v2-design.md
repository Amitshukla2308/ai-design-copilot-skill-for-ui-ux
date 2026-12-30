# Design Copilot v2 Architecture Specification

Date: 2026-12-30
Status: Approved for Implementation
Target Repository: `ai-design-copilot-skill-for-ui-ux`

## 1. Core Thesis

AI coding agents default to repetitive interfaces (sticky top tab bars, centered SaaS hero boxes, uniform 3-card grids) for two structural reasons: token prediction averages common public boilerplate, and rigid rule checklists strip away artistic judgment. Meanwhile, non-designer builders have sharp product and visual instincts when looking at real interfaces, yet should neither have to learn CSS jargon nor answer twenty mechanical questions for every page of their website.

Design Copilot v2 separates **Functional Capability** (what a product and its pages need to do, built on accessible headless primitives) from **First-Principles Design Craft and Art Direction**:

1. **Full-fidelity `Compare 3` from raw input:** Starting from a plain-English product brief, the Studio synthesizes three complete, styled end-to-end directions that diverge across page wireframe structure, grid geometry, **navigation choreography** (floating docks, vertical editorial spines, curtain monograms, command lenses, contextual morphing bars, split rails), typography, perceptual color harmony, and storytelling posture.
2. **Editable page sections + per-section prompts in `Focus Stage`:** Every section on the canvas (including navigation) is an editable block. Users can click any section to add, remove, reorder, switch variants, or type a natural-language prompt targeting only that section (executed via the active coding agent over MCP, or directly via an optional local/OpenAI-compatible `DESIGN_COPILOT_LLM_URL` endpoint in standalone mode).
3. **`Preset` vs `Customise` across the four design disciplines:** The Focus Stage inspector organizes decisions in the sequence a human designer thinks, giving every pillar a fast **`Preset`** browser alongside a granular **`Customise`** workbench:
   - **1. Wireframe, Navigation & Grid**
   - **2. Typography**
   - **3. Color Theory**
   - **4. Brand, Storytelling & Artistic Latitude**
4. **Autonomous Multi-Page Creative Methodology (`DESIGN.md`):** Locking the anchor prototype exports `tokens.css` and a `DESIGN.md` written as a **Creative Director's Mandate** rather than a rigid box template. Based on the user's locked aesthetic thesis, navigation choreography, color harmony, typographic voice, and **Artistic Latitude** (`Structured Craft` / `Expressive Asymmetric` / `Avant-Garde Artistic`), the agent autonomously infers and art-directs distinct, purpose-built layouts for every other page of the website or app without nagging the user with repetitive questionnaires.

## 2. Clean-Room First-Principles Policy

- Every principle, preset, harmony formula, typographic scale, navigation pattern, and storytelling framework in this repository is authored from universal first-principles design theory (visual perception, Gestalt grouping, modular proportion, perceptual OKLCH color math, WCAG contrast, and narrative pacing).
- Zero external design blogs, proprietary brands, or third-party tutorial sites are named or copied anywhere in the skill, UI, server, or documentation.

## 3. Data Model: `PageBlueprint` and Four-Pillar Design System

Each option in a Studio session combines a **`DesignSystemState`** (the methodology that carries across the whole website) with a **`PageBlueprint`** (the bespoke wireframe and section composition for the current page):

```json
{
  "system": {
    "navigation": {
      "presetId": "floating-dock",
      "style": "floating-dock",
      "placement": "bottom-center",
      "behavior": "magnetic-translucent"
    },
    "typography": {
      "presetId": "editorial-contrast",
      "fontDisplay": "'Instrument Serif', 'Newsreader', Georgia, serif",
      "fontBody": "'Inter', system-ui, sans-serif",
      "fontMono": "'JetBrains Mono', monospace",
      "scaleRatio": 1.25,
      "baseSizePx": 16,
      "headingWeight": "500",
      "trackingDisplay": "-0.025em",
      "leadingBody": 1.55,
      "measureCh": 64
    },
    "color": {
      "presetId": "split-terracotta-ink",
      "harmonyRule": "split-complementary",
      "polarity": "light",
      "primaryHue": 24,
      "primaryChroma": 0.16,
      "neutralTint": "warm-stone",
      "accentWeightPct": 10
    },
    "brandStory": {
      "presetId": "kinetic-editorial",
      "artisticLatitude": "expressive-asymmetric",
      "narrativeArc": "intrigue-proof-action",
      "voiceTone": "candid-crafted",
      "ctaFraming": "outcome-led",
      "cornerRadiusPx": 6,
      "surfaceMaterial": "tonal-paper",
      "standoutMoment": "interactive-hero-artifact"
    }
  },
  "page": {
    "pageId": "home",
    "route": "/",
    "title": "Primary Experience",
    "pageRole": "entry-story",
    "grid": {
      "presetId": "asymmetric-editorial",
      "pattern": "asymmetric-editorial",
      "columns": 12,
      "gutterPx": 24,
      " bleed": "full-bleed-stages",
      "spacingRhythm": "airy",
      "showWireframeOverlay": false
    },
    "sections": [
      {
        "id": "sec-nav",
        "kind": "navigation",
        "label": "Navigation Choreography",
        "variant": "floating-dock",
        "colSpan": 12,
        "props": { "brandMark": "Atelier", "items": ["Story", "Explorer", "Compare", "Start"] }
      },
      {
        "id": "sec-hero",
        "kind": "hero-stage",
        "label": "Asymmetric Focal Stage",
        "variant": "split-artifact",
        "colSpan": 12,
        "props": { "headline": "...", "subcopy": "...", "cta": "..." },
        "customHtml": null
      }
    ]
  },
  "inferredSiteMap": [
    { "route": "/", "role": "Immersive Entry & Interactive Proof", "compositionNote": "Asymmetric stage with oversized display type and live interactive focal object" },
    { "route": "/explore", "role": "Spatial Discovery Canvas", "compositionNote": "75% interactive canvas/filter field with floating dock and slide-over detail sheet" },
    { "route": "/detail/:id", "role": "Deep Narrative & Decision Spine", "compositionNote": "Editorial scroll spine paired with a pinned summary/action card" }
  ]
}
```

## 4. The Four Progressive Inspector Pillars (`Preset` | `Customise`)

Every pillar in the right-hand Focus Stage drawer presents a two-tab switch (`Preset` | `Customise`):

### Pillar 1: Wireframe, Navigation & Grid
- **Preset:**
  - *Navigation Choreography Presets (7):* `Floating Magnetic Dock`, `Vertical Editorial Spine`, `Corner Monogram + Curtain Stage`, `Command Lens (Ctrl+K)`, `Scroll-Morphing Capsule`, `Collapsible Split Rail`, `Minimal Horizon`.
  - *Page Grid & Wireframe Presets (6):* `Asymmetric Editorial`, `Freeform Spatial Canvas`, `Modular Bento`, `Split Workbench`, `Swiss 12-Column`, `Manuscript Spine`.
  - *`+ Add Section` Library (12 functional building blocks):* `Hero / Focal Stage`, `Interactive Simulator / Sandbox`, `KPI & Signal Ribbon`, `Filter & Search Bar`, `Data Table`, `Asymmetric Feature Showcase`, `Comparison Matrix`, `Story / Proof Band`, `Guided Form / FieldGroup`, `Slide-Over Detail Sheet`, `Empty / Onboarding State`, `Editorial Footer`.
- **Customise:**
  - Grid column count (`1`, `3`, `6`, `12`), Spacing Rhythm (`Compact`, `Balanced`, `Airy`, `Gallery`), Container Flow (`Framed` vs `Full-Bleed`), `Wireframe Grid Overlay` toggle, and drag/click section reordering (`Up` / `Down` / `Span` / `Delete`).

### Pillar 2: Typography
- **Preset:** Scrollable live-rendered typography systems (*Editorial Serif & Humanist Sans*, *Architectural Grotesque & Mono*, *Poster Display & Clean Sans*, *Precision Technical Mono-Accent*, *Warm Literary Old-Style*, *Kinetic Condensed Display*).
- **Customise:** Display Font family, Body Font family, Monospace Font family, Modular Scale Ratio (`1.125` Instrument, `1.200` Balanced, `1.250` Editorial, `1.333` Expressive, `1.414` Poster Art), Heading Weight (`400`-`700`), Display Letter-Spacing (`-0.04em` to `0.02em`), Body Line-Height (`1.35` to `1.7`), and Reading Measure (`48ch` to `75ch`, driving `--typeset-size`, `--typeset-leading`, `--typeset-flow`, `--typeset-measure`).

### Pillar 3: Color Theory (Perceptual OKLCH + `60-30-10`)
- **Preset:** Scrollable palettes synthesized mathematically from color-harmony laws on a `60%` surface / `30%` structure / `10%` accent budget (*Monochromatic Ink & Paper*, *Analogous Botanical Stone*, *Split-Complementary Terracotta & Slate*, *Complementary Deep Cobalt & Ochre*, *Triadic Atelier Primary*, *Achromatic Obsidian & Electric Signal*, *Warm Ivory & Espresso*, *Midnight Mineral*).
- **Customise:**
  - Color Harmony Rule (`Monochromatic`, `Analogous`, `Complementary`, `Split-Complementary`, `Triadic`, `Achromatic Signal`)
  - Primary Hue (`0-360` deg slider), Chroma Intensity (`Subtle`, `Balanced`, `Vivid`), Light/Dark Polarity (`Light`, `Dark`)
  - Neutral Base Tint (`Pure Neutral`, `Warm Stone`, `Cool Zinc`, `Organic Olive`, `Sand Taupe`)
  - Accent Budget (`Strict 5%`, `Balanced 10%`, `Expressive 18%`)
  - Live **WCAG Contrast Readout** computing exact luminance contrast ratio (e.g. `13.8:1 AAA` on body ink, `5.1:1 AA` on primary CTA) and auto-clamping foreground lightness so text never drops below readable thresholds.

### Pillar 4: Brand, Storytelling & Artistic Latitude
- **Preset:** Scrollable creative direction postures (*Avant-Garde Artistic Stage*, *Calm Editorial Authority*, *Tactile Human Craft*, *High-Velocity Precision Instrument*, *Guided Discovery Narrative*).
- **Customise:**
  - **Artistic Latitude:** `Structured Craft` (clean grid alignment) | `Expressive Asymmetric` (intentional scale jumps, off-center focal tension, bleed bands) | `Avant-Garde Artistic` (typographic poster moments, overlapping layers, unconventional spatial navigation, bespoke visual storytelling).
  - Narrative Pacing (`Immediate Utility`, `Intrigue -> Proof -> Action`, `Chaptered Story Scroll`), Voice Tone (`Candid & Direct`, `Warm & Human`, `Poetic & Editorial`, `Technical & Exact`), Corner Geometry (`0px Razor`, `6px Crisp`, `14px Tactile`, `22px Sculpted`), Surface Materiality (`1px Hairlines`, `Tonal Ground Shifts`, `Soft Ambient Depth`, `Subtle Paper Grain`), and Standout Moment slot.

## 5. Per-Section Click Selection and Prompt Mutation Flow

1. Every rendered section in Focus Stage carries `data-dc-section-id="<id>"`. Clicking a section highlights it on the canvas and opens the **Selected Section Bar** (both floating above the section and at the top of the drawer):
   - Quick actions: `VariantCycle`, `Move Up`, `Move Down`, `+ Add Below`, `Delete`.
   - **Section Prompt Input:** *"Describe how to reshape or restyle this section..."* + `Apply`.
2. Execution modes for Raw Brief & Section Prompts:
   - **Inside Antigravity (`hostCapabilities.message` available):** Calling `Apply` saves the pending prompt target (`sessionId`, `sectionId`, `prompt`) via `app_request_prompt` and invokes `app.sendMessage()` asking the active coding agent to call `update_studio_section` (or `open_studio` for a full 3-option regeneration), which hot-updates the Focus Stage immediately.
   - **Optional Local / OpenAI-Compatible Endpoint (`DESIGN_COPILOT_LLM_URL`):** When configured (for example `http://127.0.0.1:8888/v1`), `app_request_prompt` can synthesize updated section HTML/blueprint directly in standalone browser mode without requiring an active chat host.
   - **Instant Offline Blueprint Parser (Zero-LLM Fallback):** Common structural prompts (e.g., *"add a filter bar and data table"*, *"switch to floating dock navigation"*, *"add comparison matrix"*) also resolve immediately through a fast local intent mapper when no LLM endpoint or chat host is attached.

## 6. Autonomous Multi-Page Synthesis via `DESIGN.md`

When the user clicks **Lock & Build**, `server/exporter.mjs` writes `tokens.css` and `DESIGN.md`:

- **Global Creative Direction & Tokens:** Typography scale, OKLCH `60-30-10` color palette, Brand voice, Artistic Latitude rules, and **Navigation Choreography** (explicitly instructing the agent to build the chosen navigation pattern rather than reverting to default static top tabs).
- **Locked Anchor Page Blueprint:** Exact ordered section stack, grid geometry, and custom section overrides for the page designed in Studio.
- **Autonomous Multi-Page Mandate & Inferred Site Architecture:** Lists the inferred companion pages for the product and instructs the coding agent:
  - Do **not** interrogate the user with layout questionnaires for every remaining page, and do **not** stamp the anchor page's layout onto other routes.
  - Use the locked `artisticLatitude`, typography, color harmony, and navigation choreography to invent purpose-built spatial compositions for each remaining page (for example, pairing an asymmetric editorial landing entry with a spatial discovery canvas on `/explore` and a focused split decision spine on `/detail`), only reopening Studio if the user asks to visually compare options for a specific route.
  - Users can also optionally switch or add pages inside Studio (`Pages: [Entry] [+ Page]`) whenever they *want* hands-on visual control over another page.
