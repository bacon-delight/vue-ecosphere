# ComposeModal (Feedback)

New-message compose modal (centered, fixed).

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `aibtn`, `ask`, `ask__go`, `ask__h`, `ask__i`, `ask__in`, `btn`, `btn--primary`, `btn--sm`, `cbody`, `cc`, `cfield`, `cfield--subj`, `cfield__a`, `cfield__in`, `cfield__l`, `cfield__slot`, `cfoot`, `cfoot__sp`, `cmodal`, `cmodal__h`, `cmodal__t`, `cmodal__x`, `crail`, `crail__in`, `crail__scroll`, `cwhen`, `cwrite`, `cwrite__in`, `fmt`, `fmt__sep`, `iconbtn`, `iconbtn--sm`, `is-open`, `split-btn`, `split-btn__c`

## Examples
### Compose

```html
<div class="cmodal is-open" id="cmodal" role="dialog" aria-modal="true" aria-labelledby="cTitle">
  <div class="cbody">
    <div class="cmodal__h">
      <h2 class="cmodal__t" id="cTitle">New message</h2>
      <button class="iconbtn iconbtn--sm cmodal__x" id="cX" type="button" data-tip="Close" aria-label="Close compose">
        <i class="ri-close-line" aria-hidden="true"></i></button>
    </div>

    <div class="cfield" id="toField">
      <span class="cfield__l">To</span>
      <div id="toSlot" class="cfield__slot"><input class="cfield__in" id="toIn" type="text" autocomplete="off" placeholder="Search your directory, or type an address" aria-label="To"></div>
      <div class="cfield__a">
        <button class="cc" id="ccBtn" type="button" aria-pressed="false">Cc</button>
        <button class="cc" id="bccBtn" type="button" aria-pressed="false">Bcc</button>
      </div>
    </div>
    <div class="cfield" id="ccField" hidden="">
      <span class="cfield__l">Cc</span>
      <input class="cfield__in" id="ccIn" type="text" autocomplete="off" aria-label="Cc">
    </div>
    <div class="cfield" id="bccField" hidden="">
      <span class="cfield__l">Bcc</span>
      <input class="cfield__in" id="bccIn" type="text" autocomplete="off" aria-label="Bcc">
    </div>
    <div class="cfield cfield--subj">
      <span class="cfield__l">Subject</span>
      <input class="cfield__in" id="cSubj" type="text" autocomplete="off" placeholder="What is this about?" aria-label="Subject">
    </div>

    <div class="cwrite"><textarea class="cwrite__in" id="cBody" aria-label="Message" placeholder="Write your message"></textarea></div>

    <div class="ask" id="cAsk" hidden="">
        <i class="ask__i ri-sparkling-2-line" aria-hidden="true"></i>
      <input class="ask__in" id="cAskIn" type="text" aria-label="Ask the assistant to draft this email" placeholder="Ask the assistant to draft this email…">
      <button class="ask__h" id="cAskHist" type="button" data-tip="Restore a previous version" aria-label="Restore a previous version" aria-haspopup="menu" aria-expanded="false">
        <i class="ri-history-line" aria-hidden="true"></i></button>
      <button class="ask__go" id="cAskGo" type="button" aria-label="Write it" disabled="">
        <i class="ri-arrow-right-line" aria-hidden="true"></i></button>
    </div>

    <div class="fmt" id="fmt" hidden="" role="toolbar" aria-label="Formatting">
      <button class="iconbtn" type="button" data-fmt="b" data-tip-l="" data-tip="Bold" aria-label="Bold">
        <i class="ri-bold" aria-hidden="true"></i></button>
      <button class="iconbtn" type="button" data-fmt="i" data-tip-l="" data-tip="Italic" aria-label="Italic">
        <i class="ri-italic" aria-hidden="true"></i></button>
      <button class="iconbtn" type="button" data-fmt="u" data-tip-l="" data-tip="Underline" aria-label="Underline">
        <i class="ri-underline" aria-hidden="true"></i></button>
      <span class="fmt__sep" aria-hidden="true"></span>
      <button class="iconbtn" type="button" data-fmt="ul" data-tip-l="" data-tip="Bulleted list" aria-label="Bulleted list">
        <i class="ri-list-unordered" aria-hidden="true"></i></button>
      <button class="iconbtn" type="button" data-fmt="ol" data-tip-l="" data-tip="Numbered list" aria-label="Numbered list">
        <i class="ri-list-ordered" aria-hidden="true"></i></button>
      <button class="iconbtn" type="button" data-fmt="quote" data-tip-l="" data-tip="Quote" aria-label="Quote">
        <i class="ri-quote-text" aria-hidden="true"></i></button>
      <span class="fmt__sep" aria-hidden="true"></span>
      <button class="iconbtn" type="button" data-fmt="link" data-tip-l="" data-tip="Insert link" aria-label="Insert link">
        <i class="ri-link" aria-hidden="true"></i></button>
      <button class="iconbtn" type="button" data-fmt="clear" data-tip-l="" data-tip="Clear formatting" aria-label="Clear formatting">
        <i class="ri-format-clear" aria-hidden="true"></i></button>
    </div>

    <div class="cfoot">
      <div class="split-btn">
        <button class="btn btn--primary btn--sm" id="cSend" type="button" disabled="">
          <i class="ri-send-plane-line" aria-hidden="true"></i><span id="cSendLbl">Send</span></button>
        <button class="split-btn__c" id="cSchedBtn" type="button" data-tip-l="" data-tip="Schedule send" aria-label="Schedule send" aria-haspopup="menu" aria-expanded="false" disabled="">
          <svg vie
<!-- … truncated; open ComposeModal.html for the full markup -->
```
