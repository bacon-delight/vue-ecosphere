# Changelog

## 1.21.0 — 2026-12-24

### Added

- **`EcoFileChip`: one file, with its name, size and upload state.** A ready chip is a button
  that emits `open`, unless `openable` is false; `removable` adds a remove button that emits
  `remove`; `uploading` and `failed` show where an upload stands, with the reason under a failed
  one. Screen readers hear the file's name with the reason. Not in `react-ecosphere` yet.
- **`EcoThread` shows a message's files.** `files` on a message are chips under its text;
  pressing one emits `@open-file` with that file. A message with files and no text is the chips
  alone. Not in `react-ecosphere` yet.
- **`EcoThread` holds files waiting to be sent.** `attachments` are listed in the message box,
  each with a remove button that emits `@remove` with its id. Send and Enter wait while one is
  uploading or failed. The list is at most 180px tall, or 30% of the window's height if that is
  less, and scrolls beyond that. Screen readers are told in one sentence which files were added, and
  of a removal only when the person pressed the file's remove button. Removing by keyboard moves
  focus to the message box; a tap or click does not, so a phone's keyboard stays down. Not in
  `react-ecosphere` yet.
- **`EcoThread` takes files.** With `attachments`, the attach button opens a file picker, files can
  be dropped anywhere on the conversation (the message box is highlighted while there is room) or
  pasted in the message box, and `@attach` carries them. `accept` and `maxFiles` filter what it
  carries; `@reject` hands back the rest. A paste of text copied with its formatting and a picture
  of it, as from a spreadsheet, stays a text paste, and dragging something out of the conversation
  attaches nothing. With `attachments`, `noAttach` and `disabled` take no files, and a file dragged
  over them does not open in the tab. With a `#composer` slot the thread intercepts no drop or
  paste. Without `attachments`, `@attach` is the bare event it was. Not in `react-ecosphere` yet.

### Fixed

- **The attach button's tooltip in `EcoThread` can be read.** It opened below the button and to its
  left, where the pane cut it off. It now opens above the button and to the right. This changes
  existing threads too.

Apart from that tooltip, threads that pass neither `attachments` nor `files` do not change.

## 1.20.1 — 2026-12-24

### Fixed

- **The figure after a horizontal `EcoBarChart` bar stays inside the chart where the names leave
  room.** A wide figure, such as 12,500,000 after the longest bar, crossed the right edge. The scale
  now stops short enough for the widest figure when one would not fit; the names keep their space, so
  a chart too narrow for the names and the figure together still overflows. Charts whose figures fit
  do not change.
- **End figures on an `EcoLineChart` no longer print over each other.** Figures at the last period
  are kept a line apart, in the order of their values and as near their lines' ends as that allows,
  within the plot. When the plot cannot hold them all, none is shown; the legend still gives each
  series' last value.
- **A wide end figure on an `EcoLineChart` stays inside the chart.** The plot gives up room on the
  right for it. A figure so wide that the plot would keep less than half its width is not printed,
  and then none are. Charts whose figures fit do not change.
- **An `EcoMenu` foot wraps instead of leaving the menu.** Two text buttons ran past the menu on a
  narrow screen. A split foot's later items stay at the end side. Beside a button, a long line is
  still cut and a caption still wraps its own text; when even the caption's longest word does not
  fit, the foot wraps. Two tertiary buttons alone in a plain foot may reach into
  its end padding before they wrap. Two long links, or a wide button after a caption, now take a row
  each where they used to share one.
- **Long text without spaces stays in its card.** A card's title and subtitle, a caption in its foot
  and a legend's label break a word that is longer than the line.

## 1.20.0 — 2026-12-23

### Added

- **`EcoThread` shows rich content under a message.** Mark a message `rich` and fill the `#rich`
  slot with tables or charts: it uses the pane's width, with the avatar beside the start of the
  text. A new rich message taller than the pane is shown from its first line. While a thread has rich
  content its view is kept in place as anything in it changes size (a chart redraws once it has
  measured itself), until the reader scrolls. When `pending` ends with no new message, as after a
  send that failed, a reader who has not scrolled away stays at the end. Threads without `rich`
  behave as before. Not in `react-ecosphere` yet.
- **`EcoChoicePrompt`: a question with ready answers**, and "Other" for the reader's own words. It
  emits `choose` with the text; set `answer` to show what was picked, and `disabled` while it is
  being sent. Typed words stay in the field after a send that failed, and focus stays on the prompt
  when its buttons lock. Not in `react-ecosphere` yet.
- **`drawIn` on `EcoBarChart`, `EcoLineChart` and `EcoDonutChart`.** The chart draws itself once,
  when it first appears with data: bars rise from their zero line, lines run from the start and the
  ring fills clockwise from the top. Nothing moves under reduced motion. Not in `react-ecosphere`
  yet.
- **`EcoFadeIn`: blocks that fade in one after another**, once, when first shown. Each direct child
  is a block; what is added after the first couple of seconds appears at once, and nothing moves
  under reduced motion. Not in `react-ecosphere` yet.
- **`hint` on a menu entry**, a muted second line under its label, on actions, checkboxes and
  radios. Not in `react-ecosphere` yet.

### Fixed

- **The foot of an `EcoMenu` can be reached by keyboard.** The arrow keys, Home and End stopped at
  the last entry; they now go on to the enabled controls in the foot. Not in `react-ecosphere` yet.
- **Escape closes an `EcoMenu` with no entries.** Opening one now puts the focus on the first
  control in its foot, or keeps it on the trigger. Escape on the trigger now closes any open menu,
  with entries or without, and no longer reaches a drawer or dialog around it; while the menu is
  closed it still does. Not in `react-ecosphere` yet.
- **`EcoThread` no longer forces 400px at 1024px and above.** A thread in a narrower space ran out
  of it. The same goes for hand-written markup where a `.detail` is alone in its `.split.is-open`; a
  detail beside a list keeps its 400px. Not in `react-ecosphere` yet.
- **A long name in a horizontal `EcoBarChart` stays in its space.** It is cut with "…", and the
  tooltip and the bar's `aria-label` have the full name. Charts whose names fit do not change. Not
  in `react-ecosphere` yet.
- **Long axis names in `EcoLineChart` no longer touch.** Names are thinned, or cut and thinned, by
  their measured width, and one that reached past the chart's edge moves inside it. Charts whose
  names fit do not change. Not in `react-ecosphere` yet.
- **`EcoLineChart` draws a value between two gaps.** No line reaches it, so it was missing; it is
  now a point. Not in `react-ecosphere` yet.

## 1.19.0 — 2026-12-23

### Added

- **`EcoThread` can carry an assistant conversation.** A message takes a `note`, a muted line under
  its text (`bubble__note`), for what a reply was based on. `pending` adds a bubble on the other
  side for a reply still on its way (`bubble--pending`, three dots and "Working…" or your own
  text), with the dots still under reduced motion. Pass `pending` from the start (`false` until a
  reply is due): that renders the polite live region (`thread__live`) the text is announced from.
  `disabled` locks the message box, attach and send, and `noAttach` hides the attach button. A
  thread that uses none of them renders as before. The avatar stays beside the text of a message
  with a note, and unlocking gives focus back to the message box if it had it and focus has not
  moved elsewhere. Not in `react-ecosphere` yet.

### Fixed

- **`EcoThread` initials skip punctuation**, as `EcoAvatar`'s do since 1.16.1. They are taken from
  the first two words that have a letter or a digit, one character from each: "(North) Riverside"
  gave "(R"; it now gives "NR".

