# Functional Use-Case Blueprints and Headless Primitive Mapping

Study real-world portals and websites **strictly to understand their functional workflows and user jobs**, never to copy their visual skins. Build behavior on accessible headless primitives, then style them completely through the project's distilled `DESIGN.md` and `tokens.css`.

## 1. Functional Site & Portal Archetypes (Multi-Page Graphs)

When a user gives a high-level brief, infer the natural multi-page functional architecture automatically instead of asking twenty scoping questions:

| Product Domain | Anchor Entry Page Job | Companion Pages (Each Requires a Distinct Spatial Layout) | Core Functional Mechanics |
| :--- | :--- | :--- | :--- |
| **Operational / Analytics Portal** | Immediate system pulse, top exceptions, and live focal x-ray. | `/workbench` (deep filterable table + slide-over detail drawer), `/compare` (variance matrix), `/settings` (grouped progressive forms). | Inline search + removable applied filter chips, sortable `tabular-nums` columns, bulk-action bar on row select, contextual detail drawer (`Esc` to close), and diagnostic empty states (`Clear Filters`). |
| **Financial / Trading / Strategy Learner** | Live regime thesis, risk-guardrail status, and interactive allocation/drawdown simulator. | `/replay` (full-bleed temporal canvas + collapsible rail), `/hypotheses` (side-by-side run diff matrix), `/journal` (manuscript provenance log). | Streaming or interactive charts, real-time animated counters, hard-limit status badges, and audit-trail row expansion. |
| **Marketplace / Property / Directory** | High-trust sensory entry with transparent unit/price basis and instant discovery bar. | `/discover` (spatial map/canvas + floating filter dock), `/item/:slug` (chaptered monograph + sticky booking/inquiry sheet), `/compare` (pinned difference-only spine). | Faceted filter popover/sheet, URL-persisted filter state, basis toggle (e.g., usable area vs total area, monthly vs all-in), and 2-item comparison tray. |
| **AI / Agentic Workspace** | Direct prompt/artifact canvas with zero-clutter command focus. | `/runs/:id` (split reasoning trace + live output stage), `/library` (searchable mosaic), `/approvals` (human-in-the-loop review queue). | Prompt input with attachment/context pills, streaming status & reasoning disclosure, inline diff/approval cards, and `Ctrl+K` command lens. |
| **Brand / Editorial / Creative Product** | Emotional hook, sculptural display typography, and one tactile interactive showcase. | `/collection` (asymmetric curated field), `/story` (long-form chaptered monograph with vertical spine), `/configure` (split live configurator + receipt). | Choreographed scroll/fold reveals, tactile A/B or parameter scrubbers, and frictionless single-screen checkout/commitment. |

## 2. Headless Behavioral Building Blocks

Use established accessible component primitives for **keyboard navigation, focus trapping, ARIA semantics, and gesture physics**, while stripping away default template aesthetics:

- **Core Accessible Primitives (`@base-ui/react` v1.10+ or `shadcn/ui`):**
  - *Inputs & Forms:* `Form`, `Field`, `Fieldset`, `Input`, `NumberField` (with drag-scrub support), `OTPField`, `PasswordField`, `Select`, `Combobox`, `Autocomplete`, `CheckboxGroup`, `RadioGroup`, `Switch`, `Slider`. Validate inline on `blur` with actionable remediation text directly beneath the field.
  - *Navigation & Layout:* `NavigationMenu`, `Tabs`, `Toolbar`, `Accordion`, `Collapsible`, `ScrollArea`, `Resizable`, `Separator`, `DirectionProvider` (RTL).
  - *Overlays & Contextual Detail:* `Dialog`, `AlertDialog`, `Drawer` / `Sheet` (swipe-to-dismiss mobile gestures), `Popover`, `PreviewCard`, `Tooltip`, `Menu`, `ContextMenu`, `Command` (`cmdk`).
  - *Agentic & Data Primitives:* Data Table (virtualized via `Virtuoso` past 500 rows), Charts (`Recharts` / `Liveline`), `NumberFlow` (animated numeric deltas), `Sonner` (toasts), and structured AI workflow blocks (reasoning disclosure, approval cards, source citations, task queues).
- **Composition & Motion Mechanics:**
  - Prefer the `render` prop composition pattern (`render={<h2 />}` or `(props, state) => ...`) to compose triggers cleanly without wrapper-div bloat.
  - Drive open/close transitions via `[data-starting-style]` and `[data-ending-style]` CSS transitions (`transform` and `opacity`, `150ms-240ms ease-out`) so rapid user clicks interrupt mid-flight smoothly without jumpiness.
