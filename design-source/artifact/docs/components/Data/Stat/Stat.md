# Stat (Data)

Stat head (eyebrow + value + delta), segmented bar and legend.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `card__head`, `eyebrow`, `iconbtn`, `iconbtn--sm`, `legend`, `legend__dot`, `legend__label`, `legend__n`, `legend__row`, `menu`, `menu__opt`, `on`, `rangebtn`, `rangemenu`, `rangesel`, `segbar`, `stat__delta`, `stat__n`, `stat__value`, `tick`, `wknav`

## Examples
### Stat

```html
<div class="card__head" id="sentHead">
          <div>
            <p class="eyebrow">Requests closed</p>
            <div class="stat__value">
              <span class="stat__n" id="sentN">18</span>
              <span class="stat__delta" id="sentDelta"><i class="ri-arrow-up-line" aria-hidden="true"></i>32%</span>
            </div>
          </div>
          <div class="wknav">
            <button class="iconbtn iconbtn--sm" type="button" data-wk="A" data-step="-1" aria-label="Previous period">
              <i class="ri-arrow-left-s-line" aria-hidden="true"></i></button>
            <div class="rangesel">
              <button class="rangebtn" id="rangeBtnA" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="rangeMenuA"><span id="wkLabelA">This week</span>
                <i class="ri-arrow-down-s-line" aria-hidden="true"></i></button>
              <div class="menu rangemenu" id="rangeMenuA" role="menu" aria-labelledby="rangeBtnA"><button class="menu__opt on" role="menuitem" type="button" data-setrange="A" data-range="week">Week<i class="tick ri-check-line" aria-hidden="true"></i></button><button class="menu__opt" role="menuitem" type="button" data-setrange="A" data-range="month">Month<i class="tick ri-check-line" aria-hidden="true"></i></button><button class="menu__opt" role="menuitem" type="button" data-setrange="A" data-range="all">All time<i class="tick ri-check-line" aria-hidden="true"></i></button></div>
            </div>
            <button class="iconbtn iconbtn--sm" type="button" data-wk="A" data-step="1" aria-label="Next period" disabled="">
              <i class="ri-arrow-right-s-line" aria-hidden="true"></i></button>
          </div>
        </div>
```

### Segbar + legend

```html
<div class="segbar" id="segbar" aria-hidden="true"><span style="flex:45;background:var(--p5)"></span><span style="flex:31;background:var(--p2)"></span><span style="flex:24;background:var(--p0)"></span></div>
<div class="legend" id="legend"><div class="legend__row"><span class="legend__dot" style="background:var(--p5)"></span>
          <span class="legend__label">Responded</span><span class="legend__n">45%</span></div><div class="legend__row"><span class="legend__dot" style="background:var(--p2)"></span>
          <span class="legend__label">Awaiting review</span><span class="legend__n">31%</span></div><div class="legend__row"><span class="legend__dot" style="background:var(--p0)"></span>
          <span class="legend__label">No response</span><span class="legend__n">24%</span></div></div>
```
