# RowGroup (Data)

A titled band with its rows underneath — the unit you repeat when a list is ranked or bucketed rather than flat. Each row carries a name, a qualifier line, a `score` pill, a status badge and its actions.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `avatar`, `badge`, `badge--success`, `badge--warning`, `badge__dot`, `btn`, `btn--primary`, `btn--sm`, `dot1`, `iconbtn`, `iconbtn--out`, `rowgroup`, `rowgroup__head`, `rowgroup__dot`, `rowgroup__rule`, `rowgroup__t`, `rowitem`, `rowitem__act`, `rowitem__b`, `rowitem__h`, `rowitem__n`, `rowitem__top`, `sc1`, `score`

The band dot takes the same `dot1`…`dot6` ramp as `score`, so a group's colour and its rows' scores agree. Two or three groups per view; past that the banding stops grouping and starts fragmenting.

## Examples
### Group + rows

```html
<div class="rowgroup"><div class="rowgroup__head">
  <span class="rowgroup__dot dot1" aria-hidden="true"></span>
  <h2 class="rowgroup__t">Closest matches</h2>
  <span class="rowgroup__rule" aria-hidden="true"></span>
</div>
<div class="rowitem" role="button" tabindex="0">
  <span class="avatar" aria-hidden="true">PG</span>
  <span class="rowitem__b">
    <span class="rowitem__top">
      <span class="rowitem__n">payments-gateway</span>
      <span class="score sc1">95%</span>
    </span>
    <span class="rowitem__h">Service · owned by Platform</span>
  </span>
  <span class="rowitem__act">
    <span class="badge badge--success"><span class="badge__dot" aria-hidden="true"></span>Healthy</span>
    <button class="iconbtn iconbtn--out" type="button" title="Save" aria-label="Save payments-gateway"><i class="ri-bookmark-line" aria-hidden="true"></i></button>
    <button class="btn btn--primary btn--sm" type="button">Open</button>
  </span>
</div>
<div class="rowitem" role="button" tabindex="0">
  <span class="avatar" aria-hidden="true">IQ</span>
  <span class="rowitem__b">
    <span class="rowitem__top">
      <span class="rowitem__n">ingest-queue</span>
      <span class="score sc1">88%</span>
    </span>
    <span class="rowitem__h">Service · owned by Data</span>
  </span>
  <span class="rowitem__act">
    <span class="badge badge--warning"><span class="badge__dot" aria-hidden="true"></span>Degraded</span>
    <button class="iconbtn iconbtn--out" type="button" title="Save" aria-label="Save ingest-queue"><i class="ri-bookmark-line" aria-hidden="true"></i></button>
    <button class="btn btn--primary btn--sm" type="button">Open</button>
  </span>
</div></div>
```

Rows carry equal padding both sides and the last row drops its bottom border, so a group never ends on a dangling rule. The `Open` button takes a modest `min-width` — wide enough that adjacent rows' buttons line up, not so wide that the action outweighs the row.
