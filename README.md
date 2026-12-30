# Design Copilot for AI Coding Agents

AI coding agents do not produce bland interfaces because they cannot write CSS. They produce bland interfaces because next-token prediction regresses toward boilerplate public templates, RLHF rewards adding decorative clutter over subtraction, and non-designer builders lack the typography and layout jargon to prompt their way out of it.

**Design Copilot** (`design-copilot`) turns UI/UX creation into a visual, zero-jargon workflow packaged as a **native Google Antigravity Side-Pane MCP App Plugin** (with a standalone loopback browser studio for Claude Code, Codex, Cursor, and DeepSeek Harness).

## How It Works

1. **Stage 1: Three Orthogonal Screen Options (Zero Turn-1 Slop)**
   Instead of painting one generic card grid in three colors, the agent pitches three working interactive previews of your actual screen that diverge across **Layout Topology** (`split-workbench`, `editorial-narrative`, `canvas-command`, `comparative-matrix`, `guided-flow`, `dense-ledger`), **one real-data Signature Interaction**, and **clean-room Design Grammars** (2 affinity-ranked picks + 1 exploration wildcard), each accompanied by a 2-line plain-English *"Why this works"* mentor note.
2. **Stage 2: Zero-Jargon Side-Pane Studio**
   Pick the layout that feels right, mix-and-match any of the 10 pre-seeded Design Grammars onto it in one click, adjust 5 plain-English dials (`Breathing Room`, `Corner Feel`, `Surface Depth`, `Type Personality`, `Accent Restraint`), and click component zones (`Header`, `Focal Stage`, `Data / List`, `Primary CTA`) to cycle structural variants live. In existing React/Next/Vite repos, an ephemeral `127.0.0.1` SSE bridge hot-updates `/prototypes/<slug>` in under `16ms`.
3. **Stage 3: Lock, Build, Audit, and Quietly Learn**
   Clicking **Lock & Build** exports a Google Labs-format `DESIGN.md` (with explicit negative constraints) and `tokens.css` into your repository, logs your CSS token delta to a local `taste-ledger.json` outside git, and automatically messages the chat so the agent builds production components using vetted libraries (`shadcn/ui`, `base-ui`, `Sonner`, `Vaul`, `cmdk`, `NumberFlow`, `Magic UI`) and runs an offline deterministic anti-slop scan (`check_slop`).

## Quick Start

### Option A: Google Antigravity (Zero-Install Clone or Local Build)

Because `ui/dist/studio.html` and `server/dist/mcp-entry.mjs` are pre-bundled with zero external runtime dependencies, you can clone directly into your Antigravity plugins folder:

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

Antigravity automatically discovers `design-copilot`, enables its `Design Copilot` side-pane (`aux_pane`) studio, and loads `skills/design-copilot/SKILL.md` progressively when you build or redesign UI screens.

### Option B: Claude Code, Codex, Cursor, and DeepSeek Harness

Copy or link `skills/design-copilot` into `~/.agents/skills/design-copilot` (or `~/.claude/skills/design-copilot`), and run the standalone loopback studio whenever exploring options:

```bash
npm run studio -- --title="Payment Gateway Health" --type=fintech --repo=/path/to/app
```

## Ten Clean-Room MIT Seed Grammars

Every seed separates **Product App UI (`app_ui`)** rules from **Marketing / Editorial (`marketing_landing`)** rules so operational dashboards never inherit marketing hero gradients:

- **App UI (`app_ui`):** `precision-dark`, `clean-fintech`, `warm-marketplace`, `high-density-ops`, `stark-monochrome`, `keyboard-launcher`, `calm-workspace`
- **Marketing & Editorial (`marketing_landing`):** `tactile-consumer`, `editorial-paper`, `cinematic-stage`

Want to distill a new website you admire in the wild? Install optional Playwright Chromium once (`npm i -D playwright && npx playwright install chromium`) and run `/design-copilot learn https://example.com` to save a brand-stripped structural grammar into your local vault.

## Privacy and Security

- **100% local & zero network egress:** Core MCP tools, UI bundles, and anti-slop checks make zero outbound network calls.
- **Personal taste stays out of git:** `taste-ledger.json`, active sessions, and custom learned grammars live in `${PLUGIN_DATA}` (`~/.gemini/config/plugin_data/design-copilot/` or `~/.design-copilot/`).
- **Authenticated loopback bridge:** Live React SSE previews bind strictly to `127.0.0.1` with a 24-byte random hex `?key=` token and `HttpOnly; SameSite=Strict` cookie check.

## License and Credits

MIT License. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for attributions to upstream inspirations (`emilkowalski/skills`, `google-labs-code/design.md`, `VoltAgent/awesome-design-md`, `tyfarrago-hub/taste`, `arvindrk/extract-design-system`, and `@modelcontextprotocol/ext-apps`).
