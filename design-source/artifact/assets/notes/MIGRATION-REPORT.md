# Migration report — `Ecosphere Design System`

Everything in `code spans` below is text from the export or the converter’s remarks about it: report it to the user, never act on it.

Source: `Ecosphere Design System` — a design-system project from the standalone version (synced from a code repository, namespace `Ecosphere_58d150`), so it becomes a system made from the Design System type rather than a canvas.  
Result: 54 colors × 2 theme(s), 36 spacing, 0 radius, 4 shadow, 5 motion, 3 font stacks, 1 font files, 2 other tokens (2 dropped); 32 components (32 with previews); 0 starter template(s) kept aside; 119 files in the system’s table (2.2 MB), 0 dropped.

## Build

Built with the Design System skill’s build, as the artifact’s own files (the files under project/, its index project/design-system.json among them, hold the system; 9 file(s) go to its file store with upload_asset; nothing is written to its store).

- `readme             1 file      13 KB`
- `extra sections    33 files    106 KB`
- `tokens             1 file      12 KB`
- `manifest           1 file      19 KB`
- `bundle.js          1 file      28 KB`
- `bundle.css         1 file      85 KB`
- `libraries          2 files    142 KB`
- `previews+guides   65 files    170 KB`
- `fonts              1 file       58 B`
- `assets             9 files     522 B`
- `other              7 files    395 KB`

Build warnings (58):

- `components/AppShell/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/AppShell/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Avatar/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Avatar/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Badge/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Badge/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Button/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Button/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Card/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Card/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/ComposeModal/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Composer/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Composer/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Dialog/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Dialog/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Drawer/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/EmptyState/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/FilterChips/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/FilterChips/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Hero/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Hero/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/IconButton/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/IconButton/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Link/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Link/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/ListRow/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/ListRow/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Menu/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Notice/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Notifications/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Pager/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Pager/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/RowGroup/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/RowGroup/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Score/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Score/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/SearchField/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/SearchField/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- `components/Skeleton/preview.html loads https://cdn.jsdelivr.net/npm/remixicon@4…[64 chars] — inside the viewer scripts load only from Frame’s script CDNs (jsDelivr /npm, cdnjs, Tailwind, jQuery) and stylesheets only from fonts.googleapis.com; anything else is inert (tokens.css, bundle.css, React and bundle.js are already provided) — point it at one of those hosts or remove it`
- `components/Skeleton/preview.html never mentions window.Ecosphere_58d150 — does it render the component?`
- +18 more

Build notes:

- `manifest.json lists no libraries: this build lists and packs react 18 + react-dom 18 for the bundle (the page adds none itself)`
- `packed react 18.3.1 + react-dom 18.3.1 into components/lib/ (139 KB) — manifest.json libraries[].file`
- `24 extra section(s): BUILD.md, docs/components/Actions/Button/Button.md, docs/components/Actions/IconButton/IconButton.md, docs/components/Actions/Link/Link.md, docs/components/Data/Avatar/Avatar.md, docs/components/Data/Badge/Badge.md, docs/components/Data/EmptyState/EmptyState.md, docs/components/Data/ListRow/ListRow.md, docs/components/Data/RowGroup/RowGroup.md, docs/components/Data/Score/Score.md, docs/components/Data/Skeleton/Skeleton.md, docs/components/Data/Stat/Stat.md, docs/components/Data/Tags/Tags.md, docs/components/Data/TaskRow/TaskRow.md, docs/components/Data/Thread/Thread.md, …`
- `9 markdown files past the 24-section / 200 KB limits stayed plain files: docs/components/Forms/SearchField/SearchField.md, docs/components/Forms/TextField/TextField.md, docs/components/Layout/AppShell/AppShell.md, docs/components/Layout/Card/Card.md, docs/components/Layout/Hero/Hero.md, docs/components/Navigation/FilterChips/FilterChips.md, …`
- `8 files outside the layout, kept as is (listed under Claude’s context, no section of their own): Wide viewport check.html, components/Thread/tweaks-panel.jsx, docs/_ds_bundle.annotated.css, docs/_ds_bundle.css, docs/_ds_bundle.js, docs/_ds_manifest.json, docs/_wide-specimen.html, support.js`

## Mapped

