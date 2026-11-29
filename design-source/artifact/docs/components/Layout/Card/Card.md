# Card (Layout)

Resting surface cards: stat card with chart, insight card, upcoming list.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `area`, `arr`, `card`, `card-title`, `card__body`, `card__head`, `dot`, `dots`, `eyebrow`, `hit`, `iconbtn`, `iconbtn--sm`, `insight`, `insight__bar`, `insight__body`, `insight__foot`, `insight__ico`, `insight__label`, `line`, `link`, `menu`, `menu__opt`, `on`, `plot`, `rangebtn`, `rangemenu`, `rangesel`, `stat__delta`, `stat__n`, `stat__value`, `tick`, `tipbox`, `tiptxt`, `upcoming`, `urow`, `urow__b`, `urow__day`, `urow__go`, `urow__h`, `urow__l`, `urow__n`, `urow__time`, `wknav`, `xl`

## Examples
### Stat card

```html
<div class="card">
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
        <div class="card__body" style="padding-top:6px" id="chartSent"><svg class="plot" viewBox="0 0 554 172" role="img" aria-label="Requests closed, This week">
      <defs><linearGradient id="lineArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" style="stop-color:var(--p5)" stop-opacity=".20"></stop>
        <stop offset="100%" style="stop-color:var(--p5)" stop-opacity="0"></stop></linearGradient></defs>
      <path class="area" d="M8 101.33333333333334 C15.5 98.1, 82.7 59.4, 97.7 62.7 C112.6 65.9, 172.4 140.0, 187.3 140.0 C202.3 140.0, 262.1 65.9, 277.0 62.7 C291.9 59.4, 351.7 104.6, 366.7 101.3 C381.6 98.1, 441.4 27.2, 456.3 24.0 C471.3 20.8, 538.5 59.4, 546.0 62.7 L546 146 L8 146 Z"></path><path class="line" d="M8 101.33333333333334 C15.5 98.1, 82.7 59.4, 97.7 62.7 C112.6 65.9, 172.4 140.0, 187.3 140.0 C202.3 140.0, 262.1 65.9, 277.0 62.7 C291.9 59.4, 351.7 104.6, 366.7 101.3 C381.6 98.1, 441.4 27.2, 456.3 24.0 C471.3 20.8, 538.5 59.4, 546.0 62.7"></path><circle class="dot" cx="8.0" cy="101.3" r="3.8"></circle><circle class="dot" cx="97.7" cy="62.7" r="3.8"></circle><circle class="dot" cx="187.3" cy="140.0" r="3.8"></circle><circle class="dot" cx="277.0" cy="62.7" r="3.8"></circle><circle class="dot" cx="366.7" cy="101.3" r="3.8"></circle><circle class="dot" cx="456.3" cy="24.0" r="3.8"></circle><circle class="dot" cx="546.0" cy="62.7" r="3.8"></circle><text class="xl" x="8.0" y="166" text-anchor="middle">Mon</text><text class="xl" x="97.7" y="166" text-anchor="middle">Tue</text><text class="xl" x="187.3" y="166" text-anchor="middle">Wed</text><text class="xl" x="277.0" y="166" text-anchor="middle">Thu</text><text class="xl" x="366.7" y="166" text-anchor="middle">Fri</text><text class="xl" x="456.3" y="166" text-anchor="middle">Sat</text><text class="xl on" x="546.0" y="166" text-anchor="middle">Sun</text><rect class="hit" x="-36.833333333333336" y="18" width="89.66666666666667" height="128"></rect>
        <rect class="tipbox" x="0" y="70.33333333333334" width="48" height="21" rx="6"></rect>
        <text class="tiptxt" x="24" y="84.33333333333334" text-anchor="middle">2 sent</text><rect class="hit" x="52.83333333333332" y="18" width="89.66666666666667" height="128"></rect>
        <rect class="tipbox" x="73.66666666666666" y="31.66666666666667" width="48" height="21" rx="6"></rect>
        <text class="tiptxt" x="97.66666666666666" y="45.66666666666667" text-anchor="middle">3 sent</text><rect class="hit" x="142.49999999999997" y="18" width="89.66666666666667" height="128"></rect>
        <rect class="tipbox" x="163.33333333333331" y="109" width="48" height="21" rx="6"></rect>
        <text class="tiptxt" x="187.33333333333331" y="123" text-anchor="middle">1 sent</text><rect class="hit" x="232.16666666666666" y="18" width="89.66666666666667" height="128"></rect>
        <rect class="tipbox" x="253" y="31.66666666666667" width="48" height="21" rx="6"></rect>
        <text class="tiptxt" x="277" y="45.66666666666667" text-anchor="middle">3 sent</text><rect class="hit" x="321.8333333333333" y="18" width="89.66666666666667" height="128"></rect>
        <rect class="tipbox" x="342.66666666666663" y="70.33333333333334" width="48" height="21" rx="6"></rect>
        <text class="tiptxt" x="366.66666666666663" y="84.33333333333334" text-anchor="middle">2 sent</text><rect class="hit" x="411.50000000000006" y="18" width="89.66666666666667" height="128"></rect>
        <rect class="tipbox" x="432.33333333333337" y="-7" width="48" height="21" rx="6"></rect>
        <text class="tiptxt" x="456.33333333333337" y="7" text-anchor="middle">4 sent</text><rect class="hit" x="501.1666666666667" y="18" width="89.66666666666667" height="128"></rect>
        <rect class="tipbox" x="506" y="31.66666666666667" width="48" height="21" rx="6"></rect>
        <text class="tiptxt" x="530" y="45.66666666666667" text-anchor="middle">3 sent</text></svg></div>
      </div>
```

