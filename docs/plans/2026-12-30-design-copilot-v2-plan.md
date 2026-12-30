# Design Copilot v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task with strict TDD verification on every task.

**Goal:** Upgrade Design Copilot to v2 with first-principles OKLCH Color Theory, Modular Typography, expressive Navigation Choreographies (floating docks, chapter spines, curtain monograms, command portals), clickable editable `PageBlueprint` sections with per-section prompts, `Preset | Customise` controls across all four design pillars, autonomous artistic multi-page `DESIGN.md` methodology export, and zero external blog or brand references.

**Architecture:** Modular Node ESM engines (`server/color-theory.mjs`, `server/typography.mjs`, `server/blueprints.mjs`, `server/exporter.mjs`, `server/index.mjs`) powering a bundled SEP-1865 MCP App (`ui/dist/studio.html`) and zero-dependency MCP server (`server/dist/mcp-entry.mjs`). All design presets are computed mathematically from first principles rather than scraped brand skins.

**Tech Stack:** Node.js `>=20`, `@modelcontextprotocol/sdk`, `@modelcontextprotocol/ext-apps`, `zod`, `esbuild`.

**Spec:** `docs/specs/2026-12-30-design-copilot-v2-design.md`

## Global Constraints

- Zero mentions of external design blogs, tutorials, or third-party brand names anywhere in tracked skill, UI, server, README, or v2 docs (verified by `tests/security-hygiene.test.mjs`).
- Zero off-loopback network egress by default; optional `DESIGN_COPILOT_LLM_URL` is contacted only when explicitly set by the user in standalone mode.
- No em dashes or en dashes in prose or generated `DESIGN.md`.
- Every Focus Stage pillar (`Wireframe, Nav & Grid`, `Typography`, `Color Theory`, `Brand & Story`) must provide both `Preset` and `Customise` views, and every canvas section must support click-to-select, add/move/delete, variant swap, and a per-section prompt box.

---

### Task 1: Clean-Room First-Principles Color Theory & Modular Typography Engines

**Files:**
- Create: `server/color-theory.mjs`
- Create: `server/typography.mjs`
- Test: `tests/color-and-typography.test.mjs`

**Interfaces:**
- Produces:
  - `COLOR_PRESETS`: 8 harmony-derived presets (`monochromatic-ink`, `analogous-forest-stone`, `split-terracotta-slate`, `complementary-cobalt-ochre`, `triadic-atelier`, `achromatic-obsidian-signal`, `ivory-espresso`, `midnight-mineral`)
  - `computeColorSystem(colorConfig) -> { palette, cssVars, contrast: { bodyRatio, ctaRatio, wcagBodyPass, wcagCtaPass } }` (OKLCH-to-sRGB math, 6 harmony rules, 5 neutral base tints, `60-30-10` surface/structure/accent tokens, WCAG luminance contrast + auto-legible CTA foreground)
  - `TYPOGRAPHY_PRESETS`: 6 role-contrasted presets (`editorial-contrast`, `architectural-grotesque`, `poster-expressive`, `precision-mono-accent`, `warm-literary`, `kinetic-condensed`)
  - `computeTypographySystem(typoConfig) -> { resolved, scalePx, cssVars }` (modular scale `1.125` to `1.414`, `--dc-text-xs..4xl`, `--typeset-size`, `--typeset-leading`, `--typeset-flow`, `--typeset-measure`)

- [ ] **Step 1: Write failing tests in `tests/color-and-typography.test.mjs`**
- [ ] **Step 2: Run `node --test tests/color-and-typography.test.mjs` to verify RED**
- [ ] **Step 3: Implement `server/color-theory.mjs` and `server/typography.mjs`**
- [ ] **Step 4: Run tests to verify GREEN and commit**

---

### Task 2: Expressive Navigation, Editable `PageBlueprint` Composer & Brand/Story Presets

**Files:**
- Create: `server/blueprints.mjs`
- Test: `tests/blueprints.test.mjs`

**Interfaces:**
- Consumes: `computeColorSystem` (`server/color-theory.mjs`), `computeTypographySystem` (`server/typography.mjs`)
- Produces:
  - `NAVIGATION_PRESETS` (7 non-dogmatic navigation styles: `floating-dock`, `editorial-spine`, `curtain-monogram`, `command-portal`, `contextual-morph`, `split-rail`, `minimal-horizon`)
  - `GRID_PRESETS` (6 spatial grids including `asymmetric-editorial` and `spatial-canvas`)
  - `BRAND_STORY_PRESETS` (5 creative postures with `artisticLatitude`: `structured-craft`, `expressive-asymmetric`, `avant-garde-artistic`)
  - `SECTION_CATALOG` (12 functional section types built on accessible component patterns)
  - `synthesizeThreeOptionsFromBrief({ brief, projectType, pageRole?, lockedSystem? }) -> Array<StudioOptionV2>` (infers product domain, companion multi-page site map, and 3 distinct full-styled `PageBlueprint` + `DesignSystemState` combinations)
  - `renderBlueprintHtml(option) -> string` (renders complete interactive HTML with `data-dc-section-id` click selection, wireframe grid overlay support, expressive navigation, and artistic asymmetry)
  - `applyOfflinePromptIntent({ option, sectionId?, prompt }) -> StudioOptionV2`

- [ ] **Step 1: Write failing tests in `tests/blueprints.test.mjs`**
- [ ] **Step 2: Run `node --test tests/blueprints.test.mjs` to verify RED**
- [ ] **Step 3: Implement `server/blueprints.mjs`**
- [ ] **Step 4: Run tests to verify GREEN and commit**

