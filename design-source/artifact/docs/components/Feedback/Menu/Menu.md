# Menu (Feedback)

Popover menus: account menu, checkbox filter menu, range menu. Positioned absolute below their trigger; add is-open.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `check`, `is-open`, `lbl`, `menu`, `menu--right`, `menu--wide`, `menu__head`, `menu__opt`, `menu__sep`, `on`, `rangemenu`, `tick`

## Examples
### Account menu

```html
<div class="menu menu--right is-open" id="acctMenu" role="menu" aria-labelledby="acctBtn">
        <p class="menu__head">alex.jordan@example.com</p>
        <button class="menu__opt" role="menuitem" type="button"><span class="lbl">Profile</span></button>
        <button class="menu__opt" role="menuitem" type="button"><span class="lbl">Settings</span></button>
        <div class="menu__sep" role="separator"></div>
        <button class="menu__opt" role="menuitem" type="button"><span class="lbl">Sign out</span></button>
      </div>
```

### Filter menu

```html
<div class="is-open menu menu--wide" role="menu" aria-label="Filter requests">
      
      <button class="menu__opt" role="menuitemcheckbox" aria-checked="false" type="button" data-fil="status" data-v="starred">
        <span class="check" aria-hidden="true"><i class="ri-check-line" aria-hidden="true"></i></span>
        <span class="lbl">Starred</span></button>
      <button class="menu__opt" role="menuitemcheckbox" aria-checked="false" type="button" data-fil="status" data-v="awaiting">
        <span class="check" aria-hidden="true"><i class="ri-check-line" aria-hidden="true"></i></span>
        <span class="lbl">Awaiting review</span></button>
      <button class="menu__opt" role="menuitemcheckbox" aria-checked="false" type="button" data-fil="status" data-v="replied">
        <span class="check" aria-hidden="true"><i class="ri-check-line" aria-hidden="true"></i></span>
        <span class="lbl">Replied</span></button>
      <button class="menu__opt" role="menuitemcheckbox" aria-checked="false" type="button" data-fil="status" data-v="call">
        <span class="check" aria-hidden="true"><i class="ri-check-line" aria-hidden="true"></i></span>
        <span class="lbl">Scheduled</span></button>
      <button class="menu__opt" role="menuitemcheckbox" aria-checked="false" type="button" data-fil="status" data-v="callheld">
        <span class="check" aria-hidden="true"><i class="ri-check-line" aria-hidden="true"></i></span>
        <span class="lbl">Call Held</span></button>
      <button class="menu__opt" role="menuitemcheckbox" aria-checked="false" type="button" data-fil="status" data-v="none">
        <span class="check" aria-hidden="true"><i class="ri-check-line" aria-hidden="true"></i></span>
        <span class="lbl">Inactive</span></button>
      
    </div>
```

### Range menu

```html
<div class="menu rangemenu is-open" id="rangeMenuA" role="menu" aria-labelledby="rangeBtnA"><button class="menu__opt on" role="menuitem" type="button" data-setrange="A" data-range="week">Week<i class="tick ri-check-line" aria-hidden="true"></i></button><button class="menu__opt" role="menuitem" type="button" data-setrange="A" data-range="month">Month<i class="tick ri-check-line" aria-hidden="true"></i></button><button class="menu__opt" role="menuitem" type="button" data-setrange="A" data-range="all">All time<i class="tick ri-check-line" aria-hidden="true"></i></button></div>
```
