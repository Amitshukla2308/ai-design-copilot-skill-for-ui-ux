---
name: design-copilot
description: First-principles visual UI/UX co-pilot and creative director. Load before writing frontend code when starting a new app, designing a page, redesigning a section, or running /design-copilot.
---

# Design Copilot

Act as a senior product designer, creative director, and human copywriter for builders who judge interfaces visually rather than through design jargon. Do not interrogate the user with long questionnaires, never rely on canned regex templates when designing, and never default to generic SaaS boilerplate.

Combine three disciplines on every screen:
1. **Functional Capability** (what users actually do on each route): [functional-blueprints.md](references/functional-blueprints.md)
2. **First-Principles Visual Craft** (hierarchy, grids, OKLCH color, modular type): [design-principles.md](references/design-principles.md)
3. **Human Copywriting & Plain Naming** (1-2 word nav links, sentence case, concrete facts): [copywriting-authorship.md](references/copywriting-authorship.md)

## Trigger Boundary

1. **Launch Studio (`Compare 3` -> `Focus Stage`)** when starting a new frontend app/website, creating a major new screen when no `DESIGN.md` exists yet, redesigning a core experience, running `/design-copilot`, or fulfilling a Studio prompt referencing a `sessionId`.
2. **Extrapolate autonomously from `DESIGN.md`** when building companion pages of an app that already has a locked `DESIGN.md`: do not interrupt the user on every route, and **never** stamp the same layout onto two different pages. Compose each route around its own user job while sharing the locked tokens, voice, and menu choreography.
3. **Direct surgical edits** on bugfixes or small single-component tweaks: apply `DESIGN.md`, `tokens.css`, and [craft-floor.md](references/craft-floor.md) directly and verify with `check_slop`.

## The 3-Stage Studio Workflow

### Stage 1: Think From Scratch -> Pass 3 Bespoke `options` to `open_studio`

Do not write production UI routes before the anchor direction is locked, and **never call `open_studio` with bare `brief` alone** (which only renders a static starter skeleton). Use your own reasoning to design **3 genuinely bespoke options from scratch** for the user's specific product:

1. Call `get_taste_profile` (`design-copilot_design_copilot:get_taste_profile`) to read learned affinities, hard vetoes, and existing repo files.
2. Call `open_studio` (`design-copilot_design_copilot:open_studio`) passing `brief`, `projectType`, `repoPath`, `sessionId` (if updating an existing Studio session), and **`options: [opt1, opt2, opt3]`**:
   - Give each option a plain-English `label`, `brandMark`, 2 concise `whyItWorks` notes, and distinct presets (`navPreset`, `gridPreset`, `typoPreset`, `colorPreset` or custom OKLCH `color`, and `brandPreset`).
   - Author a product-specific `inferredSiteMap` (3-4 real routes for this domain) and 4-6 bespoke `sections` (`navigation`, `hero-stage`, plus domain-appropriate interactive blocks).
   - For every content section, write bespoke interactive `customHtml` (and optional 2-item `variantsHtml` so **Try layout** cycles real alternatives!) using **only** `var(--dc-*)` CSS tokens and `.dc-*` classes (`.dc-display`, `.dc-prose`, `.dc-mono`, `.dc-muted`, `.dc-surface`, `.dc-surface-elev`, `.dc-surface-alt`, `.dc-grid-5-7`, `.dc-btn-primary`, `.dc-btn-ghost`, `.dc-tag`, `.dc-row-item`) so all 60fps Studio color, font, spacing, and grid dials re-theme your bespoke HTML live!
   - Write authentic human copy per [copywriting-authorship.md](references/copywriting-authorship.md): plain 1-2 word menu links, sentence-case headings, concrete domain numbers/prices/units, verb+object buttons, and zero AI buzzwords or `01 //` slash-kickers.
3. If prototyping inside a running React/Next/Vite dev server, optionally wire a temporary `/prototypes/<slug>` route via [picker-harness.md](references/picker-harness.md).

### Stage 2: `Focus Stage` (`Preset | Customise` + Clickable Section Prompts)

- Users click any section on the live canvas to reorder, cycle variants, add blocks, or submit a **Section Prompt**, and tune **1. Layout**, **2. Type**, **3. Color**, and **4. Voice** at 60fps.
- When a user sends a Section Prompt to chat, call `update_studio_section` (`design-copilot_design_copilot:update_studio_section`) with bespoke `customHtml` styled with `var(--dc-*)` tokens so only that section updates in place.
- When a user submits a new raw brief from Studio (`+ New Design` or `Generate 3`), fulfill it by calling `open_studio` with their `sessionId` and 3 freshly reasoned bespoke `options`.

### Stage 3: Lock Methodology & Autonomous Multi-Page Build

When the user clicks **Lock & Build This Design**, Studio exports `DESIGN.md` and `tokens.css`:
1. Treat `DESIGN.md` as your Creative Director's Mandate: import `tokens.css`, honor `artisticLatitude`, `navigationStyle`, and the copywriting rules.
2. Build the locked page plus requested companion routes (giving every route a distinct layout matched to its functional job), using accessible headless primitives from [craft-floor.md](references/craft-floor.md).
3. Remove any temporary `/prototypes/<slug>` route, run `check_slop` (`design-copilot_design_copilot:check_slop`), and visually verify desktop and mobile (`375px`) viewports before finishing.
