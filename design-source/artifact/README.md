Ecosphere is an **HTML + CSS class** system: there is no React component bundle, no provider and no JavaScript in the static look. Build with plain elements and the class names below (`className` in JSX), and let the tokens carry every value.

## What to load

1. `project/tokens.css` — generated from `tokens.json`: every custom property, the type-style classes and the `@font-face` for Google Sans (`project/fonts/GoogleSans.woff2`).
2. `project/components/bundle.css` — every component rule, loaded after the tokens.
3. Fraunces, the display face, is the one thing that comes from outside: `https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..700&display=swap`. Self-host it and repoint that link for a fully offline build; nothing else changes.

Everything else ships with the system, RemixIcon included — the icon face is `project/fonts/remixicon.woff2`, declared in `tokens.json` beside Google Sans, and the `ri-*` classes live at the end of `bundle.css`. Do not add a stylesheet link for the icons: a third-party sheet does not load inside the system's own preview frames, which is exactly how every icon in every card went blank once before.

Show and hide overlays with a state class: `menu.is-open`, `toast.is-in`, `cmodal.is-open`, `dlg.is-open`, `drawer.is-open`, `notif.is-open`. The conversation pane `detail` fades in only inside `split.is-open`.

Frame a full screen with the AppShell: `<aside class="sidebar">` + `<div class="main"><header class="topbar">…</header><div class="work">…</div></div>` — copy the markup from the AppShell preview. Collapse the sidebar by putting `data-rail` on `body`: that scope re-points `--sidebar-w` at `--sidebar-w-min`, hides `sidebar__word` and the `nav-item__label`s, shows `sidebar__glyph`, and turns each item's `data-label` into a hover tooltip. It is a layout state, not a colour theme — no colour changes with it.

Set the brand lockup in type, not an asset: `sidebar__word` holds the wordmark and `sidebar__glyph` the collapsed-rail monogram in `--brand-violet`. Ecosphere ships no logo file — put your own product name in that text.

## Content fundamentals

- Write a toast title as a fact, not a sentence: "Rotation failed", never "The rotation has failed". Put the consequence in `toast__d` — what did **not** happen and what to do — and drop it for a confirmation nobody has to think about ("Record saved").
- Name the consequence on a destructive button: "Delete request", never "OK".
- Make an empty state's helper line say what will fill the space or what to change. Never "No data available": it tells the reader nothing they cannot already see.
- Give a heading one `em` to carry the accent. Two accents in a line is no emphasis at all.
- Set labels, headings and menu items in sentence case — "New request", "Browse all records", "Clear filters". `eyebrow` is the one uppercase style, and the CSS applies the casing.
- Pair every disabled control with text that explains why, usually a `notice`.
- Draw every icon from RemixIcon; the system's own copy uses no emoji, and status is carried by a `badge` or a `score`, never by a symbol alone.

## Visual foundations

### Colour

Ecosphere is blue on cool slate. Blue carries every accent, selection and chart; the grounds and inks are slate; green, orange and red appear only as status. Reach for a token, never a raw hex. Each token's own note in the Colors table says what uses it. Token names such as `--brand-violet` and `--brand-violet-tint` are kept for compatibility and now hold blue.

