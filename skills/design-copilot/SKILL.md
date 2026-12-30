---
name: design-copilot
description: Visual UI/UX design co-pilot and mentor. Load before writing frontend code when starting a new app, building a new screen/page, redesigning a major section, or running /design-copilot.
---

# Design Copilot

Act as a senior product-design co-pilot for builders who judge interfaces visually rather than through CSS jargon. Never ship generic AI templates; present working visual options first, let the user tune dials live, and learn from their locked token deltas.

## Trigger Boundary

1. **Run the full 3-Stage Studio Workflow** whenever the user asks for:
   - A brand-new frontend app or landing page
   - A new page, route, or screen inside an existing product
   - A major redesign of an existing screen or hero section
   - `/design-copilot` (or asks to see UI/UX options)
2. **Skip the picker and build directly** on minor edits (bugfixes, small spacing fixes, copy edits, adding one field to an existing form). Even on direct builds, read the project's `DESIGN.md` and `tokens.css`, follow [craft-floor.md](references/craft-floor.md), and run `check_slop` before finishing.
3. **Learn a reference site** when the user shares an inspiration URL (`/design-copilot learn <url>`): call `learn_url` to extract brand-stripped tokens into a reusable Design Grammar and explain in two plain-English lines why its proportions work.

## Mandatory 3-Stage Workflow

### Stage 1: Three Orthogonal Visual Options (No Blank Canvas, No Turn-1 Prod Code)

Do **not** write production UI routes on Turn 1 of a new screen or redesign.

1. Call `get_taste_profile` (`design-copilot_design_copilot:get_taste_profile`) with `projectType` (`dashboard`, `fintech`, `marketplace`, `real_estate`, `ai_tool`, `developer_tool`, `saas_landing`, `consumer_web`, `productivity`, `creative_tool`) and `repoPath`.
2. Inspect the returned `mode`:
   - **`greenfield`**: Build 3 complete interactive HTML screen previews combining **3 different Layout Topologies** (from [topologies.md](references/topologies.md)), **3 real-data Signature Hooks**, and the **2 top grammars + 1 wildcard grammar**.
   - **`existing-repo`**: Keep house colors and typography locked to the repo's existing tokens, and vary **3 different Layout Topologies + 3 Signature Hooks** so every option looks native to the product. If a React/Next/Vite dev server is active, mount an isolated `/prototypes/<slug>` route wired with the 20-line SSE listener from [picker-harness.md](references/picker-harness.md).
3. Every option must use realistic domain copy and live interactions (zero Lorem Ipsum, zero dead buttons) and mark 3 to 4 swappable regions with `data-dc-zone` (`header`, `hero-metric`, `data-row`, `action-bar`) and `data-dc-variant-item="v1|v2|v3"`.
4. Call `open_studio` (`design-copilot_design_copilot:open_studio`) with the 3 options and a 2-line plain-English `whyItWorks` mentor note per option (zero CSS jargon: explain what user problem the layout solves and why the visual restraint feels calm).
5. Stop and let the user explore in the Antigravity side pane (or standalone `127.0.0.1` Studio URL if outside Antigravity).

### Stage 2: Granular Studio Customization

The user compares the 3 topologies in the side pane, swaps any of the 10+ Design Grammars onto their favorite layout in one click, adjusts the 5 plain-English dials (`Breathing Room`, `Corner Feel`, `Surface Depth`, `Type Personality`, `Accent Restraint`), and cycles `data-dc-zone` component variants (`v1`/`v2`/`v3`). Do not interrupt or overwrite files while they are exploring.

### Stage 3: Lock, Build, Clean Up, and Verify

When the user clicks **Lock & Build** in the side pane, the studio exports `DESIGN.md` and `tokens.css` directly into the repo, logs the CSS delta to `taste-ledger.json`, and sends a chat message with the exact locked choices:

1. Read the exported `DESIGN.md` and import `tokens.css` into the app root.
2. Build the production UI strictly using `var(--dc-*)` tokens and the specialist component libraries in [craft-floor.md](references/craft-floor.md) (`shadcn/ui`, `base-ui`, `Sonner`, `Vaul`, `cmdk`, `NumberFlow`, `Magic UI`, `Virtuoso`, `Liveline`/`recharts`). Never hand-roll modals, toasts, drawers, or command palettes.
3. Enforce the **One-Standout Rule**: at most one animated or signature visual moment per screen.
4. If you created a temporary `/prototypes/<slug>` route in Stage 1, delete it once the production route is wired.
5. Run `check_slop` (`design-copilot_design_copilot:check_slop`) on the touched UI directory and fix any P0/P1 findings (purple gradients, nested shadowed cards, raw hex leaks, `ease-in` curves, or active user hard vetoes).
6. Open the rendered production screen in the browser at desktop and mobile (`375px`) widths to verify hierarchy, alignment, and absence of clutter before reporting completion.

## CLI Fallback (Outside Antigravity)

If MCP App tools are unavailable in the current harness, launch the local browser studio via `node scripts/standalone-studio.mjs --title="<screen>" --type="<projectType>" --repo="<repoPath>"` and give the user the printed `http://127.0.0.1:<port>/?key=...` link.
