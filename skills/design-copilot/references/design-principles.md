# Distilled First-Principles Design Theory

Taste is not copying another company's skin. Taste comes from applying perceptual psychology, spatial proportion, typographic rhythm, color harmony math, and narrative pacing with restraint and intent.

## 1. Visual Hierarchy and Perceptual Grouping

- **The Squint Test:** Blur the screen. One focal anchor and one primary action must read first. If badges, borders, or secondary buttons compete equally, subtract chrome and widen scale contrast.
- **Gestalt Grouping Without Box Fatigue:** Group related elements through **Proximity** (`8px-12px` internal gap vs `32px-64px` between groups) and **Common Region** (subtle tonal ground shifts) before reaching for heavy card outlines.
- **Fitts's and Hick's Laws:** Give primary interactive targets generous hit areas (`>= 44x44px` on touch, `>= 36px` desktop) placed along natural cursor/thumb arcs, and progressively disclose secondary filters or edge settings inside drawers or popovers.

## 2. Wireframing, Spatial Grids, and Navigation Choreography

Validate structure and flow before ornament:
- **Six Spatial Grid Systems:**
  1. *Asymmetric Editorial (5/7 or 7/5):* Off-center tension that lets oversized headlines, photography, or live artifacts breathe without template stiffness.
  2. *Freeform Spatial Canvas:* Dedicates `>= 75%` of the viewport directly to an interactive map, canvas, chart, or media stage with peripheral floating instruments.
  3. *Asymmetric Modular Mosaic:* Multi-span cells (`8+4`, `5+7`) weighted by true content importance rather than uniform 3-card rows.
  4. *Split Inspection Workbench:* Pinned facet/stream rail paired with an inline live x-ray stage so operators inspect items without losing scroll context.
  5. *Architectural 12-Column Drafting Grid:* Continuous `1px` hairline cells and numbered coordinates where structural honesty becomes the visual signature.
  6. *Narrative Manuscript Spine:* Single measured column (`60ch-68ch`) that sequences a story fold by fold.
- **Seven Navigation Choreographies (Break the Static Top-Tab Default):**
  - Choose navigation to serve the emotional and functional posture of the product: **Floating Magnetic Dock** (bottom/side pill leaving the top horizon open), **Corner Monogram + Curtain Stage** (full-bleed typographic index on demand), **Vertical Editorial Spine** (numbered margin chapters), **Command Lens (`Ctrl+K`)**, **Scroll-Morphing Capsule**, **Collapsible Workbench Rail**, or **Minimal Hairline Horizon**.

## 3. Typography Theory and Reading Rhythm

- **Role Contrast:** Pair voices with distinct jobs (for example, high-contrast display serif or sculptural geometric display for headlines paired with an open-counter neutral or humanist sans for UI copy, plus a tabular monospace face for figures and technical metadata). Cap at 2 non-monospace families.
- **Modular Scale & Decoupled Leading:** Derive sizes from a mathematical ratio (`1.125` dense instrument, `1.200` balanced app, `1.250` editorial, `1.333` expressive, `1.414` poster sculpture). Tighten line-height as type grows (`1.0-1.12` on display headlines) and loosen it on multi-line body copy (`1.5-1.65`).
- **Measure & Numerals:** Constrain prose paragraphs to `45-75ch` (`--typeset-measure`) so the eye tracks line breaks effortlessly. Enforce `font-variant-numeric: tabular-nums` on every live number, price, percentage, and column.

## 4. Perceptual Color Theory (`OKLCH` + `60-30-10` + Harmonies)

RGB and HSL distort perceived brightness across hues. Compute palettes in perceptual **OKLCH** (`Lightness`, `Chroma`, `Hue`):
- **The `60-30-10` Budget:**
  - `60%` **Dominant Ground:** Low-chroma tinted neutrals (`warm-stone`, `cool-zinc`, `organic-olive`, `sand-taupe`, or `pure-neutral`). Avoid harsh `#000000` in dark mode; step tinted deep charcoals (`L = 0.15 -> 0.25`) to reduce halation.
  - `30%` **Secondary Structure:** Elevated surfaces, borders, and body ink hierarchy.
  - `10%` **Focal Signal:** High-intent chroma reserved for primary commitments, active states, and critical deltas.
- **Six Harmony Engines:**
  - *Monochromatic:* Single hue spine varied purely by lightness and chroma.
  - *Analogous (`±28 deg`):* Neighboring wheel hues for calm, organic cohesion.
  - *Complementary (`180 deg`):* Direct wheel opposite for decisive focal CTA contrast.
  - *Split-Complementary (`150 deg / 210 deg`):* Creative chromatic tension without harsh vibration.
  - *Triadic (`±120 deg`):* One dominant hue supported by two sparse editorial accents.
  - *Achromatic + Signal:* Architectural ink-and-paper monochrome punctuated by one electric accent.
- **Contrast Discipline:** Verify body ink (`>= 4.5:1`, ideally `>= 7:1`) and interactive controls (`>= 4.5:1` label contrast, `>= 3:1` large display/UI boundary contrast) on every lightness shift.

## 5. Brand Storytelling, Fold Pacing, and Artistic Latitude

- **Narrative Journey Arc:** Sequence pages and folds as a deliberate story: *Orientation / Intrigue -> Tangible Interactive Proof -> Frictionless Action -> Reassuring Confirmation*. Reveal secondary details only at the moment they become relevant.
- **Artistic Latitude & Multi-Page Variety:**
  - When `artisticLatitude` is `expressive-asymmetric` or `avant-garde-artistic`, break predictable box symmetry intentionally: use oversized typographic anchors, overlapping tonal planes, full-bleed stages, and custom interactive artifacts.
  - Across a multi-page website or app, keep the **voice, typography, color harmony, and navigation choreography** coherent while giving **every page its own distinct spatial layout** matched to that page's role.