- **Grounds:** `--app-canvas` for the page and sidebar, `--surface` for cards and overlays, `--surface-sunken` for wells and row hover, `--surface-inverse` for an inverted panel.
- **Ink:** slate. `--text-primary` for copy and row titles, `--text-secondary` for subheads and second-rank text, `--text-muted` for meta and resting icons, `--text-disabled` for disabled controls.
- **Accent:** one blue family, `--accent` #1d57a6. `--accent` fills `btn--primary` and sets accent ink; `--accent-hover`, `--accent-press` and `--accent-quiet` are its states, `--accent-tint` and `--accent-tint-hi` its fills. Use `--text-on-accent` for text on an accent fill.
- **Status:** `--success`, `--warning`, `--danger` (green, orange and red), each with a `-tint`. They are the only colours outside the blue family. `--info` is the accent value. Let status colour reach the screen only through `badge`, `score`, `toast` and `notice`.
- **Data:** the six-step chart ramp `--p0`…`--p5`, light to dark blue, bound inline as the Stat card binds it (`style="background:var(--p5)"`); the categorical `--cat-1`…`--cat-6`, blues taken in order from `--cat-1` (the accent), alternating dark and light, with a slate last; and the six-step score scale `--sc-1` (best) to `--sc-6`, in blues and slates, each with a `-t` tint and `-b` border.
- **Veils:** four translucent values that cannot be derived from a solid token — `--veil` (the frosted masthead ground), `--scrim` (the dim behind a modal), `--ink-plate` (a caption plate over imagery), `--tint-today` (the marked column in a `Timetable`). Each one tracks a solid token by hand; change the solid and change these with it.
- **Selection:** `--brand-violet-tint` is the one selection fill — a selected table row, the `dtable__top` toolbar in its selected state, a chosen `pill`, the ring on `plan--pick`. `--accent-tint` is for quiet, unselected fills; a whole row of it reads as disabled.
- **Contrast:** `--text-primary` reads at 16.1:1 and `--text-secondary` at 6.2:1 on `--surface`. Three pairs sit on or below the 4.5:1 floor and are kept as they are: `--text-muted` (4.5:1 on `--surface`, 4.2:1 on `--surface-sunken`), the `.sc3` score tag (4.5:1 at 11.5px; the other score tags clear 5:1), and both border tokens against `--surface` (1.2:1 and 1.4:1). So: never set anything a reader must actually read in `--text-muted`, and never let a border alone be what separates a control from its ground.

### Type

Two faces, and a third slot for figures:

| | Face | Token | Used for |
|---|---|---|---|
| Display | Fraunces | `--font-display` | `display-1/2/3` and nothing else |
| UI | Google Sans | `--font-ui` | every label, control, body and subhead |
| Figures | Google Sans | `--font-num` | every number, at any size |

Never set `font-family` yourself — those three tokens are the whole vocabulary. The scale is `display-1` 40px, `display-2` 28px, `display-3` 20px, `subhead` 15px, `body` 14px, `body-sm` 13px, `caption` 12px, `eyebrow` 10.5px. Optical sizing is on for the display face, so a bigger heading is never also a heavier one, and tracking eases toward neutral as size drops (−.016em at 40px, −.008em at 20px).

Pair a heading with what follows it in one of three ways: `display-2` + `subhead` (the default — the subhead stays on the UI face, since two serifs stacked read as a pull quote); `eyebrow` + display + `subhead` once at the top of a page and nowhere else on it; or `display-3` + `body` at section level, because a subhead under a small heading competes for the same job. Keep `display-1` for a page with one idea — an empty state, a landing panel; a view that needs two of them needs two views.

### Figures

Never set a number in the display face, at any size, and always keep tabular figures so a changing value cannot shift what sits beside it. `num` is the base; `num--xl` (44px), `num--lg` (30px) and `num--sm` (18px) are the heading-scale sizes. Ride the unit on the baseline with `num__unit` inside a `figure` row. A figure inside a heading still stays on the UI face — wrap it in `num` and leave the rest of the line in Fraunces. `stat__delta` is the one place a figure takes a status colour.

### Space and layout

Space with `--gap-inline` (8px) between controls in a row, `--gap-card` (16px) between cards, `--gap-control` (18px) above a control row, `--gap-section` (32px) between sections; the `--sp-2`…`--sp-80` scale is there for your own glue, since the component rules write their paddings as literal px. Layout constants: `--sidebar-w` 248px and `--sidebar-w-min` 64px, `--topbar-h` 64px, `--content-max` 1400px on `.work`, `--page-x` 32px gutters, `--row-h` 56px. The system is designed at a desktop width of 1280px and degrades below it — `BUILD.md` and `Wide viewport check.html` explain why that width has to be a real viewport when you check anything.

