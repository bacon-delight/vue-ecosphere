# Toast (Feedback)

A title you can read in half a second, plus an optional line that says what it means. Add `is-in` to show it; stack them inside `toasts` (fixed, bottom-left, newest at the bottom).

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `iconbtn`, `iconbtn--sm`, `is-in`, `link`, `link--ul`, `toast`, `toast--danger`, `toast--info`, `toast--success`, `toast--warning`, `toast__act`, `toast__b`, `toast__d`, `toast__ico`, `toast__t`, `toast__x`, `toasts`

The type carries the status, not the surface: the left rule and the icon take the status colour while the background stays white. A fully tinted toast at this size competes with every other status colour on the screen.

`toast__t` is a fact, not a sentence — "Rotation failed", not "The rotation has failed". `toast__d` is where the consequence goes, and it is what makes a failure toast useful: say what did **not** happen and what to do. Drop it for a confirmation nobody needs to think about ("Record saved").

One `toast__act` link at most. A toast that needs two decisions needs to be a `Dialog`.

## Examples
### Types

```html
<div class="toasts">
  <div class="toast is-in toast--success" role="status">
    <i class="toast__ico ri-checkbox-circle-line" aria-hidden="true"></i>
    <div class="toast__b">
      <p class="toast__t">Destination added</p>
      <p class="toast__d">Primary cluster is receiving traffic. The first batch lands within a minute.</p>
    </div>
    <button class="iconbtn iconbtn--sm toast__x" type="button" aria-label="Dismiss"><i class="ri-close-line" aria-hidden="true"></i></button>
  </div>
  <div class="toast is-in toast--danger" role="status">
    <i class="toast__ico ri-close-circle-line" aria-hidden="true"></i>
    <div class="toast__b">
      <p class="toast__t">Rotation failed</p>
      <p class="toast__d">The old connection pool still holds four sessions. Nothing changed — retry once they drain.</p>
      <div class="toast__act"><button class="link link--ul" type="button">View log</button></div>
    </div>
    <button class="iconbtn iconbtn--sm toast__x" type="button" aria-label="Dismiss"><i class="ri-close-line" aria-hidden="true"></i></button>
  </div>
</div>
```

Pairings: `toast--success` with `ri-checkbox-circle-line`, `toast--warning` with `ri-error-warning-line`, `toast--danger` with `ri-close-circle-line`, `toast--info` with `ri-information-line`. No modifier gives the accent rule — for progress ("Rebuilding search index"), which is neither good nor bad news.

### Title only

```html
<div class="toast is-in toast--success" role="status">
  <i class="toast__ico ri-checkbox-circle-line" aria-hidden="true"></i>
  <div class="toast__b"><p class="toast__t">Record saved</p></div>
  <button class="iconbtn iconbtn--sm toast__x" type="button" aria-label="Dismiss"><i class="ri-close-line" aria-hidden="true"></i></button>
</div>
```
