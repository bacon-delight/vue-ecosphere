# Thread (Data)

A chat-style conversation: the other party on the left in the sunken surface, you on the right in the accent. No subjects — a message is its own subject. Consecutive messages from one party group into a burst with one timestamp.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Icons are RemixIcon glyphs — swap the `ri-*` class for any other icon in the set.

**Classes used:** `avatar`, `avatar--sm`, `bubble`, `bubble--cont`, `bubble--last`, `bubble--me`, `bubble__b`, `bubble__dot`, `bubble__meta`, `bubble__note`, `bubble__t`, `bubble--pending`, `thread__live`, `bubble__who`, `chat`, `chat__day`, `chatbox`, `chatbox__in`, `chatbox__send`, `detail`, `detail__in`, `iconbtn`, `iconbtn--sm`, `split`, `is-open`, `th__acts`, `th__b`, `th__h`, `th__head`, `th__n`, `th__scroll`

## Why the side does the work
The old thread put both parties in one column with the same bubble shape; the only cue was a small name label, so you had to read to know who spoke. Here alignment carries it — you never have to read a label to know whose message it is. Colour reinforces: mine take the accent, theirs the sunken surface. The tail corner (the one squared corner) points at the speaker.

## Grouping
Mark every message in a burst after the first with `bubble--cont`, and the final one with `bubble--last`. Only `bubble--last` shows the meta line and the avatar, so a burst reads as one turn. A lone message is simply `bubble bubble--last`.

## Variants (the Tweaks)
Put these on the `chat` container:
- `chat--stacked` — every message in one column with a name label. For narrow panes where side-by-side would leave bubbles too thin.
- `chat--tint` — my bubbles in the accent tint with dark ink instead of a solid fill. Quieter beside long replies.
- `chat--noav` — no avatars.
- `chat--stamps` — a timestamp on every message, not just the last in a burst.

## Notes and pending replies
A `bubble__note` after `bubble__t` is a muted line under the message, for what a reply was based on. Set `--note-h` on that `bubble` to the note's height, so the avatar stays beside the text rather than the note; `EcoThread` measures it.

A conversation that can wait for a reply ends its `chat` with `<div class="thread__live" role="status" aria-live="polite">`. Put it there from the start and leave it empty: screen readers only reliably announce text added to a live region that is already on the page. Empty, it takes no room.

While a reply is on its way, fill it with one `<div class="bubble bubble--pending">` on the other party's side: the avatar, then three `bubble__dot` spans marked `aria-hidden="true"` and a short line of text ("Working…", "Reading attendance") in `bubble__t`. The dots stop under reduced motion. In vue-ecosphere the `pending` prop does this; an empty string counts as `true`, so pass `false` when nothing is pending.

## The message box
`chatbox` is a message box, not an email composer: attach, a single growing textarea, and a round send. Enable send only when the field has text. Attach is optional. To lock the box, set `disabled` on the textarea, the send button and the attach button.

## Examples
### Conversation

```html
<div class="chat">
  <span class="chat__day">Today</span>
  <article class="bubble bubble--last">
    <span class="avatar avatar--sm" aria-hidden="true">KC</span>
    <div class="bubble__b">
      <p class="bubble__t">Hey — did you get a chance to look at the warehouse credentials?</p>
      <p class="bubble__meta"><span class="bubble__who">Kiara</span><span>9:41 AM</span></p>
    </div>
  </article>
  <article class="bubble bubble--me">
    <span class="avatar avatar--sm" aria-hidden="true">AJ</span>
    <div class="bubble__b">
      <p class="bubble__t">Yes. They're 14 months old and auto-renewal was never switched on.</p>
      <p class="bubble__meta"><span class="bubble__who">You</span><span>9:44 AM</span></p>
    </div>
  </article>
  <article class="bubble bubble--me bubble--cont bubble--last">
    <span class="avatar avatar--sm" aria-hidden="true">AJ</span>
    <div class="bubble__b">
      <p class="bubble__t">Can we rotate them in the next maintenance window?</p>
      <p class="bubble__meta"><span class="bubble__who">You</span><span>9:44 AM</span></p>
    </div>
  </article>
</div>
<div class="chatbox">
  <button class="iconbtn iconbtn--sm" type="button" aria-label="Attach a file"><i class="ri-attachment-2" aria-hidden="true"></i></button>
  <textarea class="chatbox__in" rows="1" aria-label="Message Kiara" placeholder="Message Kiara"></textarea>
  <button class="chatbox__send" type="button" aria-label="Send" disabled><i class="ri-send-plane-2-fill" aria-hidden="true"></i></button>
</div>
```