## 1.18.0 — 2026-12-22

### Added

- **`EcoFieldGroup`: one flag for all the text a form cannot use.** A form had to bind
  `v-model:unusable` on every date, time and number field, and one that was forgotten saved its
  refused text as empty. Put the form's fields in `<EcoFieldGroup v-model:unusable="bad">` and block
  saving on `bad`, in Save's handler too. It counts every `EcoDatePicker`, `EcoTimePicker` and
  `EcoNumberField` below it, however deep, also in dialogs and drawers, until the text is corrected
  or the field is reset, disabled or removed. It adds no element. Groups nest, and a field counts
  for every group around it. Not in `react-ecosphere` yet.
- **`unusableError`** on the three fields, and **`rangeError`** on `EcoDatePicker`, replace the
  sentences below. Not in `react-ecosphere` yet.
- **`confirm.close()`: a page takes back the questions it asked.** A question from `useConfirm()`
  stayed on screen when the page behind it had gone or turned to another record, and could be
  answered there. `const confirm = useConfirm()` now also has `close()`: it withdraws what was asked
  through that `confirm`, shown or still waiting, and nobody else's. The promise resolves `false`
  and the focus returns as after Cancel. If `onConfirm` is already running, only the dialog goes and
  the promise tells how the work ended. Nothing is withdrawn unless you ask for it: use
  `onBeforeUnmount(confirm.close)`, or a `watch`. `useConfirm()` now returns a function of its own
  for each call. Not in `react-ecosphere` yet.

### Changed

- **A field with text it cannot use says so in words.** It had a red edge only, unless the page
  passed an `error`. In place of the hint it now shows "Enter a number, as in 12." (with a
  fractional `step` "Enter a number, with a point for decimals: 4.5."), "Enter a date as in
  31/12/2026.", "Enter a time as in 09:30 AM.", or the range that a date is outside of. It appears
  together with the red edge, so not while "-" or "1,2" can still become a number. An `error` from
  the page wins. A field without a hint grows by that line. After a press elsewhere, the line, and
  the range error of `EcoNumberField`, waits until the press is over, so the button pressed does not
  move away. Not in `react-ecosphere` yet.
- **A date or time that is put right is usable at once.** The red edge and `unusable` stayed until
  the field was left, so a Save that was off because of them did not take the first press. They now
  go as soon as the text can be used or the box is empty. The value itself still follows when the
  field is left, or by the press on Save. A page that clears the flag while the text is still there
  now hears `true` once more. Not in `react-ecosphere` yet.

### Fixed

- **A date, time or number typed just before a tap on Save is the one that is saved.** Safari on
  iPhone and iPad may keep the focus in the field when a button is tapped. `EcoDatePicker`,
  `EcoTimePicker` and the `clamp` of `EcoNumberField` waited for the field to lose the focus, so
  Save still found the old value, or missed that the text cannot be used, while the field showed the
  new one. A press outside the field now commits the text first, before the click arrives. The focus
  and the on-screen keyboard stay where they are, a scroll commits nothing, and browsers that move
  the focus on a press behave as before. Not in `react-ecosphere` yet.
- **The text in a select is whole.** The lower part of g, y and p and the accent on É or Å were cut
  off in `EcoSelect`, in both sizes, and so were Hindi signs above and below the line. The same is
  put right in the name and eyebrow of `EcoMasthead` and the column labels of `EcoHeatmap`. No box
  and no text moves, and long text still ends in "…".

## 1.17.0 — 2026-12-22

### Added

- **`update:unusable`: a field says when it shows text it cannot use.** "31/02" or a date outside
  `min`/`max` in `EcoDatePicker`, "25:00" in `EcoTimePicker` and "4o" in `EcoNumberField` were marked
  invalid, but the page was never told and saved the old value, or none. The event carries `true`
  while such text is shown and `false` once it is corrected, the model changes to another value, or
  the field is disabled or removed. Listen with `@update:unusable` or bind `v-model:unusable`, one
  flag per field that only the field sets, and block saving on it. A number outside
  `min`/`max` is still the model's value, so it does not count. Nothing changes for an app that does
  not listen. Not in `react-ecosphere` yet.
- **`reset()` on `EcoDatePicker`, `EcoTimePicker` and `EcoNumberField`** (through a template ref)
  shows the model again and drops unusable text. Setting the value the model already holds, `null`
  to `null`, is no change a field can see: give the fields of a form that is reused for another
  record a `:key` per record, or call `reset()`. A field that becomes `disabled` does it by itself.
  Not in `react-ecosphere` yet.

### Changed

- **A parent that takes a value late sees the old one meanwhile.** With `:model-value`, a date, time
  or number that the parent stores only after a delay (a debounce, a router query, a question) used
  to stay in the field from the start. Now the field shows the old value until the new one arrives.
  A number field does this only once it is left; unusable text in it goes if the empty value is
  stored after that. `v-model` stores the value at once and is not affected.
- **`EcoTimePicker` takes a typed time when it loses the focus**, as `EcoDatePicker` does, even if the
  browser sent no `change` event.
- **`EcoNumberField` marks a lone "-" or "." as invalid once it is left.** It emptied the model
  without a word.
- **`EcoDatePicker` judges a typed date again when `min` or `max` changes.** A date that was outside
  and is allowed now is offered to the parent, as if typed at that moment, or on leaving
  the field if the person is still in it. A date the parent already holds is left alone. Not in
  `react-ecosphere` yet.

### Fixed

- **The key press that opens a dialog no longer answers it.** Enter in a date field whose parent asks
  a question opened the dialog and answered it with the same press, so nobody saw it: the dialog took
  the focus while the key was down, and the browser sent the rest of the press to its first button. A
  key held down did the same to `EcoDrawer`, `EcoComposeModal`, every menu and select, and the app
  shell's drawer. Enter and Space now count in a panel only once they are pressed anew after it
  opened. Enter in a field still submits its form, and text from an on-screen keyboard, a scanner or
  a text expander is not touched. Not in `react-ecosphere` yet.
- **`EcoNumberField` no longer turns "4,5" into 45.** Every comma was dropped, so "4,5" became 45 and
  "1.250,50" became 1.2505. A comma is now read only as a thousands sign in its place ("1,250",
  "1,234,567", "12,34,567", with or without decimals after a point). Any other comma makes the text
  unusable: it is marked, the model is `null`, and nothing is guessed. Decimals take a point.
  Not in `react-ecosphere` yet.
- **`EcoDatePicker` never keeps a date its parent did not take.** With `:model-value` and
  `@update:model-value`, a parent may refuse a date, or ask a question first. The field went on
  showing the typed date while the page still worked on the old one. Now it offers the date, gives
  the parent its tick, and shows the model again if the date was not taken; a date taken later shows
  when it is. The same goes for emptying the field and for Apply. A refused date is also offered
  once, not again as the field loses focus. `v-model` and uncontrolled use are unchanged.
- **`EcoTimePicker` and `EcoNumberField` follow the same rule.** A time that is typed, emptied or
  chosen from the list and not taken gives way to the parent's. In a number field a figure the
  parent does not take is left alone while typing, and gives way when the field is left; a refused
  step or `clamp` gives way at once. Choosing the current time, or applying the current date, now
  also replaces unusable text left in the field, and so does a change of `hour12`.
- **`EcoSelect` and `EcoSelectButton` without a label keep the keyboard focus when an error
  appears.** The first `error` or `hint` replaced the whole control, so focus fell to the page, from
  an open select's search box too. The element now stays and becomes the field. The markup is the
  same as before.

