# Dialog (Feedback)

The centred modal: title, optional subtitle, a body that scrolls, and a footer whose last button is the commit. Add `is-open` to show it, and always render `dlgscrim` behind it.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `avatar`, `avatar--sm`, `btn`, `btn--danger`, `btn--primary`, `btn--sm`, `btn--tertiary`, `dlg`, `dlg__body`, `dlg__f`, `dlg__f--end`, `dlg__find`, `dlg__h`, `dlg__n`, `dlg__new`, `dlg__new-h`, `dlg__new-i`, `dlg__new-t`, `dlg__opt`, `dlg__opt-b`, `dlg__opt-h`, `dlg__opt-n`, `dlg__s`, `dlg__t`, `dlg__x`, `dlgscrim`, `iconbtn`, `iconbtn--sm`, `input`, `is-open`, `req`

The commit button is last in the footer and is the only filled button in the dialog. When the commit destroys something it becomes `btn--danger` and the subtitle says what is lost — a destructive dialog that only says "Are you sure?" has not told the user anything.

`dlg__n` (the required-note) carries the `margin-right:auto` that pushes the footer buttons right. A footer without it — every confirmation dialog — needs `dlg__f--end` instead.

Avatar initials are word initials, not the first two letters: Primary cluster is **PC**, Analytics warehouse **AW**. That matches every other list in the system.

`dlg` is `position:fixed` and centres itself on the viewport, so it can only be laid out once per document. To show two side by side (as this card does), give each its own relatively-positioned wrapper and switch the dialog and its scrim to `position:absolute` inside it. In a real screen, leave it fixed.

## Examples
### Picker

```html
<div class="dlgscrim"></div>
<div class="dlg is-open" role="dialog" aria-modal="true" aria-labelledby="dlgAdd">
  <div class="dlg__h">
    <h2 class="dlg__t" id="dlgAdd">Add a destination</h2>
    <p class="dlg__s">Pick one of the destinations already configured, or register a new one.</p>
    <button class="iconbtn iconbtn--sm dlg__x" type="button" aria-label="Close"><i class="ri-close-line" aria-hidden="true"></i></button>
  </div>
  <div class="dlg__body">
    <div class="dlg__find">
      <i class="ri-search-line" aria-hidden="true"></i>
      <input class="input" type="text" autocomplete="off" placeholder="Filter destinations…" aria-label="Filter destinations">
    </div>
    <button class="dlg__opt" type="button">
      <span class="avatar avatar--sm" aria-hidden="true">PC</span>
      <span class="dlg__opt-b"><span class="dlg__opt-n">Primary cluster</span><span class="dlg__opt-h">eu-west-1 · 4 nodes</span></span>
    </button>
    <button class="dlg__opt" type="button">
      <span class="avatar avatar--sm" aria-hidden="true">AW</span>
      <span class="dlg__opt-b"><span class="dlg__opt-n">Analytics warehouse</span><span class="dlg__opt-h">Read replica · nightly</span></span>
    </button>
    <button class="dlg__new" type="button">
      <span class="dlg__new-i" aria-hidden="true"><i class="ri-add-line"></i></span>
      <span><span class="dlg__new-t">Register a new destination</span>
      <span class="dlg__new-h">You will need its host and credentials</span></span></button>
  </div>
  <div class="dlg__f">
    <p class="dlg__n"><i class="req" aria-hidden="true">*</i> Required</p>
    <button class="btn btn--tertiary btn--sm" type="button">Cancel</button>
    <button class="btn btn--primary btn--sm" type="button">Add destination</button>
  </div>
</div>
```

### Destructive

No body and no picker — a confirmation only has to say what is lost and name the action. The subtitle does the work; the button says "Delete destination", never "OK".

```html
<div class="dlgscrim"></div>
<div class="dlg is-open" role="dialog" aria-modal="true" aria-labelledby="dlgDel">
  <div class="dlg__h">
    <h2 class="dlg__t" id="dlgDel">Delete “Cold storage”?</h2>
    <p class="dlg__s">Everything routed here stops on save. Ninety days of retained objects are deleted with it, and this cannot be undone.</p>
    <button class="iconbtn iconbtn--sm dlg__x" type="button" aria-label="Close"><i class="ri-close-line" aria-hidden="true"></i></button>
  </div>
  <div class="dlg__f dlg__f--end">
    <button class="btn btn--tertiary btn--sm" type="button">Cancel</button>
    <button class="btn btn--danger btn--sm" type="button">Delete destination</button>
  </div>
</div>
```
