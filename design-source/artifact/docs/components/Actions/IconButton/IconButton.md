# IconButton (Actions)

Icon-only buttons: default, small, outlined, with unread dot, star toggle, and the sidebar rail toggle.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `iconbtn`, `iconbtn--out`, `iconbtn--sm`, `iconbtn--star`, `iconbtn__dot`, `is-on`, `railbtn`

## Examples
### Default with dot

```html
<button class="iconbtn" id="notifBtn" type="button" data-tip="Notifications" aria-label="Notifications" aria-haspopup="menu" aria-expanded="false" aria-controls="notifMenu">
        <i class="ri-notification-3-line" aria-hidden="true"></i>
        <span class="iconbtn__dot" aria-hidden="true"></span>
      </button>
```

### Small

```html
<button class="iconbtn iconbtn--sm" id="filBtn" type="button" data-tip="Filter" aria-label="Filter requests" aria-haspopup="menu" aria-expanded="false">
                <i class="ri-filter-3-line" aria-hidden="true"></i>
              </button>
```

### Outlined

```html
<button class="iconbtn iconbtn--out" type="button" data-tip="Save record" aria-label="Save record"><i class="ri-bookmark-line" aria-hidden="true"></i></button>
```

### Star on / off

```html
<button class="iconbtn iconbtn--sm iconbtn--star is-on" type="button" data-tip="Starred" aria-pressed="true" aria-label="Remove star"><i class="ri-star-fill" aria-hidden="true"></i></button>
<button class="iconbtn iconbtn--sm iconbtn--star" type="button" data-tip="Star" aria-pressed="false" aria-label="Add star"><i class="ri-star-line" aria-hidden="true"></i></button>
```

### Rail toggle

```html
<button class="railbtn" type="button" data-tip="Collapse sidebar" aria-label="Collapse sidebar" aria-expanded="true">
      <i class="ri-arrow-left-s-line" aria-hidden="true"></i>
    </button>
```

A toggled-on icon takes the **filled glyph** — `ri-star-fill` against `ri-star-line` — not a `fill` declaration: an icon font has no fill to set. `is-on` carries the colour change only.

`data-tip` renders a hover tooltip through the global `[data-tip]` rule. It is not a substitute for `aria-label`, which every icon-only button needs.
