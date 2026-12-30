# Design Copilot

AI coding agents do not struggle with UI and UX because they cannot write CSS. They struggle because next-token prediction averages public boilerplate (sticky top tab bars, centered hero boxes, uniform three-card rows), RLHF rewards adding decorative clutter instead of removing noise, and builders with strong product sense should not have to memorize typography or color-theory jargon to get software that feels crafted by hand.

**Design Copilot** (`design-copilot`) is a visual design, layout, and copywriting studio packaged as a **Google Antigravity Side-Pane MCP App Plugin**, with a standalone local browser studio for CLI coding agents (Claude Code, Codex, Cursor, and DeepSeek Harness).

## What It Does

1. **Plain Idea -> `Compare 3` Complete Options**
   Type what you are building in plain English and compare three live, full-color directions side by side. Each option pairs a distinct **menu placement** (bottom floating bar, left app sidebar, left chapter list, corner menu overlay, `Ctrl+K` quick search, floating top pills, or simple top bar), **page layout** (two-column editorial, wide open canvas, bento card grid, pinned left + scrollable right, sharp 1px bordered grid, or single reading column), **font pairing**, and **OKLCH color palette**.
2. **Click Any Section on the Page to Edit or Prompt It**
   Click any block directly on the live preview to move it up or down, cycle through alternative layouts, add new sections (`Price & Usage Calculator`, `Search & Filter Bar`, `Featured Items & Details`, `Side-by-Side Comparison`, `Quick Order or Booking`, `First-Time Starter`), or type a plain-English request to reshape just that section.
3. **`Preset` and `Customise` Controls Across Four Steps**
   - **1. Layout:** 7 menu styles, 6 spatial page grids, clickable page outline, breathing room, column gutter slider, and wireframe column overlay.
   - **2. Type:** 6 font pairings with live `Aa` specimens, heading and body font selectors, headline size jump (`1.125x` to `1.414x`), line spacing, and reading width (`46ch` to `78ch`).
   - **3. Color:** 8 perceptual OKLCH palettes with 4-dot swatches, light/dark surface toggle, 6 color-wheel harmony rules, 60fps hue and vibrancy sliders, background tint warmth, `60-30-10` color balance bar, and live **WCAG AA/AAA contrast checks**.
   - **4. Voice & Surface:** 4 human writing voices (`Plain & direct`, `Warm & conversational`, `Story & craft`, `Exact specs & numbers`) that rewrite preview copy live, card surface materials (`1px borders`, `soft shaded cards`, `floating shadows`, `subtle paper grain`), layout personality, and corner roundness.
4. **Human Copywriting, Plain Naming, and Multi-Page `DESIGN.md` Export**
   Locking your choice exports `tokens.css` and a project-specific `DESIGN.md` creative mandate covering visual tokens, plain 1-2 word navigation naming, sentence-case headings, concrete domain specifics over AI buzzwords, and distinct layouts for every companion page of your site. Before handoff, `check_slop` scans code for hardcoded colors, AI gradient clichés, nested heavy shadows, vague `Click Here` / `Submit` buttons, and marketing buzzwords.

## Quick Start

### Option A: Google Antigravity Plugin (macOS, Linux, Windows)

Both `ui/dist/studio.html` and `server/dist/mcp-entry.mjs` are pre-bundled with zero external runtime dependencies:

```bash
git clone https://github.com/Amitshukla2308/ai-design-copilot-skill-for-ui-ux.git ~/.gemini/config/plugins/design-copilot
```

 *(If testing from the `feat/v1-design-copilot` branch before merging the PR to `main`, add `-b feat/v1-design-copilot` to `git clone`.)*

To hack on the source locally:

```bash
npm install --omit=optional
npm run build:ui
npm test
npm run install:local
```

### Option B: Standalone Browser Studio for CLI Agents

Copy or symlink `skills/design-copilot` into `~/.agents/skills/design-copilot` (or `~/.claude/skills/design-copilot`) and run:

```bash
npm run studio -- --brief="Small-batch coffee roastery and weekly bean subscription" --type=consumer_web
```

Optionally set `DESIGN_COPILOT_LLM_URL` (for example `http://127.0.0.1:8888/v1`) so standalone section prompts generate custom HTML directly through a local OpenAI-compatible model server.

## Privacy and Security

- **Offline by default:** Core MCP tools, OKLCH color and modular type math, bundled Studio UI, and `check_slop` run locally without telemetry or external API calls.
- **Personal taste stays outside Git:** `taste-ledger.json`, active sessions, and custom learned URL tokens live in `${PLUGIN_DATA}` (`~/.gemini/config/plugin_data/design-copilot/` or `~/.design-copilot/`).
- **Authenticated loopback bridge:** Standalone previews bind to `127.0.0.1` gated by a 24-byte random hex `?key=` token and `HttpOnly; SameSite=Strict` cookie.

## License

MIT License. See [LICENSE](LICENSE).
