# JTUTTLE-PORTFOLIO — UI/Dev Rules (v1)

This repo is a portfolio UI prototype built in Next.js + Tailwind.
The goal is a clean, minimal starting point inspired by modern case-study layouts
(sticky rails, simple typography, predictable spacing). We will evolve beyond the initial inspiration after v1.

---

## Product Behaviors (Locked)

### Sticky Header (Global)
- Header is fixed at the top.
- Header height is a constant (currently `h-20` / 80px).
- Header shows a Close control ONLY when a project is expanded.

### Projects: Grid → Expanded Project View (NOT a modal)
Projects open as an **expanded in-page section** below the header.

When a project is opened:
- The Project Grid is hidden (tight v1 UX).
- The Expanded Project View renders in normal document flow.
- Close returns to the grid.

### Expanded Project View Layout
1) **Project introduction**
   - Title, purpose, role, and available actions under the header.
2) **Hero (full-bleed)**
   - Full-width image or motion beneath the introduction.
   - Scrolls normally.
3) **Content section (3-column grid)**
   - Long-form detail content aligns to the right-hand rails and may contain nested sub-grids.

## State Model (Locked)

State lives in `app/page.tsx`:

- `activeSlug: string | null`
  - `null` => project grid shown
  - `string` => expanded project view shown
  - The `?project=<slug>` URL selects a project; browser history and return focus/scroll are synchronized with the grid.

Header receives:
- `projectOpen` = Boolean(activeSlug)
- `onCloseProject` returns to the grid

ProjectGrid receives:
- `onSelect(slug)`

---

## Design System Rules (Locked)

### Spacing + Sizing
- Use a 4px/8px rhythm.
- Prefer Tailwind spacing scale (`p-6`, `gap-6`, `mt-4`, etc).
- Avoid one-off values like `15px` unless explicitly justified.

### Units
- Prefer Tailwind utilities (rem-based).
- Avoid hard-coded px except for border hairlines and rare micro-tuning.

### Typography
- Primary: Lato
- Mono: the system monospace stack. Do not reintroduce excluded font families from older documentation.

### Colors (Tokens)
- Use Tailwind tokens (`ink`, `paper`, `accent`, etc) from `tailwind.config.js`.
- Avoid inline hex except for temporary experiments.

### Icons (SVG)
- Normalize icons to `viewBox="0 0 24 24"`.
- Use `currentColor` for fill/stroke so Tailwind `text-*` controls color.
- Size icons using Tailwind (e.g. `h-4 w-4`, `h-5 w-5`) rather than SVG width/height.

---

## Components (v1)

- `Header` — sticky top chrome, shows close when project expanded
- `ProjectGrid` — 3-up tile grid (hidden when a project is expanded)
- `ProjectExpanded` — expanded project view (introduction, hero, and content stream)
- `LayoutGrid` — shared 3-column layout grid

---

## Implementation Notes

### Scroll-into-view
Opening a project starts at the top; returning to the grid restores its previous position and card focus where available.

---

## Milestones

### v1
- All tiles added
- Expanded view layout implemented for each project
- Spacing + tokens normalized to 4/8 rhythm

### v2 (optional)
- Route-based project pages: `/projects/[slug]` for deep links + back button