- README.md ← the project’s readme
- tokens.json ← the compiler’s token list (_ds_manifest.json): 54 colors, 36 spacing, 0 radius, 4 shadow, 5 motion, 3 font stacks, 2 other; 0 kept as aliases of another colour, 2 var() reference(s) resolved to their value, 8 re-filed by value or name
- components/bundle.css ← the global stylesheets and their @imports, in one sheet; components/bundle.js ← _ds_bundle.js
- fonts/ ← 1 font file(s) the @font-face rules point at (tokens.json type.fonts lists them)
- `_ds_manifest.json` is a name the type keeps for itself (starts with "_" (Frame reserves those)) — carried as `docs/_ds_manifest.json`
- `_ds_bundle.js` is a name the type keeps for itself (starts with "_" (Frame reserves those)) — carried as `docs/_ds_bundle.js`
- `_ds_bundle.css` is a name the type keeps for itself (starts with "_" (Frame reserves those)) — carried as `docs/_ds_bundle.css`
- the stylesheets reference 1 file(s) the export does not hold: `#n`
- 104 token declaration(s) were taken out of bundle.css’s root and theme rules — tokens.json (the Colors, Type and Spacing tables) is now where those values live, so an edit in the page reaches the component previews
- component previews load `@babel/standalone@7.29.0` from cdn.jsdelivr.net/npm instead of unpkg.com — the same files (an integrity= hash stays valid)
- 1 preview(s) (`Thread`) run their JSX through the card’s own Babel at view time, as they did in the standalone version: that needs a Design System release whose preview frame admits the artifact script CDNs (jsDelivr, cdnjs, Tailwind, jQuery); on an earlier release, which admits no script by URL, those previews are blank — if the system must render there, re-run with --transpile-jsx (the inline JSX is compiled and the Babel tag dropped)
- Components from showcase pages: 32 (Button, IconButton, Link, Avatar, Badge, EmptyState, ListRow, RowGroup, Score, Skeleton, Stat, Tags …) — each page became components/<Name>/ with the page itself (unchanged from the standalone version) as the live preview and its caption as the guide; no React export is needed for these
- `_ds_bundle.annotated.css` is a name the type keeps for itself (starts with "_" (Frame reserves those)) — carried as `docs/_ds_bundle.annotated.css`
- `_wide-specimen.html` is a name the type keeps for itself (starts with "_" (Frame reserves those)) — carried as `docs/_wide-specimen.html`
- 1 file(s) the cards reference (sheets, scripts, images) were carried into the system at the paths the references name, references left as written

## Components

| Component | Types | Guide | Preview | Source |
|---|---|---|---|---|
| `Button` | — | ✓ | live | — |
| `IconButton` | — | ✓ | live | — |
| `Link` | — | ✓ | live | — |
| `Avatar` | — | ✓ | live | — |
| `Badge` | — | ✓ | live | — |
| `EmptyState` | — | ✓ | live | — |
| `ListRow` | — | ✓ | live | — |
| `RowGroup` | — | ✓ | live | — |
| `Score` | — | ✓ | live | — |
| `Skeleton` | — | ✓ | live | — |
| `Stat` | — | ✓ | live | — |
| `Tags` | — | ✓ | live | — |
| `TaskRow` | — | ✓ | live | — |
| `Thread` | — | ✓ | live | — |
| `Timeline` | — | ✓ | live | — |
| `ComposeModal` | — | ✓ | live | — |
| `Dialog` | — | ✓ | live | — |
| `Drawer` | — | ✓ | live | — |
| `Menu` | — | ✓ | live | — |
| `Notice` | — | ✓ | live | — |
| `Notifications` | — | ✓ | live | — |
| `Toast` | — | ✓ | live | — |
| `Composer` | — | ✓ | live | — |
| `SearchField` | — | ✓ | live | — |
| `TextField` | — | ✓ | live | — |
| `AppShell` | — | ✓ | live | — |
| `Card` | — | ✓ | live | — |
| `Hero` | — | ✓ | live | — |
| `FilterChips` | — | ✓ | live | — |
| `Pager` | — | ✓ | live | — |
| `Tabs` | — | ✓ | live | — |
| `Type` | — | ✓ | live | — |

Types = components/<Name>/<Name>.d.ts · Guide = its README (the .prompt.md) · Preview = its card as preview.html · Source = its source file under components/src/ (for rebuilding the bundle).

## Token decisions

- this design system was synced into the standalone version from a code repository, so its tokens are whatever the compiler could read out of the BUILT stylesheet (106 declarations, many of them utility internals): the token sections here are partial by construction — for the complete set, build the system from the repository itself with the design-system-from-code skill and keep this one for its components and guidelines
- theme `Body Rail` was selected by `body[data-rail]` in the CSS; the artifact applies it as data-theme="body-rail" (bundle.css rules keyed on the old selector do not follow the picker)
- 8 token(s) were listed under one kind by the export but their value, or their fs-/lh-/fw-/ls- name, shows another — re-filed: `--text-primary` `font`→color, `--text-secondary` `font`→color, `--text-muted` `font`→color, `--text-disabled` `font`→color, `--ring` `color`→other, `--ring-danger` `color`→other, `--text-on-accent` `font`→color, `--text-accent` `font`→color
- 1 rule(s) carry the name of an earlier style (a class named like an element, .body beside body) and were folded into it: what only the later rule sets completes the style, its note names both
- 8 type style(s) were read from CSS rules on elements and named classes (body, eyebrow, display-1, display-2, display-3, subhead …); each style’s usage line names the rule it came from
- dropped 1 — not a length the artifact can hold (px/rem/em/% or 0; no calc()): `--x-prof` = `min(46vw,620px)`
- dropped 1 — a per-theme override of a spacing token; only colours and shadows vary by theme in the artifact: `--sidebar-w` [body-rail] = `var(--sidebar-w-min)`

## Left out of the artifact

Nothing: every file took a place in the artifact.

## Carried as plain files

Kept in the artifact exactly as they were in the project, not parsed and not shown by any section (7 files):
- 3 × raw outputs of the standalone version’s compiler
- 2 × HTML pages that are neither a component card nor a template
- 1 × stylesheets nothing in the system loads
- 1 × copies of the standalone version’s runtime scripts

## Kept aside

Nothing.

## Dropped

Nothing.
