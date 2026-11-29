# Hero (Layout)

The dashboard moment: gradient wash with noise, count, on-fill CTAs and a glass follow-ups panel.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `arr`, `btn`, `btn--ghostfill`, `btn--onfill`, `btn--sm`, `btn--wide`, `eyebrow`, `eyebrow--onfill`, `hero`, `hero__count`, `hero__cta`, `hero__line`, `hero__main`, `hero__n`, `hero__sub`, `hero__unit`, `hi`, `noise`, `panel`, `panel__foot`, `panel__head`, `panel__n`, `prow`, `prow__av`, `prow__b`, `prow__c`, `prow__h`, `prow__n`, `wash`, `wash--b`

## Examples
### Hero

```html
<section class="hero noise" id="hero">
      <div class="wash" aria-hidden="true"></div>
      <div class="wash wash--b" aria-hidden="true"></div>
      <div class="hero__main">
        <p class="eyebrow eyebrow--onfill">Saturday, 8 August</p>
        <p class="hero__count"><span class="hero__n">14</span><span class="hero__unit">people</span></p>
        <h1 class="hero__line">you should <span class="hi">requests today</span></h1>
        <p class="hero__sub">Ecosphere’s daily picks, ranked by likelihood of a reply.</p>
        <div class="hero__cta">
          <button class="btn btn--onfill" type="button" id="openPicks">Message them <i class="arr ri-arrow-right-line" aria-hidden="true"></i></button>
          <button class="btn btn--ghostfill" type="button">Find more people</button>
        </div>
      </div>

      <div class="panel">
        <div class="panel__head">
          <span class="panel__n">6</span>
          <p class="eyebrow eyebrow--onfill">Reminders due</p>
        </div>
        <button class="prow" type="button" data-fup="" data-person="Adam Woods">
          <span class="prow__av" aria-hidden="true">AW</span>
          <span class="prow__b"><span class="prow__n">Adam Woods</span><span class="prow__h">Hooli</span></span>
          <i class="ri-arrow-right-s-line" aria-hidden="true"></i>
        </button>
        <button class="prow" type="button" data-fup="" data-person="Elena Petrova">
          <span class="prow__av" aria-hidden="true">EP</span>
          <span class="prow__b"><span class="prow__n">Elena Petrova</span><span class="prow__h">Rothschild</span></span>
          <i class="ri-arrow-right-s-line" aria-hidden="true"></i>
        </button>
        <button class="prow" type="button" data-fup="" data-person="Marcus Bell">
          <span class="prow__av" aria-hidden="true">MB</span>
          <span class="prow__b"><span class="prow__n">Marcus Bell</span><span class="prow__h">Tailwind Traders</span></span>
          <i class="ri-arrow-right-s-line" aria-hidden="true"></i>
        </button>
        <div class="panel__foot">
          <button class="btn btn--ghostfill btn--sm btn--wide" type="button" data-fup="">View all reminders</button>
        </div>
      </div>
    </section>
```
