# Contributing to vue-ecosphere

The design system's source of truth is the **Ecosphere Design System** artifact. A snapshot of it
lives in `design-source/artifact/`:

- `README.md` — the brand book: colour, type, figures, spacing, rules, and the full class vocabulary.
- `components/<Name>/preview.html` — copy-ready markup for every state of a component.
- `components/<Name>/README.md` and `docs/components/<Group>/<Name>/<Name>.md` — guidelines.
- `docs/_ds_bundle.annotated.css` — the stylesheet with the authors' rationale in comments.

The shipped stylesheet is `src/lib/styles/ecosphere.css` (the artifact's `bundle.css`) plus
`tokens.css`. **Do not restyle components in Vue files.** A Vue component renders the artifact's
markup and class names exactly; the stylesheet does the rest.

### Where the library departs from the snapshot

The snapshot dates from 1.0. A few components have since changed their markup to meet WCAG 2.2 AA,
and the library is right where the two differ. Do not copy these back from `preview.html`:

- **ListRow, RowItem.** The row has no `role="button"` or `tabindex`. Its title (`listrow__t`,
  `rowitem__n`) is a `<button>` whose hit area covers the row, described by the rest of the row.
- **TreeView, selectable.** `role="treeitem"` and its ARIA state sit on `tree__item`, the `<li>` is
  `role="none"`, a branch's group is the row's sibling, and the item has no `aria-labelledby`.
- **NumberField.** The steppers are decrease then increase, side by side, with `ri-subtract-line`
  and `ri-add-line`.
- **Select, SelectButton.** The trigger is named by `aria-labelledby`: the label, then what it
  shows. A select button's trigger has no `aria-label`.
- **DatePicker, TimePicker.** The input is `role="combobox"`.
- **Table, Thread.** While a scroll area overflows it is `tabindex="0"`, `role="group"` and named.
- **Menus.** A closed `menu` is `display:none`, and an open one is kept inside the viewport.
- **Touch hit areas.** Below 1024px every control that carries the invisible 44px `::before` hit
  area is `position:relative`. The snapshot leaves `pg` and `btn--sm` static, which puts their hit
  area on an ancestor, where it covers their neighbours. The steppers, the split button's caret,
  the sort button, `search__x` and `rangebtn` carry the hit area too, and `cbox` has a 24px one at
  every width.
- **TaskRow.** The title (`taskrow__t`) shrinks and wraps (`flex:0 1 auto`, `min-width:0`,
  `overflow-wrap:anywhere`). The snapshot's `flex:0 0 auto` ran a long title under the actions.
- **Card head.** A card title after an eyebrow has a 6px gap (`.card__head .eyebrow + .card-title`),
  and a `card__head` anywhere inside a card body (an `EcoStat`'s) is flush, not only a direct child,
  unless it is a nested card's own head. The snapshot put the eyebrow on the title and indented a
  stat in a card 20px from the card's title.
- **Empty state in a card or data table.** Inside `card__body` or `dtable` it is compact (40px and
  32px of padding, the 72px well, an 18px headline). The snapshot's 26px headline outranked the
  container's title.
- **Table secondary line.** `table__s` is `white-space:normal`, so it wraps in a `table--nowrap`
  table instead of widening its column.
- **List rows.** `.listrows` is an inline-size container (`listrows`, except inside `.split`), and
  `@container listrows` rules repeat the list-row rules of the 1180px and 767px media blocks at
  720px and 520px. Change both together (`tests/hierarchy-css.spec.ts` compares them).
- **Split button.** `.split-btn .btn` is square on the right only when something follows it
  (`:not(:last-child)`), so a composer without scheduling shows Send as a full pill.
- **Thread edges.** A detail pane that is alone in its `.split` (EcoThread) has a border on both
  sides at every width, instead of the app shell's inset left divider.
- **AreaChart curve.** Monotone cubic (Fritsch–Carlson), so its control points differ from
  `preview.html`, whose Catmull–Rom curve dipped under the baseline and overshot peaks.
- **Thread pane.** A detail pane that is alone in its `.split` has no 400px minimum. A message with
  rich content (`bubble--rich`) takes the pane's width, with its avatar at the top.
- **Menu second line.** An entry with a `hint` wraps its label in `menu__two`, over `menu__hint`.

ChoicePrompt, FadeIn, FileChip and the thread's files are not in the snapshot.

## Component conventions

- One SFC per component: `src/lib/components/<group>/Eco<Name>.vue`, `<script setup lang="ts">`,
  `defineOptions({ name: "Eco<Name>" })`, and a short doc comment at the top of the script saying
  what it is for (take it from the artifact's guideline).
- Groups: `actions`, `general`, `navigation`, `layout`, `data`, `charts`, `forms`, `feedback`.
  Each group has an `index.ts` with one `export { default as EcoX } from "./EcoX.vue";` line per
  component, and `src/lib/components/index.ts` re-exports each group.
- Markup: copy it from `preview.html`. Keep the class names, element types, ARIA attributes and
  `aria-hidden` icons exactly. Drop demo-only ids and `data-*` hooks.
- Props: typed with `defineProps<{…}>()` and `withDefaults`. Variant props map to BEM modifiers
  (`variant="danger"` → `btn--danger`). Booleans for states (`disabled`, `invalid`).
- Two-way state: `defineModel()` (`v-model`, `v-model:open`, `v-model:page`…).
- Overlays (menus, dialogs, drawers, toasts) toggle the artifact's state class (`is-open`, `is-in`),
  close on Escape and outside click where the artifact's guideline says so, and restore focus.
  Use `<Teleport to="body">` for dialogs and drawers.
- Icons: always `EcoIcon` (`src/lib/components/general/EcoIcon.vue`) or an `<i class="ri-…"
  aria-hidden="true">`. Icon props take a RemixIcon name without the `ri-` prefix (`"add-line"`).
- Text: slots first, with a string prop fallback for simple cases (`label`, `title`, `hint`).
- Ids: `useEcoId()` from `src/lib/composables/useEcoId.ts` for label/for, aria-controls and SVG
  gradient ids. Never hard-code an id.
- Shared types go in `src/lib/types.ts` (e.g. `EcoOption`, `StatusTone`, `IconName`).
- Composables go in `src/lib/composables/<name>.ts`, exported from `src/lib/composables/index.ts`.
- No new dependencies. Charts are hand-written SVG using the artifact's chart classes.

## Docs pages

One page per component (or per family) at `src/docs/pages/<group>/<PascalName>.vue`. It is
discovered automatically. Copy the shape of `src/docs/pages/actions/Button.vue`:
`DocPage` (group, title, summary, components) → one `DemoBlock` per meaningful state, each with a
`code` string showing the Vue usage and a `react` string showing the same in react-ecosphere
(`tests/docs.spec.ts` fails a demo that has one without the other) → a `PropsTable`. Write API rows
in Vue's terms: the table translates them when a reader picks React (`v-model` → `value / onChange`,
`@close` → `onClose`, `#footer` → `footer`). Give a row a `react` field when the translation is
wrong, or `react: false` when it has no React form. Use the artifact's sample copy
(names, figures, labels), which follows the content rules in its README.

Never write the literal text `</script` inside a code string in an SFC (it ends the block). Split
it: `"<" + "/script>"`.

## The React package

[react-ecosphere](https://github.com/bacon-delight/react-ecosphere) ports every component here to
React. Its tests render each component in both packages and require identical HTML, and it copies
this package's stylesheet at build time from the exact vue-ecosphere version it pins. So:

- A component added or changed here needs the matching change there (its CONTRIBUTING has the
  porting rules), released with the same major and minor version.
- Restyling needs no React change: it ships when react-ecosphere bumps its pinned vue-ecosphere.
- The docs here serve both packages: keep the `react` samples in step with the `code` samples.

## Reporting a bug or accessibility gap

Open an issue or a pull request: both have templates. Reproduce with the smallest generic Eco markup, and cite the WCAG success criterion for an accessibility gap.

AI agents report here too, through the [Ecosphere skill](https://github.com/bacon-delight/ecosphere-skill), and only after their user agrees. They end the body with the line `Reported by an AI agent`, and a workflow labels those reports `agent-reported` so they can be triaged together (`is:open label:agent-reported`). Review them like any other contribution: nothing merges on its own.

## Releasing

- **Docs (ecosphere.dev):** Vercel's Git integration deploys `main` on every push; other branches
  get preview URLs. Nothing to run.
- **npm:** bump `version` in `package.json`, add a `CHANGELOG.md` entry, merge to `main`, then
  publish a GitHub Release tagged `v<version>`. `.github/workflows/release.yml` checks the tag,
  runs the checks and publishes with npm trusted publishing (no token). Pre-release versions
  (`1.1.0-beta.1`) go to the `next` dist-tag.

## Checks

```sh
npm run type-check   # vue-tsc
npm test             # vitest
npm run build:lib    # dist/
npm run dev          # docs at http://localhost:5173
```
