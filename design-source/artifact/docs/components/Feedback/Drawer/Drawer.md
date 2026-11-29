# Drawer (Feedback)

Right-side drawer (follow-ups due).

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `avatar`, `btn`, `btn--primary`, `btn--sm`, `drawer`, `drawer__body`, `drawer__head`, `drawer__t`, `taskrow`, `taskrow__act`, `taskrow__b`, `taskrow__meta`, `taskrow__t`, `taskrow__p`, `taskrow__s`, `taskrow__top`, `iconbtn`, `iconbtn--out`, `is-open`, `note`

## Examples
### Drawer

```html
<aside class="drawer is-open" id="fupDrawer" role="dialog" aria-modal="true" aria-labelledby="fupTitle">
  <div class="drawer__head">
    <h2 class="drawer__t" id="fupTitle">Reminders due</h2>
    <span class="note" id="fupCount">6 people</span>
    <span style="flex:1"></span>
    <button class="iconbtn" type="button" id="fupClose" aria-label="Close">
      <i class="ri-close-line" aria-hidden="true"></i>
    </button>
  </div>
  <div class="drawer__body" id="fupBody"><article class="taskrow" data-i="0">
      <span class="avatar" aria-hidden="true">AW</span>
      <div class="taskrow__b">
        <div class="taskrow__top"><span class="taskrow__t">Adam Woods</span><span class="taskrow__s">api.internal expires in 6 days</span></div>
        <p class="taskrow__p">Auto-renewal is off for this domain, so it needs a manual rotation before the expiry date.</p>
        <p class="taskrow__meta">Last updated <b>Jul 24</b></p>
      </div>
      <div class="taskrow__act">
        <button class="btn btn--primary btn--sm" type="button" data-act="now">Review now</button>
        <button class="iconbtn iconbtn--out" type="button" data-act="later" title="Remind me later" aria-label="Remind me later about Adam Woods"><i class="ri-time-line" aria-hidden="true"></i></button>
        <button class="iconbtn iconbtn--out" type="button" data-act="dismiss" title="Dismiss" aria-label="Dismiss Adam Woods"><i class="ri-close-line" aria-hidden="true"></i></button>
      </div>
    </article><article class="taskrow" data-i="1">
      <span class="avatar" aria-hidden="true">EP</span>
      <div class="taskrow__b">
        <div class="taskrow__top"><span class="taskrow__t">Elena Petrova</span><span class="taskrow__s">Following up on finding a time</span></div>
        <p class="taskrow__p">Hi Elena, thanks again for offering to find a slot. I know things get busy, so I wanted to put a few options in front of you.</p>
        <p class="taskrow__meta">Last updated <b>Jul 22</b></p>
      </div>
      <div class="taskrow__act">
        <button class="btn btn--primary btn--sm" type="button" data-act="now">Review now</button>
        <button class="iconbtn iconbtn--out" type="button" data-act="later" title="Remind me later" aria-label="Remind me later about Elena Petrova"><i class="ri-time-line" aria-hidden="true"></i></button>
        <button class="iconbtn iconbtn--out" type="button" data-act="dismiss" title="Dismiss" aria-label="Dismiss Elena Petrova"><i class="ri-close-line" aria-hidden="true"></i></button>
      </div>
    </article><article class="taskrow" data-i="2">
      <span class="avatar" aria-hidden="true">MB</span>
      <div class="taskrow__b">
        <div class="taskrow__top"><span class="taskrow__t">Marcus Bell</span><span class="taskrow__s">Stale feature flags</span></div>
        <p class="taskrow__p">Hi Marcus, I saw the deal announcement the same day I wrote, so the timing was probably not ideal. Wanted to try again.</p>
        <p class="taskrow__meta">Last updated <b>Jul 20</b></p>
      </div>
      <div class="taskrow__act">
        <button class="btn btn--primary btn--sm" type="button" data-act="now">Review now</button>
        <button class="iconbtn iconbtn--out" type="button" data-act="later" title="Remind me later" aria-label="Remind me later about Marcus Bell"><i class="ri-time-line" aria-hidden="true"></i></button>
        <button class="iconbtn iconbtn--out" type="button" data-act="dismiss" title="Dismiss" aria-label="Dismiss Marcus Bell"><i class="ri-close-line" aria-hidden="true"></i></button>
      </div>
    </article><article class="taskrow" data-i="3">
      <span class="avatar" aria-hidden="true">HC</span>
      <div class="taskrow__b">
        <div class="taskrow__top"><span class="taskrow__t">Hannah Cole</span><span class="taskrow__s">14 items with no owner</span></div>
        <p class="taskrow__p">Hi Hannah, I wanted to check whether this reached you at the right address, since I never saw it open.</p>
        <p class="taskrow__meta">Last updated <b>Jul 19</b></p>
      </div>
      <div class="taskrow__act">
        <button class="btn btn--primary btn--sm" type="button" data-act="now">Review now</button>
        <button class="iconbtn iconbtn--out" type="button" data-act="later" title="Remind me later" aria-label="Remind me later about Hannah Cole"><i class="ri-time-line" aria-hidden="true"></i></button>
        <button class="iconbtn iconbtn--out" type="button" data-act="dismiss" title="Dismiss" aria-label="Dismiss Hannah Cole"><i class="ri-close-line" aria-hidden="true"></i></button>
      </div>
    </article><article class="taskrow" data-i="4">
      <span class="avatar" aria-hidden="true">YD</span>
      <div class="taskrow__b">
        <div class="taskrow__top"><span class="taskrow__t">Yusuf Demir</span><span class="taskrow__s">Checking back now that Q2 has closed</span></div>
        <p class="taskrow__p">Hi Yusuf, you mentioned Q2 would be a better time to connect, so I wanted to circle back now the quarter has wrapped.</p>
        <p class="taskrow__meta">Last updated <b>Jul 17</b></p>
      </div>
      <div class="taskrow__act">
        <button class="btn btn--primary btn--sm" type="button" data-act="now">Review now</button>
        <button class="iconbtn iconbtn--out" type="button" data-act="later" title="Remind me later" aria-label="Remind me later about Yusuf Demir"><i class="ri-time-line" aria-hidden="true"></i></button>
        <button class="iconbtn iconbtn--out" type="button" data-act="dismiss" title="Dismiss" aria-label="Dismiss Yusuf Demir"><i class="ri-close-line" aria-hidden="true"></i></button>
      </div>
    </article><article class="taskrow" data-i="5">
      <span class="avatar" aria-hidden="true">NB</span>
      <div class="taskrow__b">
        <div class="taskrow__top"><span class="taskrow__t">Nora Bianchi</span><span class="taskrow__s">9 flags untouched for 90 days</span></div>
        <p class="taskrow__p">Hi Nora, I saw that you have moved teams since we last spoke, so I am resending this to make sure it lands.</p>
        <p class="taskrow__meta">Last updated <b>Jul 16</b></p>
      </div>
      <div class="taskrow__act">
        <button class="btn btn--primary btn--sm" type="button" data-act="now">Review now</button>
        <button class="iconbtn iconbtn--out" type="button" data-act="later" title="Remind me later" aria-label="Remind me later about Nora Bianchi"><svg
<!-- … truncated; open Drawer.html for the full markup -->
```