## 1.16.2 — 2026-12-22

### Fixed

- **`EcoDrawer` takes the keyboard focus when it opens.** Focus stayed on the page behind it. The
  drawer is `visibility: hidden` until it slides in, and a browser ignores `focus()` on anything
  hidden. Focus now moves in as soon as the drawer shows: to its first control, or to × when there
  is nothing else (WCAG 2.4.3). As before, Tab stays inside and closing returns to the opener.
- **Send is a full pill when there is nothing to schedule.** `EcoComposer` and `EcoComposeModal`
  with `:schedulable="false"` kept the square right side that joins the schedule chevron, and a
  disabled Send had no right border. The split shape now applies only to a button with something
  after it in `.split-btn`.
- **`EcoThread` has an edge on both sides.** It drew only the app shell's left divider, which
  stopped at the message box and was absent below 1024px. A thread now has the same 1px line on the
  left and the right, for its full height and at every width. A detail pane beside a list keeps its
  one divider.

## 1.16.1 — 2026-12-22

### Fixed

- **A date typed into `EcoDatePicker` is kept.** A click on the field opened the calendar and moved
  focus into it, so the date typed next went nowhere. The click now stays in the field and selects
  its date, so typing replaces it, and ArrowDown moves into the calendar. The calendar follows a
  complete typed date; before, it stayed on the old one, and Apply put that back. Enter now also
  closes the calendar, and a typed date is taken when the field loses focus even if the browser sent
  no `change` event.
- **`EcoAvatar` initials skip punctuation.** "Riverside School (North)" gave "R("; it now gives
  "RN".

## 1.16.0 — 2026-12-22

### Added

- **`EcoTour`: a guided tour that points at the page, one step at a time.** Give it a list of steps;
  each has a title, text and, optionally, a target to spotlight and a narration clip. The card sits
  beside the target and stays in the viewport, or in the centre when there is no target or it cannot
  be seen. A target is scrolled into view when its step shows, in its own scroll area too,
  followed when it moves, and scrolled back when content loading above it pushes it out of sight.
  `placement: "start" | "end"` follows the writing direction. `beforeStep` lets the host change page
  or open a panel before a step shows. The tour keeps the keyboard over such a panel, and steps
  below a dialog the app opens during a step. Narration plays only after the user has pressed a
  button in the tour, and a switch turns it off. Escape skips. The tour never rewinds `step`: set it
  back to 0 before playing a tour again. Not in `react-ecosphere` yet.
- **`.tour` is now a class of the global stylesheet** (with its `.tour__*` parts). An app with a
  `.tour` class of its own should rename it.

## 1.15.3 — 2026-12-22

### Changed

- **A table's expanded row uses the row's full width.** What an expanded row holds (a nested
  table, a card) now starts at the row's own left edge, with the ordinary 14px cell inset on both
  sides, instead of being indented past the expander (and selection) column. 1.15.2 balanced the
  sides by adding the indent on the right too; this takes it away on the left, so a nested table
  gets the room back.

## 1.15.2 — 2026-12-22

### Fixed

- **A table's expanded row insets its content equally on both sides.** The detail cell kept its
  left inset (the expander column, plus the selection column in a selectable table) but had only
  the ordinary cell padding on the right, so a nested table or card shown in it sat off-centre.
  The right inset now matches the left.

## 1.15.1 — 2026-12-21

### Fixed

- **Page tabs keep a gap before what follows them.** `EcoTabs size="page"` now carries a 24px gap
  under the tab row itself, so content placed after a tab bar used as a filter (a table the tabs
  narrow) no longer sits flush against the underline. With panels the gap is the same: the panel
  drops its own top padding after page tabs. A gap added by the app had no reliable hook: the
  component renders the tab row and its panels as siblings, so a scoped class on it never reached
  the row.

## 1.15.0 — 2026-12-21

### Added

- **`EcoAppShell` `#banner`: a notice for the whole session.** For what holds on every page (signed
  in as support, read-only access, a trial ending): it runs the full width of the page area, from
  the sidebar's edge to the window's, above the topbar. An `EcoNotice` in it sits flush, with no
  margin or rounded corners and the page's gutter inside it. Before, such a notice could only go in
  the work area, which starts a gutter to the right of the sidebar.

## 1.14.1 — 2026-12-21

### Fixed

- **A menu inside a CSS container opens at its trigger.** An open menu, select or picker is fixed
  in place, measured from the ancestor that fixed-position descendants are placed against. That
  ancestor was guessed from styles, and any `container-type` one counted. Current Chrome does not
  place fixed descendants against a container, so a menu in a card that is a container opened up
  and to the left of its trigger, by the card's place on the page, and did not follow it when the
  page scrolled. The box is now measured, so it is right in every browser, and for whatever makes
  an ancestor hold fixed descendants (a transform, layout containment, `content-visibility`).
- **A menu in an app shell stays clear of the sidebar.** A panel was kept inside the window, but
  the sidebar lies over the left of it: a right-aligned menu on a control near the left of the page
  opened half under the sidebar. Inside `EcoAppShell` the left limit is now the page area's edge.

## 1.14.0 — 2026-12-21

### Added

- **`EcoThemeSwitch`: light, dark or match-device on one line.** Three layouts: `icons` (a strip of
  three icons), `labels` (each icon with its name) and `inline` (the word "Theme" on the left, a
  small icon strip on the right, for a settings row or an account menu). `block` fills the
  container; `menu` makes the choices menu entries so an `EcoMenu`'s arrow keys reach them, and
  picking one leaves the menu open. Outside a menu it is a radio group: one tab stop, arrows select.
- **`useEcoTheme()`** reads the stored choice, sets `data-theme` on the root element, follows the
  device while the choice is `"auto"`, and remembers a new one (`storageKey`, `fallback`, and
  `cookieDomain` to share the choice across subdomains). It returns `theme`, `resolved`,
  `setTheme` and `toggleTheme`, shared by every caller with the same key, and is safe on the server.

## 1.13.1 — 2026-12-20

### Fixed