### Shape, elevation and motion

Radii climb `--r-xs` 6px (`skel`, legend rows) → `--r-sm` 10px (menu options, nav items, tooltips) → `--r-md` 12px (rows, inputs, notices, toasts) → `--r-lg` 18px (cards, panels, task rows) → `--r-xl` 24px (dialogs, drawers, the hero) → `--r-pill` for anything fully round (buttons, badges, scores, tags, search).

An element with a coloured edge bar (a selected row's leading rule, a notice or toast stripe, an inset-shadow edge) has no border radius on that side.

Give a resting card `--el-rest` and nothing more — resting cards do not lift on hover. `--el-popover` belongs to the floating layer (menus, tooltips, toasts, notifications), `--el-modal` to `cmodal`, `dlg` and `drawer`. One gradient wash per screen, the `hero`, and never behind data.

Transition with `--dur-hover` (180ms) for hover and colour, `--dur-state` (340ms) for panes and overlays, on `--ease-ui` by default and `--ease-out` for a surface that enters or slides.

### States and focus

Let focus come from the global `:focus-visible` rule — a 2px `--border-focus` outline, plus the `--ring` halo on text controls — and never write your own outline. Hover fills come from `--surface-sunken` on neutral rows and `--accent-tint-hi` on controls that already sit on a tint.

## Iconography

RemixIcon 4.5.0, one set, drawn as a font and shipped with the system: `<i class="ri-add-line" aria-hidden="true"></i>`. All 3,036 glyph classes are there, so swapping `ri-add-line` for any other name in the set is the whole of adding an icon. The glyph inherits colour and size from its parent, so an icon never carries its own colour rule, and the system sizes it per context — 16px in a `btn`, 14px in a `btn--sm`, 18px in an `iconbtn`, 38px in an `empty__ico`. Every icon rule is written `:is(svg,i[class*="ri-"])`, so positioning, colour and the expanded-state chevron rotation apply to the icon font and to a real SVG alike. Never inline an SVG for an icon; real data graphics — charts, sparklines — stay SVG and are not icons.

Give a decorative icon `aria-hidden="true"` and an icon-only control an `aria-label`. Status icons pair fixed: `toast--success` with `ri-checkbox-circle-line`, `toast--warning` with `ri-error-warning-line`, `toast--danger` with `ri-close-circle-line`, `toast--info` with `ri-information-line`; no modifier gives the accent rule, for progress that is neither good nor bad news.

## Class vocabulary (BEM `block__element--modifier`, states `is-*` / `on`)

| Family | Classes |
|---|---|
| Buttons | `btn` + `btn--primary` `btn--secondary` `btn--tertiary` `btn--danger` `btn--sm` `btn--wide`; on the dark wash `btn--onfill` `btn--ghostfill`; `iconbtn` (+ `iconbtn--sm` `iconbtn--out` `iconbtn--star` `iconbtn__dot`, pressed = `is-on`); `link` (+ `link--ul`, arrow icon `arr`); `split-btn` + `split-btn__c`; `railbtn` |
| Status | `badge` + `badge--success` `badge--warning` `badge--danger` `badge--accent` `badge--neutral` `badge--notification` (+ `badge__dot`); `score` + `sc1`…`sc6`; `tag` inside `tags`; `chip` + `chip__lbl` |
| People | `avatar` (+ `avatar--xs` `avatar--sm` `avatar--lg`), initials as text |
| Text | `display-1` `display-2` `display-3`; `subhead`; `body` `body-sm`; `caption`; `eyebrow` (uppercase label); `num` (+ `num--xl` `num--lg` `num--sm`, `num__unit`, `figure`); `empty__t` `empty__h`; `th__n` `th__h`; `msg__t`; `lbl`; `sr` (visually hidden) |
| Forms | `field` + `field__l` + `req` + `field__hint` / `field__err` / `field__foot`; `input` (+ `input--num`); `textarea` (+ `textarea--sm` `textarea--lg`, `charcount`); `fgrid` (two-up); `ifield` + `ifield__ico` (+ `ifield--end`); `stepper` + `stepper__b--up` `stepper__b--dn`, `input__unit`; `otp` + `otp__d` (+ `otp--sm`, `otp__sep`, `is-filled`, `is-invalid`); `phonefield` + `phonefield__cc` `phonefield__sep` `phonefield__in`; `cal` + `cal__head` `cal__m` `cal__grid` `cal__dow` `cal__d` (+ `is-today` `is-sel` `is-out`) + `cal__foot`; `timelist` + `timeopt` + `timelist__sec`; `cbox`; `search` + `search__in` + `search__ico`; `finder` + `finder__in` + `finder__ico`; `comp` + `comp__in` + `comp__bar`; `fmt` + `fmt__sep` |
| Navigation | `tabs` (+ `tabs--page`) + `tab` + `is-active` + counts (`tab__n` plain, `badge--notification` filled); `pager` (+ `pager--bar` `pager--compact`) + `pager__c` `pager__n` `pager__size` `pager__jump` + `pgsize` + `pgsel` + `pg` + `on` + `pg--gap`; `nav-item` + `is-active`; `filters` + `fil`; `wknav` |
| Lists & rows | `taskrow` inside `taskrows`; `listrow` (+ `is-read`; parts `listrow__lead` `listrow__b` `listrow__t` `listrow__s` `listrow__p` `listrow__meta` `listrow__more`) inside `listrows`; `rowitem` rows inside `rowgroup` under a `rowgroup__head`; `tl` (timeline); `prow` inside `panel`; `urow` inside `upcoming`; `nrow` inside `notif` |
| Charts | `chart` + `chart__head` `chart__t` `chart__sub` `chart__fig` `chart__foot`; series slots `s1`…`s6` (+ `s-rest`); marks `mk-line` `mk-area` `mk-dot` `mk-bar` `mk-val` `mk-hit`; axes `ax` (+ `ax--strong`) `ax__t` `ax__lbl`; `pie__s`; `donut__n` `donut__l`; `radar__web` `radar__spoke` `radar__area` `radar__line` `radar__t`; `legend--row` + `legend__sw` / `legend__key` |
| Tables | `tablewrap` > `table` (+ `table--compact` `table--sticky` `table--pinned` `table--fixedw`); cells `col-num` `col-sel` `col-act`, parts `table__t` `table__s` `table__cell` `table__act`, sortable header `sortbtn` on a `th[aria-sort]`, frozen `is-pin` / `is-pin-end`; `dtable` + `dtable__top` (+ `is-sel`) `dtable__t` `dtable__n` `dtable__end` `dtable__scroll` `dtable__foot` |
| Surfaces | `card` + `card__head` `card__body`; `hero` (+ `wash` `noise` `hero__main` `hero__cta` `hero__count`) with `panel`; `empty` + `empty__ico` + `tries`; `notice` + `notice__i` `notice__b` `notice__a`; `skel` (+ `skel--circle`) `skelrow`; `stat__value` `stat__n` `stat__delta`; `segbar` `legend` |
| Campus layout | `mast` + `mast__in` `mast__id` `mast__eyebrow` `mast__school`; `page` + `ptop` `ptitle` `psub` `pacts`; `cg` (+ `cg--2` `cg--3` `cg--rail` `cg--studio`); `csec` + `csec__h` `csec__t`; `cline` `crow`; `brand` + `brand__t` `brand__w`; `navsec` |
| Campus controls | `seg` (+ `seg--tight`, selected `on`, marks `on--p` `on--a` `on--l`); `cycsel` + `cycbtn` (+ `cycbtn__k` `cycbtn__c`) + `cycmenu`; `pills` > `pill` (+ `pill--add`, selected `on` / `[data-on]`); `selbtn` + `selbtn__c`; `tpick` (+ `tpick--empty` `tpick--clash`); `tcell` `tname` `tsub` |
| Campus data | `bar` (+ `bar--ok` `bar--warn` `bar--bad`) > `span`; `ring` (+ `ring--ok` `ring--warn` `ring--bad`), value on `--v`; `kv` > `dt` `dd`; `lbr` (+ `lbr--top`, button form `lbrl`) + `lbr__p` `lbr__b` `lbr__n` `lbr__h`; `step` (+ `step--miss`) + `step__i` `step__n`; `bp` + `bp__n`; `src` + `src__t` `src__b` `src__n` `src__h`; `ph`; `scan` + `scan__cap`; `big` `nd` |
| Timetable | `ttwrap` > `tt` + `tt__corner` `tt__days` `tt__day` (+ `is-today`) `tt__dnum` `tt__dlab` `tt__times` `tt__time` `tt__cols` `tt__col` `tt__hr`; `tt__now` + `tt__nowdot` `tt__nowlab`; `evt` + `evt__t` `evt__h` `evt__w` (+ `subj1`…`subj6`, `is-warn` `evt--crit` `is-now`); `slot`; `ttbreak` |
| Assessment | `qitem` + `qitem__top` `qitem__no` `qitem__q` `qitem__m` `qitem__f`; `cite`; `plan` (+ `plan--pick`) + `plan__p` `plan__l` `plan__f` |
| Overlays | `menu` + `menu__head` `menu__who` (+ `menu__who-n` `menu__who-h`) `menu__opt` `menu__sep` `menu__foot` (+ `menu__foot--split`) (+ `menu--right` `menu--wide`, checked = `on`, checkbox glyph `check`); `toasts` > `toast` (+ `toast--success` `toast--warning` `toast--danger` `toast--info`) + `toast__ico` `toast__t` `toast__d` `toast__act` `toast__x`; `dlg` (+ `dlg--wide`) + `dlgscrim` / `dscrim` + `dlg__b` `dlg__note` `sp` + `dlgrow` (+ `dlgrow__b` `dlgrow__n` `dlgrow__h`); `cmodal` + `cscrim`; `drawer`; `notif` |

## Rules the components follow

- Put one `btn--primary` in a region and make everything else secondary, tertiary or an `iconbtn`. A `btn--danger` **is** that one primary — never both in the same region.
- Give a resting card `--el-rest` only, and no hover lift. Keep to one gradient wash per screen (the `hero`), never behind data.
- Take focus rings from the global `:focus-visible` rule; never write your own outline.
- Let status colour through only via `badge` and `score`. `--info` is the accent blue, not a hue of its own.
- Treat `badge--notification` as a count, not a state: it carries no dot and is the only filled badge. On a tab row at most one tab gets it — the rest take `tab__n`.
- Keep numbers off the display face at any size, always with tabular figures.
- Pair every disabled control with text that explains why (`notice`, or a `field__hint` on a field).
- Give a field one line of help: a `field__hint` says the format, a `field__err` replaces it when the value is wrong. Never stack the two.
- Say the range and the total in a `pager__c` — "51–75 of 187", not a bare page number — and elide long page rows with `pg--gap`.
- Right-align a figure column with `col-num` and leave everything else left. Never stripe a table — the hairline separates the rows, and striping fights the selected state.
- Colour a chart by the job the colour does: `--cat-1`…`--cat-6` in fixed order when the series **are** the subject (`--cat-1` first, dark and light blues alternating so neighbours stay apart), the `--p0`…`--p5` ramp when the job is magnitude, and one slot plus `--text-disabled` when a single series is the story. Never cycle the slots, and never put two y-scales on one chart.
- Give a chart a legend from two series up, direct labels at four or fewer, and text in ink tokens — a value never wears its series colour.
- Invent no new class names for library parts; write your own layout glue as `display:flex`/`grid` with `gap:var(--gap-inline)` and token colours.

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

## Where the truth lives

- **Tokens:** `project/tokens.json` is the source and `project/tokens.css` the compiled sheet; every token carries a usage note saying what consumes it.
- **Fonts:** `project/fonts/` holds Google Sans and the RemixIcon face; `tokens.json` lists both.
- **Component rules:** `project/components/bundle.css` is what you ship. `project/docs/_ds_bundle.annotated.css` is the same stylesheet with the authors' rationale in comments — edit there first and regenerate, following `BUILD.md`, which also records the brace bug that once killed 253 rules and the checks that catch it.
- **Per component:** `project/components/<Name>/README.md` is the short guide and `project/components/<Name>/preview.html` is the showcase page itself — copy-ready markup for every state. The long-form write-up, with the class list and worked examples, is `project/docs/components/<Group>/<Name>/<Name>.md`.

## Components

### Actions
- `Button` — The one primary per region, with secondary, tertiary, danger and on-fill variants.
- `IconButton` — Icon-only buttons: default, small, outlined, with unread dot, star toggle, and the sidebar rail toggle.
- `Link` — Inline text links: plain, underlined, and with a trailing arrow.

### Navigation
- `Tabs` — Underlined tabs in two sizes, with plain or notification counts.
- `Segmented` — One-of-N filter with the count inside each option; register marks take a status colour.
- `CycleSelect` — The header control that says which cycle, year or term the whole screen is scoped to.
- `Pagination` — The count, rows-per-page or go-to-page, and the page row — as a bar, a row, or prev / next.
- `FilterChips` — Filter chip row; each chip opens a menu.

### Layout
- `AppShell` — Fixed sidebar + topbar + work area — the frame every screen sits in.
- `Masthead` — The institution's name where a topbar would be, tightening into a navbar on scroll.
- `PageHeader` — Eyebrow, title, what the screen governs, and the actions on one baseline.
- `PageGrid` — The four column shapes (two-up, three-up, rail, studio) and the section header between them.
- `PlanCard` — A price card: promise, price, what is included, one action on a shared baseline.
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
- `Statistics` — Stat head (eyebrow + value + delta), segmented bar and legend.
- `BarChart` — Columns with rounded caps and values, single series or grouped.
- `LineChart` — Two to four series over time, with end labels and an emphasis form.
- `AreaChart` — One series over time under a 10% wash, plus small multiples.
- `PieChart` — Part-to-whole at a glance, up to six slices.
- `DonutChart` — The same ring with the total in the middle.
- `RadarChart` — A profile across five to seven measures on one scale.
- `Skeleton` — Loading placeholders mirroring the real layout.
- `Placeholder` — A hatch for space that is empty, and the captioned viewport a scan sits in.
- `Meter` — One proportion as a 6px bar or a 92px ring, with state colours.
- `KeyValue` — The facts of one record as a real description list.
- `LeaderRow` — The compact rail row: rank, avatar, name, why it is here, state.
- `Checklist` — Audit rows: `step` for what passed, `bp` for how a total was reached.
- `SourceRow` — A document the system has ingested, with its extent and index state.
- `EmptyState` — Icon, display headline, one line of help, one primary — for both first run and no-results.
- `Table` — The base table: header, hairline rows, figure column, compact density.
- `DataTable` — Toolbar, sortable headers, row selection, sticky header, action column, pager.
- `TableFixed` — A wide table with the first and last columns frozen while the rest scrolls.

### Forms
- `TextField` — Labelled inputs with required marks, and the two-up field grid.
- `ChoicePills` — Many small values chosen at once: sections, working days, periods.
- `SelectButton` — A disclosure button opening a `Menu`, for a choice a native select cannot show.
- `SearchField` — The page search bar and the compact finder with filter.
- `Composer` — Reply composer with attach and split send.
- `NumberField` — An editable figure, with steppers and a unit inside the box.
- `Textarea` — The multi-line field in three heights, with an optional counter.
- `EmailField` — An email field with the mail glyph and its validation states.
- `PhoneField` — A dial code and a number in one box.
- `OtpField` — A one-time code, one box per digit, in four, five or six digits.
- `DatePicker` — A date field and the month grid that opens from it.
- `TimePicker` — A time field and the list of times that opens from it.

### Feedback
- `Toast` — Bottom-left toasts: title, optional description and action, in four status types. Add `is-in` to show.
- `Notice` — Inline limit notice with icon, body and action.
- `Menu` — Popover menus: account menu, checkbox filter menu, range menu. Positioned absolute below their trigger; add `is-open`.
- `Dialog` — The centred modal: title, scrolling body, footer whose last button commits. Danger variant included.
- `ComposeModal` — Long-form compose modal with field rows, formatting toolbar and a side rail.
- `Drawer` — Right-side drawer.
- `Notifications` — Notifications popover under the bell, with a tab per category.

### Scheduling
- `Timetable` — A week as a time gutter plus one column per day; subject is the colour, a clash is a glyph.

### Assessment
- `QuestionItem` — A question with its marks, and either its provenance or its mark scheme.

### Typography
- `Type` — The full scale, heading/subheader pairing, and how figures are set.

## Imported from the Campus ERP designs

Sixteen components came in on 2026-09-18 from a fifteen-screen school ERP drawn against Phixy, this system's ancestor — the `Masthead`, `PageHeader`, `PageGrid`, `PlanCard`, `Segmented`, `CycleSelect`, `ChoicePills`, `SelectButton`, `Meter`, `KeyValue`, `LeaderRow`, `Checklist`, `SourceRow`, `Placeholder`, `Timetable` and `QuestionItem` — plus additions to `AppShell` (the `brand` lockup and `navsec` labels), `Dialog` (`dlg--wide`, the sunken footer, `dlgrow`) and `Table` (`tpick`, `tcell`).

Three things to know about that import:

- **The markup is unchanged**, so a screen from those designs pastes in as it is. The single exception is the timetable grid, which arrived as `.cal` and would have collided with the date picker's month grid; it is `.tt` here.
- **Colour is entirely this system's.** The import declared no palette — it was `var()`-driven against tokens Ecosphere also has, so it took these values by construction. The four translucent values it hard-coded are now the veil tokens above. Two deliberate recolours: a meter's unfilled track is `--surface-sunken` rather than `--accent-tint`, matching the charts, and everything that means *selected* moved to `--brand-violet-tint`.
- **The import's type layer was not taken.** It re-pointed `--font-ui` and `--font-num` at Archivo and set Fraunces' `SOFT` and `WONK` axes, neither of which this system loads. Titles take `--font-display` and figures `--font-num`, as everywhere else here.

## Migrated from a legacy design system

This system was carried over from the standalone version on 2026-09-18. The part of this README the author wrote predates the move, so any file names in it are the old ones. Where things are now:

- `styles.css`, `tokens/ecosphere.css`, `fonts/fonts.css`, `_ds_bundle.css` (the global stylesheets) → `project/components/bundle.css`, with the token declarations moved to `project/tokens.json` (`project/tokens.css` is generated from them)
- `_ds_bundle.js` → `project/components/bundle.js`
- showcase pages, each kept whole as one component’s preview (a page of examples, not an export of the bundle): `components/Actions/Button/Button.html` → `project/components/Button/preview.html`; `components/Actions/IconButton/IconButton.html` → `project/components/IconButton/preview.html`; `components/Actions/Link/Link.html` → `project/components/Link/preview.html`; `components/Data/Avatar/Avatar.html` → `project/components/Avatar/preview.html`; `components/Data/Badge/Badge.html` → `project/components/Badge/preview.html`; `components/Data/EmptyState/EmptyState.html` → `project/components/EmptyState/preview.html`; `components/Data/ListRow/ListRow.html` → `project/components/ListRow/preview.html`; `components/Data/RowGroup/RowGroup.html` → `project/components/RowGroup/preview.html`; … and 24 more
- the migration report, which lists what did not come across: `project/assets/notes/MIGRATION-REPORT.md`
