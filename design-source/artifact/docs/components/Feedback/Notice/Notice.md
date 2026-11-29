# Notice (Feedback)

Inline plan/limit notice with icon, body and action.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `link`, `link--ul`, `notice`, `notice__a`, `notice__b`, `notice__i`

## Examples
### Notice

```html
<div class="notice" role="status"><i class="notice__i ri-information-line" aria-hidden="true"></i><p class="notice__b"><b>You have used all 20 requests on your plan today.</b> Your limit resets at 9:00 AM. Everything already submitted is unaffected, and nothing unsaved is lost.</p><span class="notice__a"><button class="link link--ul" type="button">See plans</button></span></div>
```

The row aligns to the top so the icon sits with the first line of text, and `notice__a` centres itself so a two-line notice does not leave its action stranded at the top. Vertical spacing is the parent's job — the notice sets no outer margin of its own.
