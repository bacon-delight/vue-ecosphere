# Badge (Data)

Status badges with a dot — success, warning, danger, accent, neutral — plus `badge--notification`, which is a count rather than a state.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `badge`, `badge--accent`, `badge--danger`, `badge--neutral`, `badge--notification`, `badge--success`, `badge--warning`, `badge__dot`

Status colour travels only through `badge` and `score`, and never alone: every badge carries its own text label, so the state survives for anyone who cannot separate the hues.

`badge--notification` is the exception to the family. It is filled rather than tinted, carries no dot, and sets its figures in `--font-num` with tabular numerals — it is a quantity, so it reads as one. Under two digits it stays a 19px circle; past that it grows into a pill and keeps its height. It defaults to `--danger`; add `badge--accent` or `badge--neutral` when the count is informational rather than urgent.

## Examples
### Status

```html
<span class="badge badge--success"><span class="badge__dot" aria-hidden="true"></span>Resolved</span>
<span class="badge badge--warning"><span class="badge__dot" aria-hidden="true"></span>Awaiting review</span>
<span class="badge badge--danger"><span class="badge__dot" aria-hidden="true"></span>Failed</span>
<span class="badge badge--accent"><span class="badge__dot" aria-hidden="true"></span>Scheduled</span>
<span class="badge badge--neutral">Archived</span>
```

### Notification count

```html
<span class="badge badge--notification">3</span>
<span class="badge badge--notification">128</span>
<span class="badge badge--notification badge--accent">9</span>
```
