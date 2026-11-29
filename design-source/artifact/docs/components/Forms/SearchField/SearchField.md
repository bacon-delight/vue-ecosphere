# SearchField (Forms)

Two search inputs: `search` is the full-width page bar, `finder` is the compact one that sits inside a toolbar and carries its own filter button.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `filb`, `finder`, `finder__ico`, `finder__in`, `finder__sep`, `finder__x`, `iconbtn`, `iconbtn--sm`, `input`, `search`, `search__ico`, `search__in`, `search__x`

The two leading-icon classes are not interchangeable. `search__ico` is absolutely positioned against the bar; `finder__ico` is a flex child with its own margins. Using one in the other's box puts the icon in the wrong place — match the icon class to the wrapper class.

`search__x` / `finder__x` are the clear buttons: show them only when the field has a value.

## Examples
### Page search

```html
<div class="search">
  <i class="search__ico ri-search-line" aria-hidden="true"></i>
  <input class="search__in" type="search" autocomplete="off" spellcheck="false" placeholder="Search requests, owners, or destinations" aria-label="Search requests">
  <button class="search__x" type="button" data-tip="Clear search" aria-label="Clear search">
    <i class="ri-close-line" aria-hidden="true"></i>
  </button>
</div>
```

### Finder

```html
<div class="finder">
  <i class="finder__ico ri-search-line" aria-hidden="true"></i>
  <input class="finder__in" type="search" autocomplete="off" spellcheck="false" placeholder="Filter requests" aria-label="Filter requests">
  <button class="finder__x" type="button" data-tip="Clear search" aria-label="Clear search">
    <i class="ri-close-line" aria-hidden="true"></i></button>
  <span class="finder__sep" aria-hidden="true"></span>
  <span class="filb">
    <button class="iconbtn iconbtn--sm" type="button" data-tip="Filter" aria-label="Filter requests" aria-haspopup="menu" aria-expanded="false">
      <i class="ri-filter-3-line" aria-hidden="true"></i>
    </button>
  </span>
</div>
```
