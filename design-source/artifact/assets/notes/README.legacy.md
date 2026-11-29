# Ecosphere — how to build with this design system

Ecosphere is an **HTML + CSS class** design system: there is no React component bundle. Build with plain elements and the class names below (in JSX, `className`). Link exactly one stylesheet, `styles.css`; it pulls in RemixIcon, `tokens/ecosphere.css`, `fonts/fonts.css` and `_ds_bundle.css` (every component rule).

```html
<link rel="stylesheet" href="styles.css">
```

Two dependencies are external CDNs: RemixIcon (imported at the top of `styles.css`) and Fraunces (imported at the top of `fonts/fonts.css`). Everything else is local. For a fully offline build, self-host both and repoint those two `@import` lines; nothing else changes.

## Setup
- No provider and no JavaScript are needed for the static look. Overlays are shown by a state class: `menu.is-open`, `toast.is-in`, `cmodal.is-open`, `dlg.is-open`, `drawer.is-open`, `notif.is-open`; the conversation pane `detail` fades in only inside `split.is-open`.
- `body` already gets the canvas colour and fonts. A full screen is the AppShell: `<aside class="sidebar">` + `<div class="main"><header class="topbar">…</header><div class="work">…</div></div>` (copy `components/Layout/AppShell`).
- The brand lockup is type, not an asset: `sidebar__word` holds the wordmark and `sidebar__glyph` the collapsed-rail monogram. Ecosphere ships no logo file — put your own product name in that text.
- Collapsed sidebar: put `data-rail` on `body`. That scope re-points `--sidebar-w` at `--sidebar-w-min`, hides `sidebar__word` and the `nav-item__label`s, shows `sidebar__glyph`, and turns each item's `data-label` into a hover tooltip.

## The three standards

**Icons — RemixIcon, always.** One set, drawn as a font: `<i class="ri-add-line" aria-hidden="true"></i>`. The glyph inherits colour and size from its parent, so an icon never carries its own colour rule, and the system sizes it per context (16px in a `btn`, 14px in a `btn--sm`, 18px in an `iconbtn`, 38px in an `empty__ico`). Every icon rule in the system is written `:is(svg,i[class*="ri-"])`, so positioning, colour and the expanded-state chevron rotation apply to the icon font and to a real SVG alike. Never inline an SVG for an icon. Real data graphics — charts, sparklines — stay SVG and are not icons.

Always give a decorative icon `aria-hidden="true"`, and give an icon-only control an `aria-label`.

**Display type — Fraunces.** Headings only, through `--font-display`: `display-1` (40px), `display-2` (28px), `display-3` (20px). Optical sizing is on, so a bigger heading is never also a heavier one. Everything else is `--font-ui` (Google Sans). Never set `font-family` yourself. Pair a heading with `subhead` (default), `eyebrow` + display + `subhead` (once per page), or display-3 + `body` at section level — see the Type component for the full scale and the figure rules.

**Numerals are never Fraunces.** Every figure — counts, stats, dates, scores, prices — takes `--font-num` and tabular figures. The system already does this for `hero__n`, `stat__n`, `panel__n` and friends; for your own numbers add `num`. A serif numeral at display size reads as editorial, and these are measurements.

