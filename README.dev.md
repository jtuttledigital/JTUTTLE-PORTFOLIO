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

## Working between Mac, GitHub and Vercel

Use GitHub main for accepted changes. A local edit, a pushed branch and a production deployment can each be different. Record the reviewed commit and deployment URL in the pull request.

1. Before editing, run `git fetch origin` and `bash scripts/repo-audit.sh`. Fetch updates tracking refs without changing your working files. The report uses cached refs, excludes ignored files from change counts and does not fetch or delete anything. Pass multiple checkout paths to inspect more projects.
2. Preserve local work first. Review `git status -uall`, diffs, local branches and stashes. Put unfinished changes on a named branch, stage only reviewed paths, inspect `git diff --cached`, commit and push that branch. Keep secrets, ignored originals and local settings backed up separately. If a patch was already applied, skip reapplying it.
3. From a clean checkout, update main with `git switch main && git pull --ff-only origin main`. Stop on divergence and inspect both histories. Start one branch per change from current main. Use a separate worktree for concurrent edits. Push at handoff and share the branch, commit, remaining work and test results.
4. Open a PR. Include any setup or workflow changes in the same branch. Run lint, typecheck and build using the repo lockfile. Review the exact preview on phone and desktop, including reduced motion. Check for a Vercel preview before assuming one exists.
5. After review, merge and check the production deployment SHA against the merged main commit. If deployment is manual, deploy the reviewed commit from a clean checkout. Verify johntuttle.cv before retiring branches.

### Mac cleanup

Start with a backup. Check each checkout for unique work, including ignored assets, .env files, stashes and other worktrees. The audit lists approximate sizes for common generated directories only. Verify the lockfile and rebuild process before removing any generated files. Keep source, original art, local config and .vercel project links. Avoid blanket clean, hard reset and force push.

### Project heroes

Use project-hero-media-wrap for images, videos and embedded demos. It clips to Tailwind's xl radius while preserving natural dimensions. Keep the interactive cube's panel clipped at the same radius.

### HALO security monitor

The portfolio keeps `/?project=field` for existing project links. Both the rounded hero and **Live demo** open `/halo.html` in a new tab. The legacy `/field.html` page redirects there. HALO uses simulated data and scripted guidance. The mark is a placeholder.

The monitor and its embedded hero read `motionDefaults` in `public/halo.html`. Initial load and **Restore defaults** use the same values.

| Motion setting | Runtime variable | Default |
| --- | --- | ---: |
| Rotation speed | `speed` | 0.45 |
| Wobble | `wobble` | 1.65 |
| Perspective | `depthLens` | 0.43 |

The grid tile uses a separate canvas in `components/HaloPreview.tsx`. The three supporting images come from the monitor's embedded alert, identity and event scenes.

#### Preview checks

1. Run `npm run lint`, `./node_modules/.bin/tsc --noEmit --incremental false` and `npm run build`. Use `npm run start` to review the built app.
2. On desktop and in iPhone Safari, open HALO from the grid. Check the clipped corners and all three supporting scenes. Tap the hero to launch the full monitor.
3. Open **Motion settings** from the navigation menu. Change all three sliders, choose **Restore defaults**, then reload and compare with the table. **Reset view** only resets the camera.
4. Choose **High** and follow the marked cluster through Finance, Maya Chen, Unknown laptop and the 18-file event. Check Back and recovery. With reduced motion enabled, the monitor should start paused.