### Insight

```html
<section class="card insight" id="insightCard">
          <div class="insight__bar">
            <span class="insight__ico" aria-hidden="true">
              <i class="ri-lightbulb-line" aria-hidden="true"></i></span>
            <p class="insight__label">Ecosphere insights</p>
          </div>
          <div class="card__body" style="padding:12px 20px 8px 23px;display:flex;align-items:flex-start">
            <p class="insight__body" id="insBody">Messages you send <em>between 10am and noon</em> come back <em>three times</em> more often than the ones you send after 4pm.</p>
          </div>
          <div class="insight__foot"><div class="dots" id="insDots"><button type="button" class="on" data-i="0" aria-label="Insight 1 of 3"></button><button type="button" class="" data-i="1" aria-label="Insight 2 of 3"></button><button type="button" class="" data-i="2" aria-label="Insight 3 of 3"></button></div></div>
        </section>
```

### Upcoming

```html
<section class="card upcoming" id="upCard">
          <div class="card__head" style="align-items:center;padding:16px 20px 0">
            <h2 class="card-title">Upcoming</h2>
            <button class="link" type="button" id="openCal">Calendar
              <i class="arr ri-arrow-right-line" aria-hidden="true"></i></button>
          </div>
          <div class="card__body" style="padding:12px 12px 14px" id="upBody"><button class="urow" type="button">
        <span class="urow__l"><span class="urow__time">9:00 AM</span><span class="urow__day">Today</span></span>
        <span class="urow__b"><span class="urow__n">Sarah Chen</span><span class="urow__h">Deploy window · Northwind</span></span>
        <i class="urow__go ri-arrow-right-s-line" aria-hidden="true"></i>
      </button><button class="urow" type="button">
        <span class="urow__l"><span class="urow__time">4:00 PM</span><span class="urow__day">Today</span></span>
        <span class="urow__b"><span class="urow__n">Daniel Okafor</span><span class="urow__h">Design review · Initech</span></span>
        <i class="urow__go ri-arrow-right-s-line" aria-hidden="true"></i>
      </button><button class="urow" type="button">
        <span class="urow__l"><span class="urow__time">11:30 AM</span><span class="urow__day">Tue 11</span></span>
        <span class="urow__b"><span class="urow__n">Grace Kim</span><span class="urow__h">Retro · Globex</span></span>
        <i class="urow__go ri-arrow-right-s-line" aria-hidden="true"></i>
      </button></div>
        </section>
```
