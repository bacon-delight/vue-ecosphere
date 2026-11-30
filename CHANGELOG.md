# Changelog

## 1.0.1 — 2026-11-30

### Docs

- New README: screenshots of ecosphere.dev, a quick start, a component index linking every docs
  page, theming, TypeScript and principles.
- Corrected the component count to 93 (1.0.0's notes said 98).

No code changes.

## 1.0.0 — 2026-11-29

A ground-up rebuild on the Ecosphere Design System. **This is a breaking release**: no 0.x component
API carries over unchanged. See the [migration guide](https://ecosphere.dev/docs/guide/migration).

### New

- 93 Vue 3 components rebuilt on the design system's markup and tokens: forms (date and time
  pickers, OTP, phone, file upload…), data (sortable/selectable tables, tree view and tree table,
  list and task rows, timelines, stats), nine data-driven SVG charts, overlays (menu, dialog,
  drawer, toasts via `useToast()`, notifications), and layout (app shell with collapsible rail,
  masthead, page header and grid, hero, thread, timetable).
- Blue-on-cool-slate palette with documented tokens; Google Sans for UI and figures, Fraunces for
  display; RemixIcon bundled. Everything ships in the package — no CDN.
- A framework-agnostic stylesheet: `import "vue-ecosphere/styles.css"` (or link
  `dist/ecosphere.css`) and use the classes from any stack. Tokens published as
  `vue-ecosphere/tokens.json`.
- Full TypeScript types; `v-model` on every value component; keyboard support and ARIA per
  WAI patterns for tabs, menus, listboxes, dialogs, trees and grids.
- `EcoAuroraBackground` — the animated landing background from 0.x, recoloured to the new palette,
  respecting `prefers-reduced-motion`.
- Plugin options: `app.use(Ecosphere, { components: false })` to skip global registration,
  `{ prefix: "Ui" }` to rename tags.

### Breaking

- Tags renamed `v-eco-*` → `Eco*` (`<EcoButton>`, `<eco-button>`), with new props (e.g. Button
  `type` → `variant`).
- The stylesheet is no longer injected by the JS bundle: import `vue-ecosphere/styles.css` once.
- Removed: ColorPicker, Switch, Radio/RadioGroup (use Segmented or Select), Breadcrumb (use
  PageHeader), SearchDropdown (use Select or SearchField). Stepper → ProgressSteps,
  TabNavigation → Tabs, Sidebar/Navbar → AppShell + NavItem, Dropdown → Select,
  Input → TextField, ChoiceChips → ChoicePills.
- Removed the dark theme and the `$ecosphere.theming` helpers (`setTheme`, `setColors`). Theme by
  overriding CSS custom properties.
- Requires Vue 3.5+.

## 0.1.16 and earlier

The original Vue plugin (`v-eco-*` components, light/dark themes).
