# Tabs (Navigation)

Underlined tabs in two sizes: `tabs--page` for the tabs that switch the whole view, plain `tabs` for tabs inside a panel. Mark the current one `is-active`.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `badge`, `badge--notification`, `is-active`, `tab`, `tab__n`, `tabs`, `tabs--page`

Page tabs carry equal horizontal padding on every tab, including the first and last, so the row reads as one evenly-spaced set. (Earlier versions flush-aligned the first tab to the page edge; that made its hit area smaller than its neighbours' and the row looked lopsided.)

**Counts come in two kinds and the choice is not decorative.** `tab__n` is a plain figure for a neutral total — how many things are in there. `badge--notification` is the filled pill, for a count that wants attention. Put the filled pill on **one** tab in a row at most: if every tab demands attention, none of them does. Both sit on `--font-num` with tabular figures, so a changing count never shifts the tab beside it.

On a tab the filled pill takes the **accent**, not the danger red it defaults to standalone — a tab row is navigation, and a red pill beside the blue underline reads as something having gone wrong. An inactive tab's count drops to muted ink so only the current tab's count carries weight. A count that really is an alarm takes `badge--danger` alongside: `<span class="badge badge--notification badge--danger">3</span>`.

## Examples
### Page tabs

```html
<div class="tabs tabs--page" role="tablist" aria-label="Views">
  <button class="tab is-active" role="tab" type="button" aria-selected="true">Open<span class="badge badge--notification">12</span></button>
  <button class="tab" role="tab" type="button" aria-selected="false">Scheduled<span class="tab__n">4</span></button>
  <button class="tab" role="tab" type="button" aria-selected="false">Closed<span class="tab__n">248</span></button>
  <button class="tab" role="tab" type="button" aria-selected="false">Archived</button>
</div>
```

### Section tabs

```html
<div class="tabs" role="tablist" aria-label="Sections">
  <button class="tab is-active" role="tab" type="button" aria-selected="true">Activity<span class="badge badge--notification">3</span></button>
  <button class="tab" role="tab" type="button" aria-selected="false">Details</button>
  <button class="tab" role="tab" type="button" aria-selected="false">History<span class="tab__n">26</span></button>
</div>
```
