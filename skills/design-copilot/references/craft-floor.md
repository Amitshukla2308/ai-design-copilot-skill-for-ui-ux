# Craft Floor and Component Routing

These mechanics are non-negotiable across every project regardless of which Design Grammar or Topology the user picks.

## 1. Approved Commercial-Safe Component Router

Always check `package.json` first. If the repo already uses an equivalent library, keep it rather than churning dependencies. Otherwise, install from these MIT/Apache-2.0 sources so components inherit `tokens.css` cleanly:

| UI Job | Approved Specialist | Install / Source |
| :--- | :--- | :--- |
| Accessible primitives & inputs | `shadcn/ui`, `base-ui`, or `Radix Primitives` | `npx shadcn@latest add <component>` / `@base-ui-components/react` |
| Toasts & notifications | `Sonner` | `npm i sonner` (`https://github.com/emilkowalski/sonner`) |
| Mobile drawers & bottom sheets | `Vaul` or `Base UI Drawer` | `npm i vaul` (`https://github.com/emilkowalski/vaul`) |
| Command palettes (`Ctrl+K` / `Cmd+K`) | `cmdk` | `npm i cmdk` (`https://github.com/pacocoursey/cmdk`) |
| Ticking metrics, prices, KPIs | `NumberFlow` | `npm i @number-flow/react` (`https://github.com/barvian/number-flow`) |
| General springs & layout transitions | `motion` | `npm i motion` (use plain CSS for simple hover/opacity fades) |
| Standout micro-interaction (max 1/page) | `Magic UI` | `https://github.com/magicuidesign/magicui` |
| Streaming / real-time scrolling charts | `Liveline` | `https://github.com/benjitaylor/liveline` |
| Static & dashboard charts | `Recharts` | `npm i recharts` |
| Large lists & tables (500+ rows) | `Virtuoso` | `npm i react-virtuoso` |
| Drag and drop | `dnd-kit` | `npm i @dnd-kit/core @dnd-kit/sortable` |
| Variant-driven Tailwind classes | `cva` + `clsx` | `npm i class-variance-authority clsx` |
| Icons | `lucide-react` | `npm i lucide-react` |

**Excluded on purpose:** Never install libraries carrying Commons Clause non-commercial restrictions or components requiring paid icon license keys at `npm install` time.

## 2. Anti-Slop Visual Guardrails

1. **One-Standout Rule:** A screen gets at most **one** animated or signature visual moment. Everything around it stays quiet so the standout moment actually lands.
2. **Subtraction first:** Never add decorative gradient blobs, glowing neon borders, rounded icon tiles above every heading, or nested card-inside-card borders to "fill space." Group related elements with whitespace (`24px` to `48px`) or a single `1px` hairline divider.
3. **Typography cap:** Maximum 2 font families per screen (plus 1 monospace family for IDs, code, and aligned figures). Enable `font-variant-numeric: tabular-nums` on every price, counter, latency metric, percentage, and table column.
4. **Action parity:** Maximum 1 filled primary CTA button per viewport section. Secondary actions use subtle outline or ghost treatments.

## 3. Motion and Responsiveness Laws

- **Curve discipline:** Interactive entrances and popovers use `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) at `140ms` to `240ms`. Never use `ease-in` on entering UI, and never use `transition: all` over `300ms`.
- **GPU-friendly properties:** Animate `transform` and `opacity` only (except measured-height accordions). Respect `@media (prefers-reduced-motion: reduce)`.
- **Mobile-native hygiene:** Use `min-height: 100dvh` (not `100vh`), keep text inputs `>= 16px` on mobile viewports so iOS Safari never auto-zooms on focus, and keep touch hit areas `>= 44x44px`.

## 4. Worst-Case Content Stress Test (`break-ui`)

Before signing off on Stage 3, mentally and visually test the layout with:
- A 60-character title or user name (`text-overflow: ellipsis` or clean wrapping without breaking grid columns)
- Zero-item empty state (clear explanation + single primary action, never a blank white box)
- High-digit numbers (`$12,480,920.00`) inside metric cards without horizontal overflow
