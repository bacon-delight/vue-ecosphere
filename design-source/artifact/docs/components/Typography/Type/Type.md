# Type (Typography)

The type system: three display sizes in Fraunces, the subhead that pairs beneath them, two body sizes, a caption, and the rules for setting figures.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `body`, `body-sm`, `caption`, `display-1`, `display-2`, `display-3`, `eyebrow`, `figure`, `num`, `num--lg`, `num--sm`, `num--xl`, `num__unit`, `stat__delta`, `stat__n`, `stat__value`

## The two faces
| | Face | Token | Used for |
|---|---|---|---|
| Display | Fraunces | `--font-display` | `display-1/2/3` and nothing else |
| UI | Google Sans | `--font-ui` | every label, control, body and subhead |
| Figures | Google Sans | `--font-num` | every number, at any size |

Never set `font-family` yourself — the three tokens are the whole vocabulary. Optical sizing is on for the display face, so a bigger heading is never also a heavier one: Fraunces adjusts its own contrast. Tracking eases toward neutral as size drops (−.016em at 40px, −.008em at 20px); tight tracking is a large-size correction and at 15px it just closes the counters.

## Pairing a heading with what follows it
- **display-2 + subhead** is the default. The subhead stays on the UI face — two serifs stacked read as a pull quote — and sits at `--text-secondary` so the heading keeps the contrast.
- **eyebrow + display + subhead** is the full three-tier opening. Use it once at the top of a page and nowhere else on that page.
- **display-3 + body** at section level. A subhead under a small heading makes the two compete for the same job; body text does not.
- One `em` per heading carries the accent. Two accents in one line is no emphasis at all.
- `display-1` is for a page that has one idea (an empty state, a landing panel). If a view needs two of them, it needs two views.

## Figures
Numbers never take the display face, at any size. Fraunces sets a lining figure with real stroke contrast — at display size that reads editorial, a magazine number rather than a measurement. Figures also always take tabular spacing, so a value that changes cannot shift what sits beside it.

- `num` is the base; `num--xl` (44px), `num--lg` (30px) and `num--sm` (18px) are the heading-scale sizes.
- `num__unit` rides the baseline at about a third of the figure's size in muted ink, inside a `figure` flex row: the figure keeps the emphasis and the unit stays readable.
- A figure inside a heading still stays on the UI face — wrap it in `num` and leave the rest of the line in Fraunces.
- `stat__delta` is the one place a figure takes a status colour.

## Examples
### Pairing

```html
<p class="eyebrow">Quarterly review</p>
<h2 class="display-2" style="margin-top:7px">Every request closed, in one place</h2>
<p class="subhead">The full three-tier pairing. Use it once at the top of a page and nowhere else on it.</p>
```

### A figure with a unit

```html
<p class="figure"><span class="num num--xl">1,284</span><span class="num__unit">requests</span></p>
```

### A figure inside a heading

```html
<h3 class="display-3"><span class="num" style="font-size:20px">14</span> requests need an owner</h3>
```
