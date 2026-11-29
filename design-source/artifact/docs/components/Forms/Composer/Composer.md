# Composer (Forms)

Reply composer with AI Assist, attach, and split send.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `aibtn`, `ask`, `ask__go`, `ask__h`, `ask__i`, `ask__in`, `btn`, `btn--primary`, `btn--sm`, `comp`, `comp__bar`, `comp__in`, `cwhen`, `iconbtn`, `iconbtn--sm`, `split-btn`, `split-btn__c`

## Examples
### Composer

```html
<div class="comp" id="comp">
        <div class="ask" id="ask" hidden="">
          <i class="ask__i ri-sparkling-2-line" aria-hidden="true"></i>
          <input class="ask__in" id="askIn" type="text" aria-label="Ask the assistant to draft a reply" placeholder="Ask the assistant to draft a reply…">
          <button class="ask__h" id="askHist" type="button" data-tip="Restore a previous version" aria-label="Restore a previous version" aria-haspopup="menu" aria-expanded="false">
            <i class="ri-history-line" aria-hidden="true"></i></button>
          <button class="ask__go" id="askGo" type="button" aria-label="Write it" disabled=""><i class="ri-arrow-right-line" aria-hidden="true"></i></button>
        </div>
        <textarea class="comp__in" id="compIn" aria-label="Your reply" placeholder="Write your reply"></textarea>
        <div class="comp__bar">
          <button class="aibtn" id="aiBtn" type="button" aria-pressed="false">
            <i class="ri-sparkling-2-line" aria-hidden="true"></i>
            AI Assist</button>
          <button class="iconbtn iconbtn--sm" type="button" data-tip="Attach a file" aria-label="Attach a file">
            <i class="ri-attachment-2" aria-hidden="true"></i></button>
          <div class="cwhen" id="thWhen" hidden=""></div>
          <div class="split-btn">
            <button class="btn btn--primary btn--sm" id="thSend" type="button" disabled=""><i class="ri-send-plane-line" aria-hidden="true"></i>Send</button>
            <button class="split-btn__c" id="thSchedBtn" type="button" data-tip="Schedule send" aria-label="Schedule send" aria-haspopup="menu" aria-expanded="false" disabled="">
              <i class="ri-arrow-down-s-line" aria-hidden="true"></i></button>
          </div>
        </div>
      </div>
```