---

### Task 3: Autonomous Multi-Page `DESIGN.md` Exporter & v2 MCP Server Tools

**Files:**
- Modify: `server/exporter.mjs`
- Modify: `server/index.mjs`
- Modify: `server/bridge.mjs`
- Modify: `tests/exporter.test.mjs`
- Modify: `tests/server-tools.test.mjs`

**Interfaces:**
- Produces:
  - Upgraded `exportDesignArtifacts` outputting creative-direction `DESIGN.md` (Aesthetic Thesis, Artistic Latitude & Rule-Breaking Permission, Navigation Choreography, Modular Typography, OKLCH `60-30-10` Color Theory + WCAG report, Brand & Storytelling Voice, Locked Anchor Page Blueprint, and **Autonomous Multi-Page Creative Mandate** with inferred companion routes) + `tokens.css`
  - New/upgraded MCP & App tools:
    - `open_studio({ brief?, title?, projectType?, repoPath?, pageRoute?, options? })`
    - `update_studio_section({ sessionId, optionId?, sectionId, customHtml?, label?, props?, navStyle? })` (lets the coding agent hot-inject bespoke artistic HTML into a prompted section!)
    - `app_mutate_blueprint({ sessionId, optionId, action, payload })` (0ms add/delete/move/variant-swap sections, switch pages/`+ Add Page`, or update any of the 4 pillars' `Preset`/`Customise` settings)
    - `app_submit_prompt({ sessionId, scope: 'raw-brief' | 'section', sectionId?, prompt })` (executes via optional `DESIGN_COPILOT_LLM_URL` or returns structured agent prompt for `app.sendMessage()`)

- [ ] **Step 1: Update `tests/exporter.test.mjs` and `tests/server-tools.test.mjs` with failing v2 assertions**
- [ ] **Step 2: Run tests to verify RED**
- [ ] **Step 3: Upgrade `server/exporter.mjs`, `server/index.mjs`, and `server/bridge.mjs`**
- [ ] **Step 4: Run tests to verify GREEN and commit**

---

### Task 4: v2 Studio UI (`Preset | Customise` Across All 4 Pillars + Clickable Sections + Per-Section Prompts + Multi-Page Bar)

**Files:**
- Modify: `ui/src/styles.css`
- Modify: `ui/src/studio.ts`
- Modify: `ui/src/main.ts`
- Modify: `tests/ui-bundle.test.mjs`

**Interfaces:**
- Produces:
  - Rebuilt `ui/dist/studio.html` & `server/dist/mcp-entry.mjs`:
    - Top Raw-Input Brief bar + Multi-Page Switcher (`[Entry /] [+ Add Page]`) + `Compare 3` / `Focus Stage` / `Wireframe Grid` toggles.
    - Interactive canvas where clicking any section selects `data-dc-section-id`, highlights it, and surfaces the **Selected Section Inspector** (`Variant`, `Up/Down`, `+ Add Section Below`, `Delete`, and **`Prompt this section...`** input + `Apply`).
    - Right-hand drawer with the 4 progressive discipline tabs (`1. Wireframe & Nav`, `2. Typography`, `3. Color Theory`, `4. Brand & Story`), each having a **`Preset` | `Customise`** segmented toggle and live WCAG contrast badge.

- [ ] **Step 1: Update `tests/ui-bundle.test.mjs` to assert v2 pillars (`Preset`, `Customise`, `Typography`, `Color Theory`, `Brand`, `Prompt this section`, navigation styles)**
- [ ] **Step 2: Run test to verify RED**
- [ ] **Step 3: Implement v2 `ui/src/*` and run `npm run build:ui`**
- [ ] **Step 4: Run `node --test tests/ui-bundle.test.mjs` to verify GREEN and commit**

---

### Task 5: Clean-Room First-Principles Skill References, Zero-External-Mention Purge, Reinstall & Visual POC

**Files:**
- Delete: `THIRD_PARTY_NOTICES.md`, old brand-derived `skills/design-copilot/references/grammars/*.json`, `scripts/seed-grammars.mjs`
- Create: `skills/design-copilot/references/design-principles.md`
- Create: `skills/design-copilot/references/functional-blueprints.md`
- Modify: `skills/design-copilot/SKILL.md`
- Modify: `skills/design-copilot/references/craft-floor.md`
- Modify: `skills/design-copilot/references/picker-harness.md`
- Modify: `README.md`
- Modify: `tests/security-hygiene.test.mjs`

- [ ] **Step 1: Update `tests/security-hygiene.test.mjs` to fail on any mention of external blogs/brands (`figma`, `linear`, `stripe`, `airbnb`, `vercel`, `raycast`, `notion`, `anthropic`, `runway`, `refactoring ui`, etc.)**
- [ ] **Step 2: Run `node --test tests/security-hygiene.test.mjs` to verify RED**
- [ ] **Step 3: Purge legacy files/mentions, write first-principles `design-principles.md`, `functional-blueprints.md`, updated `SKILL.md`, and `README.md`, rebuild bundles, run full `npm test`, and reinstall via `npm run install:local`**
- [ ] **Step 4: Launch live v2 Studio in browser, capture host-verified screenshots of `Compare 3` (expressive navigation + artistic variance) and `Focus Stage` (`Preset | Customise` on Typography/Color Theory/Brand + Selected Section Prompt), inspect visually, and commit**