## Class vocabulary (BEM `block__element--modifier`, states `is-*` / `on`)
| Family | Classes |
|---|---|
| Buttons | `btn` + `btn--primary` `btn--secondary` `btn--tertiary` `btn--danger` `btn--sm` `btn--wide`; on the dark wash `btn--onfill` `btn--ghostfill`; `iconbtn` (+ `iconbtn--sm` `iconbtn--out` `iconbtn--star` `iconbtn__dot`, pressed = `is-on`); `link` (+ `link--ul`, arrow icon `arr`); `split-btn` + `split-btn__c`; `railbtn`; `aibtn` |
| Status | `badge` + `badge--success` `badge--warning` `badge--danger` `badge--accent` `badge--neutral` `badge--notification` (+ `badge__dot`); `score` + `sc1`…`sc6`; `tag` inside `tags`; `chip` + `chip__lbl` |
| People | `avatar` (+ `avatar--xs` `avatar--sm` `avatar--lg`), initials as text |
| Text | `display-1` `display-2` `display-3`; `subhead`; `body` `body-sm`; `caption`; `eyebrow` (uppercase label); `num` (+ `num--xl` `num--lg` `num--sm`, `num__unit`, `figure`); `empty__t` `empty__h`; `th__n` `th__h`; `msg__t`; `lbl`; `sr` (visually hidden) |
| Forms | `field` + `field__l` + `req`; `input`; `fgrid` (two-up); `search` + `search__in` + `search__ico`; `finder` + `finder__in` + `finder__ico`; `comp` + `comp__in` + `comp__bar`; `ask` + `ask__in`; `fmt` + `fmt__sep` |
| Navigation | `tabs` (+ `tabs--page`) + `tab` + `is-active` + counts (`tab__n` plain, `badge--notification` filled); `pager` + `pager__c` + `pg` + `on` + `pg--gap`; `nav-item` + `is-active`; `filters` + `fil`; `wknav` |
| Lists & rows | `taskrow` inside `taskrows`; `listrow` (+ `is-read`; parts `listrow__lead` `listrow__b` `listrow__t` `listrow__s` `listrow__p` `listrow__meta` `listrow__more`) inside `listrows`; `rowitem` rows inside `rowgroup` under a `rowgroup__head`; `taskrow`; `tl` (timeline); `prow` inside `panel`; `urow` inside `upcoming`; `nrow` inside `notif` |
| Surfaces | `card` + `card__head` `card__body`; `hero` (+ `wash` `noise` `hero__main` `hero__cta` `hero__count`) with `panel`; `empty` + `empty__ico` + `tries`; `notice` + `notice__i` `notice__b` `notice__a`; `skel` (+ `skel--circle`) `skelrow`; `stat__value` `stat__n` `stat__delta`; `segbar` `legend` |
| Overlays | `menu` + `menu__head` `menu__opt` `menu__sep` `menu__foot` (+ `menu--right` `menu--wide`, checked = `on`, checkbox glyph `check`); `toasts` > `toast` (+ `toast--success` `toast--warning` `toast--danger` `toast--info`) + `toast__ico` `toast__t` `toast__d` `toast__act` `toast__x`; `dlg` + `dlgscrim`; `cmodal` + `cscrim`; `drawer`; `notif` |

## Tokens — always `var(--…)`, never a raw hex
- Colour: `--app-canvas` `--surface` `--surface-sunken` `--surface-inverse`; `--text-primary` `--text-secondary` `--text-muted` `--text-disabled`; `--accent` `--accent-hover` `--accent-press` `--accent-quiet` `--accent-tint` `--accent-tint-hi`; `--brand-violet`; `--success` `--warning` `--danger` `--info` each with `-tint`; chart ramp `--p0`…`--p5`; score scale `--sc-1`…`--sc-6` (+ `-t` tint, `-b` border).
- Lines and shape: `--border` `--border-strong` `--border-focus`; radii `--r-xs` `--r-sm` `--r-md` `--r-lg` `--r-xl` `--r-pill`; focus `--ring` `--ring-danger`.
- Type: `--font-display` (Fraunces, headings) `--font-ui` (Google Sans) `--font-num` (all figures).
- Space and layout: `--gap-inline` (8) `--gap-card` (16) `--gap-control` (18) `--gap-section` (32); `--sp-2`…`--sp-80`; `--sidebar-w` `--sidebar-w-min` `--topbar-h` `--content-max` `--page-x` `--row-h` `--x-prof`.
- Elevation and motion: `--el-rest` `--el-popover` `--el-modal`; `--dur-hover` `--dur-state` `--dur-enter`; `--ease-ui` `--ease-out`.

## Rules the components follow
- One `btn--primary` per region; everything else secondary, tertiary or an `iconbtn`. A `btn--danger` counts as that one primary — never put both in the same region.
- Resting cards carry `--el-rest` only and do not lift on hover. One gradient wash per screen (the `hero`), never behind data.
- Focus rings come from the global `:focus-visible` rule; never write your own outline.
- Status colour only through `badge` and `score`. There is no blue in the palette: `--info` is the accent.
- `badge--notification` is a count, not a state: it carries no dot and is the only badge that is filled. On a tab row, at most one tab gets it — the rest take `tab__n`.
- Numbers never take the display face, at any size, and always take tabular figures.
- Disabled controls are always paired with text that explains why (`notice`).

## Where the truth lives
`tokens/ecosphere.css` holds every custom property with the authors' comments; `_ds_bundle.css` holds every component rule with their rationale. Per component, `components/<Group>/<Name>/<Name>.prompt.md` has copy-ready markup and the class list, and `<Name>.html` is its preview card.

