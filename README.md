# Design Copilot: Visual UI/UX Art-Direction Studio & Skill

AI coding agents do not struggle with UI/UX because they cannot write CSS. They struggle because next-token prediction averages common public boilerplate (sticky top tab bars, centered SaaS hero boxes, uniform 3-card grids), RLHF rewards adding decorative clutter over subtraction, and product-minded builders should not need a degree in typography or color theory jargon to steer toward memorable software.

**Design Copilot** (`design-copilot`) turns UI/UX creation into an intelligent, visual, zero-jargon studio packaged as a **native Google Antigravity Side-Pane MCP App Plugin** (with a standalone loopback browser mode for CLI coding agents such as Claude Code, Codex, Cursor, and DeepSeek Harness).

## What Makes v2 Different

1. **Raw Brief -> `Compare 3` Full-Styled Directions (Beyond Static Top Tabs)**
   Enter a plain-English brief and immediately compare three complete, interactive directions that diverge across **Editable Page Wireframe & Spatial Grid**, **Expressive Navigation Choreography** (floating magnetic docks, corner monogram + full-stage curtains, vertical editorial chapter spines, command lenses, collapsible workbench rails), **Modular Typography**, and **Perceptual OKLCH `60-30-10` Color Theory**.
2. **Clickable Editable Page Sections + Per-Section Prompts**
   Click any section directly on the Focus Stage canvas to reorder it, swap structural variants, insert new functional building blocks (`Interactive Simulator`, `Filter & Applied Chips`, `Inline X-Ray Workbench`, `Side-by-Side Decision Matrix`, `Guided Receipt Form`, `Narrative Proof Fold`), or type a **Section Prompt** that reshapes only that block without breaking neighboring sections.
3. **`Preset | Customise` Across All Four Design Disciplines**
   Every pillar in the Focus Stage inspector offers one-click **Presets** alongside deep **Customise** controls:
   - **1. Wireframe, Navigation & Grid:** 7 navigation choreographies, 6 spatial grid systems, 12 functional section blocks, spacing rhythm, gutter width, and wireframe outline overlay.
   - **2. Typography:** Role-contrasted pairings, display/body/mono stacks, modular scale ratios (`1.125` to `1.414` poster scale), leading, and `45-75ch` reading measure (`--typeset-*`).
   - **3. Color Theory:** 6 mathematical OKLCH harmony engines (`Monochromatic`, `Analogous`, `Complementary`, `Split-Complementary`, `Triadic`, `Achromatic + Signal`), `60-30-10` balance, tinted neutral bases, light/dark polarity, and live **WCAG AA/AAA contrast verification**.
   - **4. Brand, Storytelling & Artistic Latitude:** Narrative pacing, brand voice, materiality, corner geometry, and **Artistic Latitude** (`Structured Craft` / `Expressive Asymmetric` / `Avant-Garde Rule-Breaking Art`).
4. **Autonomous Multi-Page Creative Methodology (`DESIGN.md`)**
   Locking your anchor experience exports `tokens.css` and an empowering `DESIGN.md` Creative Mandate. Instead of interrogating you on every route or stamping one layout everywhere, the coding agent uses your locked aesthetic thesis, navigation choreography, typography, and color harmony to art-direct distinct, purpose-built layouts for every companion page of your website or application.

## Quick Start

### Option A: Google Antigravity (Zero-Dependency Clone)

Both `ui/dist/studio.html` and `server/dist/mcp-entry.mjs` are pre-bundled with zero external runtime dependencies:

```bash
git clone https://github.com/Amitshukla2308/ai-design-copilot-skill-for-ui-ux.git ~/.gemini/config/plugins/design-copilot
```

Or from a local development checkout:

```bash
npm install --omit=optional
npm run build:ui
npm test
npm run install:local
```

### Option B: Standalone Browser Studio for CLI Agents

Copy or link `skills/design-copilot` into `~/.agents/skills/design-copilot` (or `~/.claude/skills/design-copilot`) and run:

```bash
npm run studio -- --brief="Artisanal Specialty Coffee Roastery & Sensory Bean Club" --type=consumer_web
```

Optionally set `DESIGN_COPILOT_LLM_URL` (for example `http://127.0.0.1:8888/v1`) to let standalone browser section prompts synthesize custom HTML directly via a local OpenAI-compatible model server.

## Privacy and Security

- **Zero default network egress:** Core MCP tools, perceptual color/typography engines, UI bundles, and offline `check_slop` audits run 100% locally.
- **User taste stays outside git:** `taste-ledger.json`, active studio sessions, and learned URL tokens persist in `${PLUGIN_DATA}` (`~/.gemini/config/plugin_data/design-copilot/` or `~/.design-copilot/`).
- **Authenticated loopback bridge:** Live previews bind exclusively to `127.0.0.1` gated by a 24-byte random hex `?key=` session token and `HttpOnly; SameSite=Strict` cookie.

## License

MIT License. See [LICENSE](LICENSE).
