# Stylesheet build

`_ds_bundle.annotated.css` is the **source**: every rule with the authors' rationale in comments.
`_ds_bundle.css` is the **shipped** stylesheet that `styles.css` imports — the annotated source with
comments stripped and rules no component references removed. It is about half the size.

Why this split exists: the annotated file is 167 KB and half of it is comments. Shipping the compact
file keeps the loaded stylesheet small. (It is *not* a fix for anything — see the failure mode below,
which is what actually broke the library.)

## The failure mode this library already hit once

A single rule lost its closing brace:

    .chip__x::before{content:"";position:absolute;     ← never closed
    .btn--sm::before,
    .chip__lbl::before{...}

That rule sat inside `@media (max-width:1023px)`. The unclosed block absorbed the media block's own
`}`, so the media block ran on for 968 more lines and swallowed **253 rules** — including
`.taskrow`, `.taskrow__b`, `.taskrow__act`, `.rowitem__act`, `.hero__main`, `.hero__count`,
`.hero__n`, `.btn--danger`, `.badge--danger` and `.badge--notification`. Every one of those became
dead at any viewport ≥1024px: colours and radii still applied (those rules sit earlier) while all
layout collapsed to block flow.

Two checks failed to catch it, and both failures are instructive:

- **Brace balance was 0.** One `}` went missing and a later stray `}` absorbed it, so the file
  balanced while the nesting was wrong. Counting braces proves nothing on its own.
- **Every preview ran at ~920px**, where `max-width:1023px` is satisfied and the swallowed rules
  applied normally. A "1280px" test page that puts a wide `div` inside a narrow viewport and
  `transform: scale()`s it is worthless here: media queries evaluate against the **viewport**, not
  the element. Use a real `<iframe width="1280">` — it gets its own viewport — which is what
  `Wide viewport check.html` does.

## Checks that actually catch it
1. Walk every `@media`/`@supports` block and record its open/close line. **No block should span
   more than ~30 lines.** A block spanning hundreds means a brace went missing upstream.
2. Collect the set of selectors that have a **top-level** rule. These must all be in it:
   `.taskrow` `.taskrow__b` `.taskrow__act` `.taskrows` `.rowitem` `.rowitem__act` `.rowgroup`
   `.hero__main` `.hero__count` `.hero__n` `.hero__line` `.notice` `.notice__a` `.btn--danger`
   `.badge--danger` `.badge--notification` `.display-1` `.num` `.toast__b` `.listrow`
   `.search__ico` `.finder__ico`.
3. Scan for a line that opens `{` with declarations, has no `}`, and is followed by something that
   parses as a new selector — that is the corruption in step 1, at its source.
4. Confirm computed styles in a **real** ≥1024px viewport, not a scaled element.

## To change a rule
1. Edit `_ds_bundle.annotated.css` — keep the comment that explains the decision.
2. Regenerate `_ds_bundle.css`: strip `/* … */`, drop blank lines, drop top-level rules whose
   selectors reference no class any component card uses. Never strip inside `@media` blocks.
3. Check before shipping: brace balance is zero, and these all survive —
   `.taskrows` `.taskrow` `.taskrow__b` `.taskrow__act` `.rowitem` `.rowitem__act` `.rowgroup`
   `.hero__main` `.hero__line` `.notice` `.notice__a` `.display-1` `.num` `.toast__b` `.listrow`
   `.search__ico` `.finder__ico` `.dot1` `.dot6` `.chip__n`.

Utilities that no card demonstrates but consumers need (`num--xl`, `display-2`, `dot2`…`dot6`,
`btn--onfill`, `toasts`, and friends) are kept explicitly — a rule being unused by a preview card is
not evidence it is dead.