- **A timetable's legend inside a flush card keeps the grid's inset.** An `EcoTimetable` (without
  `card`) inside `EcoCard flush` put its legend on the card's left edge. The legend after the grid
  (`.ttwrap + .legend`) now has the grid's 16px inset inside a flush body, with the grid's own
  bottom padding as the gap above it. (#60)

## 1.13.0 — 2026-12-20

### Fixed

- **A dialog's header now separates from a scrolled body.** The body scrolled flush against the
  subtitle with no gap or divider, so a long form (a scrolled field, a section label) read as
  sliding under the title. The header (`dlg__h`) now has the surface background and a little space
  below it, and takes a 1px divider (`dlg__h.is-scrolled`) once the body is scrolled; the divider
  resets when the dialog reopens. Plain-HTML users add `is-scrolled` themselves. (#58)
- **`EcoNumberField` no longer silently clamps a typed figure outside `min`/`max`.** A typo of 55
  in a field out of 50 used to become 50 on blur, a different and valid-looking value. The figure
  now stays as typed, the input is `aria-invalid`, and the field shows a range error in the hint's
  place (“Enter a number from 0 to 50.”). Above a non-negative `max` it is flagged at once; below
  `min` once the field is left, so “1” on the way to “12” is not flagged mid-entry. (#58)
- **A table in a flush card has one frame and room under the head.** `EcoCard flush` only zeroed
  the body padding, so an `EcoTable` inside kept its own 1px border and 18px radius against the
  card's (a double frame), and the head's 0 bottom padding put the table straight under the title.
  The flush body now carries a class, `card__body--flush`, and content straight inside follows it:
  - the head keeps the body's 16px gap above flush content;
  - a table (`tablewrap`), data table (`dtable`) or task list (`taskrows`) drops its own border and
    radius, sits under a hairline, and rounds to the card's inner radius where it meets the frame;
  - a plain table's first and last columns line up with the head's 20px inset;
  - a footer under flush content sits under a hairline with the body's 16px gap above it;
  - a list of rows (`listrows`) keeps a small inset so a hover row stays inside the frame.
  `EcoTimetable card` renders the same class. (#60)

### Added

- `EcoNumberField` `clamp` (opt back in to pulling a figure to the nearest bound on blur) and
  `rangeError` (custom range message; an `error` prop still wins).
- `card__body--flush`: the class a flush card body carries (written by `EcoCard flush` and
  `EcoTimetable card`); content straight inside it shares the card's frame. (#60)

### Changed

- The dialog body's top padding is 6px (was 20px) and the header's bottom padding 14px (was 0):
  the resting gap between the subtitle and the first field is the same.
- `EcoCard flush` renders `class="card__body card__body--flush"` instead of `style="padding: 0"`
  on the body; a `bodyStyle` is passed through unchanged. Plain-HTML pages write the class. (#60)

## 1.12.3 — 2026-12-20

### Fixed

- **A squeezed table no longer breaks a short name word by word.** Since 1.9.0/1.9.1 a cell's
  name (`table__t`) and secondary line (`table__s`) wrap, which is right for one long name, but in a
  table that is wider than its frame anyway (it scrolls sideways regardless) the browser shrank the
  name column to its longest word: "Ananya / Sen / ananya- / sen" on four lines while the table
  still scrolled. Each now keeps a measure of its own: it is as wide as its text up to about 168px
  (`width:max-content`, `max-width:12em` on the 14px name and `14em` on the 12px line), so a short
  name stays on one line and only text past that measure wraps; a long unbroken value (an email, a
  slug) breaks where it must (`overflow-wrap:anywhere`). One long name still cannot force sideways
  scroll: "Bright Futures Montessori & Kindergarten Trust" wraps onto two lines. A name that is a
  link (`link table__t`) stays `inline-flex`.

### Changed

- `.table__t` is an `inline-block` (it was inline), so it can hold its measure; on a link it stays
  `inline-flex`.

## 1.12.2 — 2026-12-20

### Fixed

- **A card rendered as a component no longer throws.** Since 1.6.0 every `EcoCard` runs
  `useFillHeight`, which took its template ref for an element. With `tag="RouterLink"` (a card that
  is a link) the ref is the RouterLink instance, so mounting threw `Cannot read properties of
  undefined (reading 'removeProperty')`, once per card. `useFillHeight` now takes an element or a
  component and uses the component's root element, so `fill` works on such a card too; a ref with
  no element behind it is left alone.
- **A card, table or data table that does not fill keeps its own height.** `useFillHeight` took
  `height` and `min-height` off its element on every mount, fill or not, so an inline style on an
  `EcoCard` (`style="min-height: 240px"`) was wiped. It now only ever removes the height it set
  itself, and puts back the inline value it replaced when `fill` goes off.

## 1.12.1 — 2026-12-20

### Fixed

- **A card's actions stay together at the right.** `.card__head` spread its children with
  `space-between`, so a card with two actions (Refresh and Open app) put the first one in the
  middle of the head. The title block now takes the free space (`margin-right:auto`, and it may
  shrink and wrap), so any number of actions sit side by side at the right with the head's 12px gap.
  The same holds for `EcoStat`'s head. When the head wraps on a phone, the actions start the next
  line at the left.
- **A card's title is centred on its actions.** The head aligned its items to the top, so a
  one-line title sat above the middle of a 40px button. It now centres them (`align-items:center`).
- **A table under text in a card body keeps the body's gap.** An intro line followed by `EcoTable`
  or `EcoDataTable` touched the table's border. `.card__body > * + :is(.tablewrap,.dtable)` now has
  a 16px top margin, the same gap as head to body; a table that comes first is unchanged.
- **`EcoSegmented` never stretches.** In a flex column or a grid (a dialog's stack of fields) the
  control was stretched to the full width, leaving its options at the left of an empty track.
  `.seg` is now `width:fit-content` (still `max-width:100%`, scrolling when narrow).

## 1.12.0 — 2026-12-20

### Added

- **`EcoAppShell` takes `userPlacement`** (`"auto" | "sidebar" | "topbar"`, default `"auto"`). It
  decides where the `#user` slot goes. `auto` is today's behaviour: the sidebar foot beside the rail
  button when `topbarStyle` is `none`, the end of the topbar otherwise. `sidebar` always puts it in
  the foot (`.sidebar__me`, beside the `.railbtn`) and never in the topbar, so an app that keeps a
  topbar for a logo or actions still gets the one-row account foot. `topbar` always puts it in the
  topbar. The markup and classes are those of the existing sidebar case; the rail and the drawer
  behave as before.

## 1.11.0 — 2026-12-20

### Added

- **`EcoAccountMenu`**, the signed-in user's control for the `EcoAppShell` `#user` slot. One compact
  row, 44px tall, as the sidebar foot's trigger: `EcoAvatar` (small), the name over a muted detail
  (both one line, ellipsis) and a trailing `ri-expand-up-down-line`. It opens an `EcoMenu` of `items`
  (upward in the sidebar foot, downward elsewhere), headed by the name and detail or the `#head`
  slot, and emits `select(value)`. Props: `name`, `detail`, `src`, `initials` (the first letters of
  the first two words of `name` by default), `items`, `label` (`Account, <name>` by default). In the
  rail only the avatar shows. Hover and radius match `EcoNavItem`; tokens only.

### Fixed

- **The app shell's sidebar scrolls.** When the navigation was taller than the window the bottom was
  cut off and neither the account nor the rail button could be reached. Now only the nav scrolls
  (`overflow-y:auto`, `overscroll-behavior:contain`); the brand and the foot stay pinned
  (`flex-shrink:0`), and the spacer still pushes the foot down when there is room. The nav has 3px
  of padding (undone by a margin) so focus rings are not clipped. In the rail the nav's scroll box
  reaches past the rail, without a scrollbar or pointer events of its own, so the hover labels are
  not clipped either. The drawer below 1024px uses the same sidebar.

## 1.10.1 — 2026-12-20

### Fixed

- **A donut with one slice at 100% shows no divider lines.** `donutPath` drew a full ring as two half
  rings, whose straight radial edges at 12 and 6 o'clock took the slice's `--surface` stroke, so a
  donut with a single slice (one tenant, one status) showed two lines across the ring. A full ring
  is now one path of two whole circles (outer clockwise, inner counter-clockwise, so the hole stays
  empty) with no radial edge. Partial slices are unchanged.

## 1.10.0 — 2026-12-20

### Added

- **`EcoCard` pads its `#footer`.** The slot rendered raw after the body, edge to edge, so a button
  or link put there sat flush against the card's left, right and bottom edges. It now renders inside
  `div.card__foot` (only when the slot is used): the body's 20px side inset and 20px bottom inset,
  no top padding (the body's own bottom padding is the gap, so the two read as one section), and
  its children in a wrapping row with a 12px gap.
- **`flushFooter` prop.** Keeps the old edge-to-edge footer for a bar that brings its own padding,
  such as `EcoPagination form="bar"`. The wrapper takes `card__foot--flush` (no padding, block).

### Changed

- A card with a `#footer` gains the `card__foot` wrapper in its markup. A footer that is a bar with
  its own padding needs `flushFooter` to look as before.

## 1.9.1 — 2026-12-19

### Fixed

- **A table cell's name wraps.** 1.9.0 let only the secondary line (`table__s`) wrap in a
  `table--nowrap` table, so one long name (`table__t`), such as "Bright Futures Montessori &
  Kindergarten Trust" in a nine-column table, forced its column wide and pushed the table into
  sideways scroll at 1440px. `table__t` is now `white-space:normal` too. An auto-layout table only
  shrinks a column toward its longest word when the row would otherwise overflow, so a table that
  fits is unchanged. Figures (`col-num`), headers and other cells stay on one line.

## 1.9.0 — 2026-12-19

### Added

- **`EcoCard` takes a `subtitle`.** The `subtitle` prop (or the `#subtitle` slot, which overrides
  it) renders one muted line under the title, `p.card__sub`, inside the head's text block, after
  the title and before the `#head` slot. It works with or without an eyebrow, and a subtitle alone
  is enough to render the head. Caption type (`--text-caption`) in `--text-muted`, 4px under the
  title. Use it for a sentence about what the card is for, and keep the eyebrow to a short label.
  Without a subtitle the head's markup is unchanged.

### Fixed

- **An eyebrow over a card title has room.** Both had no margin, so the uppercase eyebrow sat on
  the title. A card title after an eyebrow now has a 6px gap above it
  (`.card__head .eyebrow + .card-title`).
- **A stat inside a card body is no longer padded twice.** `EcoStat` wraps its head in a `div`, and
  only a head that was a direct child of `card__body` lost its padding, so
  `<EcoCard><EcoStat /></EcoCard>` (or a stat in any wrapper in a card body) sat 20px in from the
  card's title. Any `card__head` inside a card body is now flush
  (`.card__body :not(.card) > .card__head`), except a nested `EcoCard`'s own head, which keeps
  its padding.
- **An empty state inside a card or a data table no longer outranks its container.** Its 26px
  headline was the largest text on the card, above the data table's 20px title and the card's
  14px one. Inside a `card__body` or a `dtable` the empty state is compact: 40px of padding above
  and 32px below, the 72px icon well the data table already used, and an 18px headline. A
  page-level empty state keeps its full size.
- **A table cell's secondary line wraps.** Every cell of a `table--nowrap` table (`EcoDataTable`'s
  default) is `nowrap`, so a long `table__s` line, such as a delivery status under a badge,
  widened its column and pushed the table into sideways scroll. `table__s` is now
  `white-space:normal` and wraps inside its column; the name (`table__t`), figures and headers
  stay on one line.
- **A list of rows in a narrow container takes the narrow layouts.** `EcoListRow` answered to the
  window only, so rows in a narrow card on a wide screen kept the one-line inbox layout and cut
  every preview to a few words. `EcoListRows` (`.listrows`) is now an inline-size container named
  `listrows`, and the rows take the narrow-window forms at its width as well: the preview and its
  dash drop out at 720px and below (as in a window of 1180px or less), and at 520px and below the
  rows stack, the title over a subtitle that wraps (as in a window under 768px). The window rules
  are unchanged, and the app shell's split list (`.split .listrows`) still answers to the window
  only. A list of rows now takes its width from its container, so give it one if it sits in a
  shrink-to-fit box (a flex row item with no width, an inline-block). In the stacked form (in a
  narrow container or window), a row with neither a star nor an avatar no longer keeps the gaps of
  their two empty columns, which indented it 22px.
- **`EcoAreaChart`'s curve no longer overshoots.** The Catmull–Rom smoothing dipped below the
  baseline (the series `[0, 0, 0, 0, 5]` drew under the zero line between the last two zeros) and
  could rise above a peak. The curve (`smoothPath`) is now monotone cubic interpolation
  (Fritsch–Carlson, as d3's `curveMonotoneX`): each piece stays between its two points, flat where
  the line turns. The points and the area's baseline are unchanged; the curve between them is a
  little different.

## 1.8.0 — 2026-12-19

### Added

- **`EcoBarList` items take `to`.** `BarListItem.to` (`NavTarget`: a path string or a route
  location object) routes the item's name through vue-router's RouterLink when the app has it
  installed, as `to` does on `EcoButton`, `EcoLink` and `EcoNavItem`: an anchor (`a.barlist__n`)
  with the resolved href that navigates client-side, with `aria-current="page"` on the current
  page. With the router it takes precedence over `href`; without it, a string `to` is a plain link
  and an object leaves the name as text. `href` is unchanged, and an item with neither is not a
  link.

### Fixed

- **A long `EcoTaskRow` title wraps instead of running under the row's actions.** The title
  (`taskrow__t`) kept its one-line width, so in a narrow column it ran on under the primary and
  icon buttons. It now shrinks with its column (`flex:0 1 auto`, `min-width:0`) and wraps, breaking
  a long unbroken name where it must (`overflow-wrap:anywhere`); the actions keep their place.

## 1.7.0 — 2026-12-19

### Added

- **`EcoHeatmap`**: one amount across two categories, such as requests by weekday and hour. Props
  `rows` and `columns` (the header labels), `values` (`rows.length` × `columns.length` numbers),
  `ariaLabel` (the grid's accessible name, default `"Heatmap"`, as on the other charts) and `format`
  (the figure in the tooltip and in each cell's name). It is a CSS grid of cells with the row and
  column headers shown, shaded on the chart ramp in five steps: zero takes the empty step (`--p0`),
  and the distinct values above zero (each counted once, however many cells hold it) are split by
  quartile into steps 1–4 (`--p2`…`--p5`), so neither a few busy cells nor a run of equal low counts
  washes out the rest. The largest value always takes step 4.
  The grid is `role="grid"` and one tab stop: the arrow keys move between cells, Home and End to the
  ends of a row, Ctrl+Home and Ctrl+End to the first and last cell. Each cell is a `gridcell`
  named "<row> <column>: <value>", and the cell under the pointer or focus opens a chart tooltip.
  A row of values shorter or longer than `columns` (or a missing row) warns in the console
  (`[vue-ecosphere] EcoHeatmap: …`) and never throws: its missing cells render blank, outlined
  rather than shaded, so missing data never reads as zero. Below 18px a cell the grid scrolls
  sideways inside its own box, not the page.
- Stylesheet: the `heatmap` classes (`heatmap__scroll`, `heatmap__grid`, `heatmap__row`,
  `heatmap__corner`, `heatmap__col`, `heatmap__head`, and `heatmap__cell` with `--0`…`--4` and
  `--blank`). The chart ramp tokens' notes in
  `tokens.json` name the heatmap steps they colour.

## 1.6.0 — 2026-12-18

### Added

- Tokens `text-danger` and `text-accent-hover`, beside the existing `text-accent`: the ink for
  danger- and accent-coloured text. They match `danger` and `accent` in the light theme and are
  lighter in the dark one, where `danger` and `accent` are fills.
- `EcoTable` prop `scrollLabel` (default `"Table"`): the name of the table's scroll area when it has
  no `caption`.
- **Tables that fill the page.** `EcoDataTable`, `EcoTable` and `EcoCard` take `fill`, for a screen
  that only shows that table or card. `EcoDataTable` takes the page down to the bottom of the window
  (never under 320px): its rows scroll inside the frame, the footer stays in view, and an empty
  state sits in the middle. `EcoTable` and `EcoCard` grow to the bottom when the page is short and
  grow past it with longer content. The composable behind them, `useFillHeight`, is exported.

### Fixed

- **Menus are no longer cut off by the table or dialog that holds them.** An open select, menu,
  date or time picker floated inside its trigger's box, so a table's scroll area or a dialog's body
  clipped it, and keeping the highlighted option in view scrolled the table under the menu. The
  open panel is now fixed in place over the page at its trigger: under it, or over it when there is
  more room above, with its list shortened when it fits neither way. It follows its trigger when
  anything scrolls. Its markup does not move, so focus, outside clicks and a dialog's focus trap work
  as before. Keeping the highlight in view scrolls only the list.
- Escape in an open select or menu inside a dialog closes the select, not the dialog.
- A select's menu grows to fit its options, up to 360px (never narrower than the field), so a
  long label or hint is no longer cut short in a narrow field.
- **Contrast of muted text (WCAG 1.4.3).** `--text-muted` is `#676a6d` (was `#727578`), so meta
  text holds 4.5:1 on the canvas, on sunken surfaces and on the tints, not only on `surface`.
- **Contrast in the dark theme.** Accent and danger text use `--text-accent` and `--text-danger`:
  8.1:1 and 6.3:1 on the dark surface, where they were 3.8:1 and 4.4:1. The dark `--danger` fill
  is `#c44a6d`, and the dark `--accent-hover` and `--accent-press` are darker than `--accent`, so
  white text on a primary or danger button keeps 4.5:1 at rest, on hover and when pressed. None of
  this changes the light theme.
- Live content no longer wears the disabled ink: the timetable's free slot and empty pick,
  out-of-month days in the date picker and the pagination gap use `--text-muted`. Grey count
  badges (`badge--neutral`, and the count on an inactive tab) take a `--text-muted` fill with
  `--surface` ink, which holds 4.5:1 in both themes.
- **A list row and a row item are one real button (WCAG 4.1.2).** The row was a `role="button"`
  wrapped around its own star, save and overflow buttons, which hides those from a screen reader
  and nests one control in another. Now the title (`listrow__t`, `rowitem__n`) is a `<button>`
  whose hit area covers the row: it takes Tab, Enter and Space, a click anywhere on the row still
  emits `open`, and the focus ring is drawn on the whole row. It is described by the rest of the
  row (unread state, subtitle, status, time; or score, hint, status) and carries `aria-current`
  when `selected`.
- **Tree view: the row is the tree item.** `role="treeitem"` and its level, position, expanded and
  selected state sit on `tree__item` instead of the `<li>`, and a branch's group is its sibling.
  The item is named by what its row shows (label, badges, meta), so its name holds its visible
  text (WCAG 2.5.3). Before, the item also held its whole branch but was named by its label alone.
- **Names that contain what is shown (WCAG 2.5.3).** A searchable `EcoSelect` with nothing chosen
  is named by its label and its placeholder, as it already was by its label and its value, and an
  `EcoSelectButton` given only `ariaLabel` is named by that and the chosen option. A voice command
  that reads out the visible text finds the control.
- `EcoDatePicker` and `EcoTimePicker` inputs are `role="combobox"`, which their `aria-expanded`
  and `aria-haspopup` need to be announced.
- **Scroll areas can be scrolled from the keyboard (WCAG 2.1.1).** While an `EcoTable` or the
  messages of an `EcoThread` overflow, the scroll area is a named tab stop, so the arrow keys move
  it. It is not a tab stop when everything fits.
- **Target size (WCAG 2.5.8).** The number field's steppers are 26 by 32px (were 26 by 17) and a
  filter chip's clear button is 24 by 24 (was 20 by 20). A checkbox keeps its 16px box and gets an
  invisible 24 by 24 hit area, which matters where it has no label, as in a table's select column.
- **Pagination works on a phone and a tablet.** Below 1024px every page button activated the last
  one in its pager ("Next page"), and a band across the middle of a small button's nearest
  positioned ancestor activated that button. The invisible 44px touch hit area of `pg` and
  `btn--sm` was placed against an ancestor instead of the control. Every release since 1.0 has
  this.
- **Touch hit areas.** Below 1024px the number field's steppers, the split button's caret, a
  table's sort button and the `search__x` and `rangebtn` buttons get the invisible 44px-high hit
  area that icon buttons, page buttons and small buttons have. Nothing changes to the eye.
- **No sideways page scroll on a phone (WCAG 1.4.10), down to 320px.**
  - A closed menu takes no space. It used to stay in the layout, hidden but 264px wide beside its
    trigger, and widen a narrow page. This covers `EcoMenu` and every forms and filter popover.
  - An open menu, picker or notifications panel that would leave the viewport is nudged back inside
    it, and again when the window is resized.
  - A segmented control wider than its container scrolls inside itself, one-time code boxes
    shrink to fit, page numbers wrap, a card head wraps its actions under the title, and a filter
    chip truncates its value instead of pushing the row wider.
  - Horizontal progress steps show markers and short connectors, with the current step's name on
    its own line below them.

### Changed

- **Number field steppers sit side by side**, decrease then increase, with minus and plus icons in
  place of the stacked chevrons. A stacked pair cannot give each half a 24px target inside a 40px
  field. The field reserves 108px on the right with a unit and 66px without (was 86 and 42).
- **Markup, for anyone who styles or tests against it.** `listrow` and `rowitem` no longer have
  `role="button"` or `tabindex`; `listrow__t` and `rowitem__n` are `<button>` elements. In a
  selectable tree, `role="treeitem"` and its ARIA state moved from `tree__node` to `tree__item`.
  The stylesheet keeps the old selectors, so hand-written markup in the old shape still renders.
- A menu's open and close fade needs `transition-behavior: allow-discrete`; in a browser without
  it the menu opens and closes at once.
- Docs: demos and foundations pages fit a 320px screen.
- Docs: each install command links to its npm package, and the AI agents page shows the MCP server's
  M8ven Verified badge.
- CI: the agent-reports labeller runs on `pull_request` instead of `pull_request_target`, which GitHub
  blocks on public repositories by default, so it no longer fails at startup. Pull requests from forks
  are skipped, since their token can't add labels.

## 1.5.1 — 2026-12-18

### Fixed

- **An account menu fits the no-topbar shell.** With `topbarStyle="none"`, the `#user` slot sits in
  the sidebar foot, which used to clip anything wider than its box, so a menu there was cut off.
  It no longer clips, and a menu in the sidebar foot opens upward instead of off the bottom of the
  screen. Text you put beside the avatar is yours to hide in the rail, for example under
  `body[data-rail]`.

## 1.5.0 — 2026-12-04

### Changed

- **The floating glass topbar is the default.** `EcoAppShell`'s `topbarStyle` now defaults to
  `inset`: the topbar sticks to the top, stays transparent at rest and lifts into frosted glass once
  the page scrolls. It keeps the 64px height, so offsets written against `--topbar-h` still line up.
  Pass `topbar-style="static"` for the previous in-flow bar.
- Docs: `inset` is the recommended topbar. Turn on `topbarAutoHide` only for the pages that need the
  room, such as long reading or long forms, for example from the route's meta.

## 1.4.0 — 2026-12-04

### Added

- **Floating glass topbar.** `EcoAppShell` takes `topbarStyle`: `static` (the default, unchanged),
  `inset` or `island`. Inset and island stick to the top, transparent at rest, and lift into frosted
  glass once the page scrolls: a bar inset from the edges, or a centred capsule. A lit hairline
  replaces the shadow, and the bar's own box never changes size, so nothing below it moves.
- `topbarAutoHide`: a floating topbar slides away while you scroll down and comes back on any scroll
  up. It stays while focus is inside it, and `prefers-reduced-motion` turns off the transitions.
- `scroller`: the element (or selector) the floating topbar follows when the page scrolls inside a
  container instead of the document.
- **App shell without a topbar.** `topbarStyle="none"` drops the topbar on desktop and puts the new
  `#user` slot in the sidebar foot, beside the collapse button (stacked above it in the rail).
  Below 1024px a slim bar keeps the burger.
- `#user` slot: the signed-in user (avatar, account menu). It renders after `#topbar-end`, or in
  the sidebar with `topbarStyle="none"`.

### Fixed

- Free-form screens no longer sit against the topbar. A work area whose content has no
  `.work__top`, `.split`, `.listpane`, `.page` or `.mast` of its own now gets the page's top, right
  and bottom spacing itself. Before, a screen dropped straight into the shell started flush under
  the topbar with no right gutter.

## 1.3.0 — 2026-12-04

### Added

- **Dark theme.** Every colour and elevation token has a dark value (`dark` in `tokens.json`). Set
  `data-theme="dark"` on the root element for dark, or `data-theme="auto"` to follow the reader's
  system setting; no attribute (or `default`) stays light. Native controls follow through
  `color-scheme`. Nothing changes for apps that don't set the attribute.
- Tokens `--border-hover` (input hover border), `--scrollbar` (scrollbar thumb), `--veil-surface`
  (behind the sticky masthead) and `--scrim-blur` (the frosted glass behind overlays). They replace
  colours that were written into component rules, so both themes can set them.

### Changed

- Overlays: the scrims behind `EcoDialog`, `EcoDrawer`, `EcoComposeModal` and `useConfirm` blur the
  page behind them (`backdrop-filter`, `--scrim-blur`; off under `prefers-reduced-transparency`).
  `EcoDrawer`'s scrim now covers the whole page, the app shell's sidebar included. Before, it sat
  under the sidebar, which stayed bright and clickable.

### Fixed

- Avatars used as buttons or links (`<button class="avatar">`, an account-menu trigger) no longer
  show the browser's two-tone button border; every avatar has a faint `--border` hairline instead.
- `EcoPhoneField`, `EcoOtpField` and the search field read as disabled like a plain input: grey
  ground, muted text, no hover border. Before, the phone field's box stayed white when disabled.
- `EcoDialog` without a body (a title, a subtitle and the footer, as in a confirmation) leaves the
  same space under the subtitle as a body would. Before, the text sat almost on the footer's edge.

## 1.2.2 — 2026-12-03

### Added

- `EcoDialog`: `alert` (default `false`) renders `role="alertdialog"`, for a dialog that interrupts to
  ask for a decision.

### Fixed

- `EcoTabs` (and the notification tabs): a row of tabs wider than its container now scrolls
  sideways inside it. Before, it ran past the card or screen edge, and on a phone the whole page
  became wider than the screen. The baseline is now an inset shadow instead of a border, so the
  active tab's 2px underline still shows in full inside the scrolling row. Tab labels no longer wrap.
  The focus ring sits inside the tab, so the row does not clip it (header tabs clipped it before).
- `EcoDialog`: the subtitle now describes the dialog (`aria-describedby`), so screen readers read it
  with the title when the dialog opens. Before, focus went straight to a button and what a destructive
  dialog would lose was read only if someone went looking for it.
- `useConfirm()` / `EcoConfirmHost`: a confirmation is an `alertdialog` described by its `text`, so
  "Delete this report?" is announced together with "This cannot be undone." Before, it was a plain
  dialog and the consequence went unread.
- `EcoCheckbox` and `EcoSwitch`: a label passed in the default slot without a hint is wrapped in a
  `<span>`, as it already was with a hint. The body is a flex column (label over hint), so before,
  every inline child became a line of its own: "I agree to the" / "Terms" / "and" / "Privacy Policy".

## 1.2.1 — 2026-12-03

Bug fixes, each mirrored in react-ecosphere 1.2.1.

### Fixed

- Charts: the width observer re-attaches when the figure first renders after an empty state, so a chart
  that starts empty sizes itself once data arrives.
- Area, bar, diverging, line and step-line charts: one tab stop per chart (roving tabindex). Arrow keys,
  Home and End move between periods; Escape closes the tooltip.
- `EcoLineChart`: a line's `<title>` names the period of its own last point, and the hover dot no
  longer doubles the end dot when the active period is that point.
- Chart legends are keyed by position, so two series with the same name no longer collide.
- `EcoRowGroup`: rows without `saved` pass `false`, not `undefined`, to the star toggle.
- `EcoTreeView`: keyboard handling ignores keys from controls inside a row's `#more` content, and the
  `#more` slot now reaches nested nodes.
- `EcoTable`: the select-all box sets its `indeterminate` property instead of a non-standard attribute
  (which SSR wrote into the markup).
- `EcoFindings`: `aria-labelledby` from the caller is no longer overridden by the default "Findings"
  label.
- `EcoLeaderRow`: `click` is no longer a declared emit, so the caller's listener falls through to the
  row as a native listener.
- `EcoListRow`: with a `#title` slot, the star and actions buttons are named after the row's title.
- `EcoTimeline`: attributes land on the trail `ol` (after its `aria-label`, so a passed label wins) or
  on a wrapper `div` around the groups; before, the group variant dropped them.
- `EcoNotifications`: with `v-model:open`, opening moves focus into the panel (it read the stale model);
  closing returns focus to a `#trigger` slot's element too; the unread dot is `role="img"`, so its
  "Unread" name is read.
- `EcoMenu`: a `#trigger` slot's menu is labelled by its trigger.
- `EcoSelectButton` and `EcoSelect`: a `#label` slot counts as a label (field wrapper, labelling of the
  list); without any label the menu is named by its trigger.
- `EcoFilterChips`: a range filter accepts numbers and `null`; "Clear filters" emits `change` for each
  filter it clears.
- `EcoTabs`: only the current tab carries `aria-controls`, since only its panel is rendered.
- `EcoPagination`: the page-size select marks the selected option, so server-rendered markup shows the
  right size.
- `EcoAppShell`: a drawer that starts open behaves as open (focus trap, scroll lock) from mount.
- `EcoDatePicker`: opening through `v-model:open` prepares the month and focuses the day, like the
  trigger does; closing clears the focused day.
- `EcoSearchField`: the filter button's tooltip is its label.
- `EcoTimePicker`: sections are labelled groups, options report `aria-selected="false"` when not
  chosen, and the list has a single tab stop.
- `EcoTextField`: `type="number"` keeps the model a string, as typed (v-model cast it to a number),
  and input during IME composition waits for `compositionend`.

## 1.2.0 — 2026-12-03

Fixes and additions found while moving the Logiforma apps onto Ecosphere.

### Added

- `EcoButton` and `EcoLink`: `to`, a vue-router destination. With vue-router installed it renders an
  anchor through RouterLink (resolved `href`, client-side navigation, server-rendered href); a string
  falls back to a plain link when the router is absent. A disabled or loading button still renders a
  `<button>`. The link to the current route carries `aria-current="page"`, and a tertiary button for it
  shows it (`--surface-sunken`), so a row of tertiary buttons works as a topbar.
- `EcoTabs`: a tab item takes `to`. With vue-router installed the tab renders through RouterLink
  (resolved `href`, client-side navigation, modifier-clicks left to the browser, server-rendered href)
  and is current while its route is active, including a nested view below it; an empty-path "overview"
  tab is not current while a sibling's route is. A string `to` falls back to a plain link.
- `EcoProgressSteps` (horizontal): a step takes `to`, rendered through RouterLink when the app has
  vue-router (a string falls back to a plain link). `reachable` marks an upcoming step the form lets
  people skip ahead to: with `href` or `to` it links too, keeping its number. Complete steps link as
  before; the current step never does.
- `EcoDialog`: `closable` (default `true`). Set it to `false` for a dialog that must be answered, such
  as a consent gate: the × is not rendered, and Escape and the scrim do nothing, so only the footer's
  own buttons close it.
- `EcoAppShell`: `contentTag` (`"main"` by default, see Fixed). An app whose slot already renders its
  own `<main>` sets `content-tag="div"` to keep a single main landmark.
- `EcoToast`: `live` (default `true`, so a standalone toast is still a status); `EcoToaster` sets it to
  `false` (see Fixed).

### Fixed

- `EcoAppShell`: the work area is now a `<main>` landmark (it was a `<div>`), so screen-reader users
  can jump straight to the content.
- `EcoToaster`: toasts from `useToast()` are now read out reliably. The always-present `.toasts` list
  is the `aria-live="polite"` region. Before, each toast was a `role="status"` region inserted together
  with its text, which screen readers often skip.
- Dialogs (and `useConfirm`) now stack above an open `EcoDrawer`. Both sat at z-index 75 with the
  dialog scrim at 70, so a confirm opened from a drawer left the drawer bright and clickable behind the
  modal. `.dlgscrim` is now 80 and `.dlg` 85, still under toasts (95).
- `.page` (a free-form screen inside `EcoAppShell`) now carries the right `--page-x` gutter, like
  `.work__top` and `.listpane`, so a page's content no longer runs to the right edge of the window.
  The AppShell docs now say which containers bring the gutter.
- `EcoMeter` is a `role="meter"` with `aria-valuenow` (rounded), `aria-valuemin="0"`,
  `aria-valuemax="100"` and `aria-valuetext` on the bar or ring itself. A ring is named by its
  `label`; an `aria-label` or `aria-labelledby` passed by the app names a bar (or an unlabelled ring).
  Before, assistive tech got a bare `span`/`div` with no value.
- `EcoNumberField`:
  - a typed figure outside `min`/`max` is pulled back to the nearest bound when the field loses
    focus. Before, a typed `400` in a field with `:max="40"` reached the model unchanged.
  - text that stops being a number no longer keeps the last good figure: `12a` now emits `null` and
    sets `aria-invalid="true"` (a lone `-` or `.` while typing empties the model without flagging it).
  - a fractional `step` (0.5, 0.1) sets `inputmode="decimal"`, so phone keypads offer the decimal
    point, and an `inputmode` passed by the app now wins instead of being overwritten.
- `EcoTextField`, `EcoEmailField`, `EcoNumberField`, `EcoTextarea` and `EcoSwitch` keep an
  `aria-describedby` passed by the app: it is merged after the field's own hint or error id instead of
  being replaced (or dropped when the field had neither).
- `EcoSearchField` passes extra attributes (`id`, `role`, `aria-*`, listeners) to its `<input>`
  instead of the wrapper; `class` and `style` stay on the wrapper, so the field can be the input of a
  combobox. A `keydown` handler passed by the app runs first, and calling `preventDefault()` in it
  stops the field's own Enter (`search`) and Escape (clear).
- `EcoPhoneField` without `codes` shows the dial code as plain text (`phonefield__cc--fixed`) instead
  of a focusable menu button that opened nothing, and the number input is described by it.
- `EcoTimeline` (trail): a stage status shows its badge dot by default, as its `EcoDataBadge` type
  documents and every other data component does. `dot: false` still hides it.

## 1.1.0 — 2026-12-03

Everything the Logiforma apps needed to leave Ant Design Vue and hand-rolled widgets behind. Additive
only: nothing in 1.0 changes behaviour, except where noted under Changed.

### New

- `EcoSpinner`: a `role="status"` ring in three sizes with an optional caption. With a default slot it
  dims and locks the wrapped content while `spinning`, a block loading state for a region.
- `useConfirm()` + `<EcoConfirmHost />`: promise-based confirmations rendered as an `EcoDialog`.
  `await confirm({ title, text, confirmLabel, danger })` resolves `true` or `false`; an async
  `onConfirm` shows loading on the commit button, and a throw keeps the dialog open for a retry.
- `EcoSwitch`: an on/off switch on a native checkbox (`role="switch"`), with a hint, `loading` (busy,
  not toggleable) and a small size.
- `EcoTooltip`: a `role="tooltip"` bubble for one trigger, wired with `aria-describedby`. It opens on
  hover after 400ms and at once on keyboard focus, closes on Escape, and has four placements and a
  `content` slot.
- `EcoDivider`: a plain rule, or a labelled one aligned at the start or centre.

### Added to existing components

- `EcoButton` and `EcoIconButton`: `loading`. A spinner takes the icon's place, the button is
  `aria-busy`, clicks and submits are ignored, and it keeps its colour and focus.
- `EcoDialog`: `confirmLoading`. `EcoComposeModal`: `sendLoading`. The commit button shows its spinner
  and the window cannot be dismissed while it runs.
- `EcoSelect`: `searchable` (a search box in the open list, with combobox keyboard support and ARIA),
  `filter` (on by default, `false` for server-side search, or a function), the `search` event,
  `clearable` (a × in the trigger, or Delete/Backspace, sets `null` and emits `clear`), `loading` /
  `loadingText`, and `emptyText`.
- `EcoTable` and `EcoDataTable`: expandable rows. `expandable`, `v-model:expanded`, an
  `#expanded="{ row, index }"` detail row and `expand` / `collapse` events, working with selection,
  pinned columns, sorting, compact rows and the loading, error and empty states.
- `EcoNotice`: `tone` (`info`, `success`, `danger`; `warning` stays the default look) and a
  `dismissible` × that emits `dismiss`.
- `EcoDrawer`: `width` (px or any CSS length); the drawer still spans the screen on small viewports.
- `EcoTextField`: `reveal`, a show/hide button for password fields.
- New types: `EcoConfirmOptions`, `EcoConfirm`, `EcoTooltipPlacement`, `EcoNoticeTone`,
  `EcoSelectFilter`, `EcoRowExpandable`, `EcoRowToggleLabel`.

### Changed

- `EcoSelect`: `role="listbox"` and the list's id moved from `.menu` to its `.menu__list` child, so
  the search box and status row are not children of the listbox. Classes are unchanged.

### Docs and tests

- New pages: Spinner, Confirm, Switch, Tooltip, Divider, and **Build with AI agents**, which
  introduces the [Ecosphere skill](https://github.com/bacon-delight/ecosphere-skill) for Claude Code,
  Codex and ChatGPT. The landing page and README promote it too.
- Loading, search, expansion, tone and width demos on the existing pages.
- Every component is now rendered with `renderToString` in Node in the test suite, so server
  rendering and prerendering (vite-ssg) stay safe.
- The component count is 97 (1.0's notes said 93; it was 92).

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
