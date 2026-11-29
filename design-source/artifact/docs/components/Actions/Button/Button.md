# Button (Actions)

The one primary per region, with secondary, tertiary, danger and on-fill variants.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `arr`, `btn`, `btn--danger`, `btn--ghostfill`, `btn--onfill`, `btn--primary`, `btn--secondary`, `btn--sm`, `btn--tertiary`, `hero__cta`, `split-btn`, `split-btn__c`

One filled button per region. `btn--danger` is the destructive primary and counts as that one — if a region has a danger action, nothing else in it is `btn--primary`. Its label names the consequence ("Delete request"), never "OK".

## Examples
### Primary

```html
<button class="btn btn--primary" id="newBtn" type="button">
            <i class="ri-add-line" aria-hidden="true"></i>New request</button>
```

### Primary small

```html
<button class="btn btn--primary btn--sm" type="button" data-act="activity" data-id="felipe-alfaro">View activity</button>
```

### Secondary

```html
<button class="btn btn--secondary" type="button">Browse all records</button>
```

### Danger

```html
<button class="btn btn--danger" type="button"><i class="ri-delete-bin-line" aria-hidden="true"></i>Delete request</button>
<button class="btn btn--danger btn--sm" type="button">Revoke access</button>
```

### Tertiary

```html
<button class="btn btn--tertiary" type="button">Cancel</button>
```

### Disabled

```html
<button class="btn btn--primary" type="button" disabled><i class="ri-add-line" aria-hidden="true"></i>New request</button>
```

### On fill (hero)

```html
<div style="background:var(--accent-press);padding:20px;border-radius:var(--r-lg);display:inline-block"><div class="hero__cta">
          <button class="btn btn--onfill" type="button" id="openPicks">Message them <i class="arr ri-arrow-right-line" aria-hidden="true"></i></button>
          <button class="btn btn--ghostfill" type="button">Browse all records</button>
        </div></div>
```

### Split button

```html
<div class="split-btn">
        <button class="btn btn--primary btn--sm" id="cSend" type="button">
          <i class="ri-send-plane-line" aria-hidden="true"></i><span id="cSendLbl">Send</span></button>
        <button class="split-btn__c" id="cSchedBtn" type="button" data-tip-l="" data-tip="Schedule send" aria-label="Schedule send" aria-haspopup="menu" aria-expanded="false">
          <i class="ri-arrow-down-s-line" aria-hidden="true"></i></button>
      </div>
```
