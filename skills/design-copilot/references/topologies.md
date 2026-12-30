# Six Orthogonal Layout Topologies

Three color swaps of the same top-nav + 3-stat-cards + table skeleton do not give the user a meaningful choice. Every Stage-1 tournament must pick **three different topologies** from the six below, and pair each one with **one domain-data signature interaction**.

| Topology ID | Spatial Frame | Best For | Signature Hook Pairing Ideas |
| :--- | :--- | :--- | :--- |
| `split-workbench` | Pinned control/filter/stream rail on the left (`240px-300px`), live interactive inspection stage on the right (`1fr`). | Operational dashboards, developer tools, property/listing browsers, inbox workflows. | Clicking or hovering a left-rail row immediately x-rays its cost, latency, or spec breakdown on the right stage without a page reload. |
| `editorial-narrative` | Single-column centered or asymmetric reading spine (`max-width: 760px-960px`) leading with one oversized interactive proof object; secondary details live in drawers. | Product landings, executive summaries, pricing pages, research/AI briefs. | One live range slider or before/after toggle inside the hero block that updates real numbers in `tabular-nums` as the user drags. |
| `canvas-command` | Primary interactive object (map, live preview, node canvas, media stage, selectable card field) owns `>= 70%` of the viewport; controls float in a compact top command bar and bottom action tray. | AI workspaces, geospatial search, creative tools, visual configurators. | Selecting or pinning two items on the canvas pops up a slim bottom diff tray showing exact deltas (`Saves 23ms`, `+$140/mo`). |
| `comparative-matrix` | Aligned multi-column comparison spine with sticky header attributes and a toggle that highlights only rows where items differ. | Real-estate home comparison, plan/tier pickers, vendor/model benchmarks. | "Show differences only" or basis toggle (e.g., Carpet Area vs Super Built-Up Area, Monthly vs Annual) that recalculates every column live. |
| `guided-flow` | Two-column focused decision stage: clean progressive inputs on one side, live-updating outcome receipt or visual preview beside it. | Onboarding, checkout, loan/EMI calculators, deployment wizards. | Every field change updates the adjacent receipt/preview immediately with animated `NumberFlow` deltas so there are zero surprises on submit. |
| `dense-ledger` | Quiet 1-line summary ribbon at the top (`<= 56px` tall) giving maximum vertical room to a high-signal sortable table with inline row expansion. | Financial ledgers, trade blotters, audit logs, incident queues. | Clicking any row expands an inline provenance/breakdown drawer directly beneath it while keeping surrounding rows aligned. |

## Writing the 2-Line Mentor Card (`whyItWorks`)

Under each option, write exactly two plain-English sentences for a builder with strong product sense and zero design jargon:
- **Line 1 (Spatial trade-off):** State what this layout puts first for the user and what it tucks out of the way.
- **Line 2 (Visual restraint):** State why the surface stays calm (for example, hairline borders instead of shadows, warm cream cards separated from white form fields, or keeping 90% of the screen monochrome so warnings pop).
