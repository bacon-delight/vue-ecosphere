# AppShell (Layout)

Fixed sidebar + topbar + work area — the frame every Ecosphere screen sits in.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look.

The brand lockup is **type, not an asset**: `sidebar__word` is the full wordmark and `sidebar__glyph` is the single-letter monogram shown when the rail is collapsed. Swap the text for your own product name; the design system ships no logo file.

**Classes used:** `avatar`, `avatar--sm`, `avatar--sm`, `badge`, `badge--accent`, `badge--neutral`, `badge--success`, `badge--warning`, `badge__dot`, `btn`, `btn--primary`, `detail`, `detail__in`, `filb`, `finder`, `finder__ico`, `finder__in`, `finder__sep`, `finder__x`, `hdr`, `hdr__end`, `iconbtn`, `iconbtn--sm`, `iconbtn--star`, `iconbtn__dot`, `is-active`, `is-on`, `is-read`, `lbl`, `listpane`, `listrow`, `listrow__b`, `listrow__dash`, `listrow__meta`, `listrow__dot`, `listrow__more`, `listrow__t`, `listrow__p`, `listrow__lead`, `listrow__s`, `main`, `menu`, `menu--right`, `menu__head`, `menu__opt`, `menu__sep`, `listrows`, `mrow`, `nav-item`, `nav-item__label`, `nav-item__n`, `nosel`, `profpane`, `profpane__in`, `profpane__scroll`, `railbtn`, `scrim`, `sidebar`, `sidebar__brand`, `sidebar__foot`, `sidebar__glyph`, `sidebar__nav`, `sidebar__spacer`, `sidebar__word`, `split`, `sr`, `tab`, `tabs`, `tabs--page`, `topbar`, `topbar__burger`, `topbar__pop`, `topbar__where`, `work`, `work__top`

## Examples
### App shell

```html
<aside class="sidebar" id="sidebar" aria-label="Main">
  <div class="sidebar__brand">
    <span class="sidebar__word">Ecosphere</span>
    <span class="sidebar__glyph" aria-hidden="true">E</span>
  </div>
  <nav class="sidebar__nav" aria-label="Primary">
    <a class="nav-item is-active" href="#" data-label="Overview" aria-current="page">
      <i class="ri-layout-grid-line" aria-hidden="true"></i>
      <span class="nav-item__label">Overview</span></a>
    <a class="nav-item" href="#" data-label="Search">
      <i class="ri-search-line" aria-hidden="true"></i>
      <span class="nav-item__label">Search</span></a>
    <a class="nav-item" href="#" data-label="Library">
      <i class="ri-contacts-book-line" aria-hidden="true"></i>
      <span class="nav-item__label">Library</span></a>
    <span class="sidebar__spacer"></span>
  </nav>
  <div class="sidebar__foot">
    <button class="railbtn" type="button" aria-label="Collapse sidebar">
      <i class="ri-arrow-left-s-line" aria-hidden="true"></i></button>
  </div>
</aside>
<div class="main">
  <header class="topbar">
    <span class="topbar__where">Overview</span>
    <span class="sidebar__spacer"></span>
    <button class="iconbtn iconbtn--sm" type="button" aria-label="Notifications">
      <i class="ri-notification-3-line" aria-hidden="true"></i>
      <span class="iconbtn__dot" aria-hidden="true"></span></button>
    <span class="avatar avatar--sm" aria-hidden="true">AR</span>
  </header>
  <div class="work">
    <div class="hdr">
      <div class="tabs tabs--page" role="tablist">
        <button class="tab is-active" role="tab" type="button">All</button>
        <button class="tab" role="tab" type="button">Archived</button>
      </div>
      <div class="hdr__end"><button class="btn btn--primary" type="button">New</button></div>
    </div>
  </div>
</div>
```

### Collapsed rail

Put `data-rail` on `body`. That scope re-points `--sidebar-w` at `--sidebar-w-min`, hides `sidebar__word` and every `nav-item__label`, and shows `sidebar__glyph` plus the hover tooltips drawn from each item's `data-label`.

```html
<body data-rail>…</body>
```