## Idiomatic build snippet
```html
<div class="work">
  <div class="hdr">
    <div class="tabs tabs--page" role="tablist"><button class="tab is-active" role="tab" type="button">All</button><button class="tab" role="tab" type="button">Archived</button></div>
    <div class="hdr__end"><button class="btn btn--primary" type="button"><i class="ri-add-line" aria-hidden="true"></i>New</button></div>
  </div>
  <div class="listrows">
    <div class="listrow" role="button" tabindex="0">
      <span class="avatar avatar--sm" aria-hidden="true">DR</span>
      <span class="listrow__b"><span class="listrow__t">Deploy request</span><span class="listrow__s">Release 4.12</span><span class="listrow__dash" aria-hidden="true">—</span><span class="listrow__p">Two checks are still running.</span></span>
      <span class="badge badge--warning"><span class="badge__dot" aria-hidden="true"></span>Pending</span>
      <span class="listrow__meta">2:20 PM</span>
    </div>
  </div>
</div>
```
Your own layout glue: `display:flex`/`grid` with `gap:var(--gap-inline)` and token colours. Do not invent new class names for library parts.

## Components

### Actions
- `Button` — The one primary per region, with secondary, tertiary, danger and on-fill variants.
- `IconButton` — Icon-only buttons: default, small, outlined, with unread dot, star toggle, and the sidebar rail toggle.
- `Link` — Inline text links: plain, underlined, and with a trailing arrow.

### Navigation
- `Tabs` — Underlined tabs in two sizes, with plain or notification counts.
- `Pager` — Result count with page buttons.
- `FilterChips` — Filter chip row; each chip opens a menu.

### Layout
- `AppShell` — Fixed sidebar + topbar + work area — the frame every screen sits in.
- `Hero` — Gradient wash with noise, a display figure, on-fill CTAs and a glass panel.
- `Card` — Resting surface cards: stat card with chart, insight card, upcoming list.

### Data
- `Badge` — Status badges with dot: success, warning, danger, accent, neutral, plus the filled notification count.
- `Avatar` — Initials avatars in four sizes.
- `Score` — Score pill on the six-step scale sc1 (best) to sc6.
- `Tags` — Tag cloud.
- `ListRow` — The workhorse list row: lead toggle, avatar, title/subtitle/preview, badge, meta, overflow.
- `TaskRow` — A row that owes you an action: due date plus one primary and two outlined icon buttons. Wrap in `taskrows`.
- `RowGroup` — A titled band with its rows underneath, for ranked or bucketed lists.
- `Timeline` — A dated group with nested entries under a running rule.
- `Thread` — Conversation pane: header, status bar, messages (mine/theirs) and the composer. Must sit inside a `.split.is-open` container.
- `Stat` — Stat head (eyebrow + value + delta), segmented bar and legend.
- `Skeleton` — Loading placeholders mirroring the real layout.
- `EmptyState` — Icon, display headline, one line of help, one primary — for both first run and no-results.

### Forms
- `TextField` — Labelled inputs with required marks, and the two-up field grid.
- `SearchField` — The page search bar and the compact finder with filter.
- `Composer` — Reply composer with the assist bar, attach, and split send.

### Feedback
- `Toast` — Bottom-left toasts: title, optional description and action, in four status types. Add `is-in` to show.
- `Notice` — Inline limit notice with icon, body and action.
- `Menu` — Popover menus: account menu, checkbox filter menu, range menu. Positioned absolute below their trigger; add `is-open`.
- `Dialog` — The centred modal: title, scrolling body, footer whose last button commits. Danger variant included.
- `ComposeModal` — Long-form compose modal with field rows, formatting toolbar and a side rail.
- `Drawer` — Right-side drawer.
- `Notifications` — Notifications popover under the bell.

### Typography
- `Type` — The full scale, heading/subheader pairing, and how figures are set.

## Migrated from a legacy design system

This system was carried over from the standalone version on 2026-09-18. The part of this README the author wrote predates the move, so any file names in it are the old ones. Where things are now:

- `styles.css`, `tokens/ecosphere.css`, `fonts/fonts.css`, `_ds_bundle.css` (the global stylesheets) → `project/components/bundle.css`, with the token declarations moved to `project/tokens.json` (`project/tokens.css` is generated from them)
- `_ds_bundle.js` → `project/components/bundle.js`
- showcase pages, each kept whole as one component’s preview (a page of examples, not an export of the bundle): `components/Actions/Button/Button.html` → `project/components/Button/preview.html`; `components/Actions/IconButton/IconButton.html` → `project/components/IconButton/preview.html`; `components/Actions/Link/Link.html` → `project/components/Link/preview.html`; `components/Data/Avatar/Avatar.html` → `project/components/Avatar/preview.html`; `components/Data/Badge/Badge.html` → `project/components/Badge/preview.html`; `components/Data/EmptyState/EmptyState.html` → `project/components/EmptyState/preview.html`; `components/Data/ListRow/ListRow.html` → `project/components/ListRow/preview.html`; `components/Data/RowGroup/RowGroup.html` → `project/components/RowGroup/preview.html`; … and 24 more
- the migration report, which lists what did not come across: `project/assets/notes/MIGRATION-REPORT.md`
