# TextField (Forms)

Labelled inputs with required marks, and the two-up field grid.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `fgrid`, `field`, `field--first`, `field__l`, `input`, `req`

## Examples
### Field

```html
<div class="field field--first"><label class="field__l" for="fMail">Email<i class="req" aria-hidden="true">*</i></label><input class="input" id="fMail" type="email" placeholder="john@example.com" autocomplete="off"></div>
```

### Filled

```html
<div class="field field--first"><label class="field__l" for="fName">Name</label><input class="input" id="fName" type="text" value="Kiara Casmer" autocomplete="off"></div>
```

### Grid

```html
<div class="fgrid"><div class="field"><label class="field__l" for="fTitle">Title<i class="req" aria-hidden="true">*</i></label><input class="input" id="fTitle" type="text" placeholder="Engineer"></div><div class="field"><label class="field__l" for="fCo">Company<i class="req" aria-hidden="true">*</i></label><input class="input" id="fCo" type="text" placeholder="Northwind"></div></div>
```
