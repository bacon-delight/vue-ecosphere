# Avatar (Data)

Initials avatars in four sizes.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look.

**Classes used:** `avatar`, `avatar--lg`, `avatar--sm`, `avatar--xs`

Initials are word initials, not the first two letters: Alex Jordan is **AJ**, Analytics warehouse **AW**. Decorative avatars beside a name that is already on screen take `aria-hidden="true"`; an avatar that is itself a control needs an `aria-label`.

## Examples
### Extra small

```html
<span class="avatar avatar--xs" aria-hidden="true">KC</span>
```

### Small

```html
<span class="avatar avatar--sm" aria-hidden="true">KC</span>
```

### Default

```html
<span class="avatar" aria-hidden="true">FA</span>
```

### Large

```html
<span class="avatar avatar--lg" aria-hidden="true">FA</span>
```
