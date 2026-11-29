# PlanCard

The guardian-facing price card: eyebrow, promise, price, what is included, and one action.

The price is the largest figure on the page — `--font-num` at 32px — with the period beside it in `--text-muted`, so "₹499" and "/ month" are not weighted the same. Give the card a promise rather than a feature as its title: "Practice that marks itself" is what is being bought; "Foundation tier" is what it is filed under, which is why that goes in the eyebrow.

`plan__f` is `margin-top:auto`, so the action sits on one baseline across cards of unequal length. A row of price cards whose buttons do not line up looks broken however good each card is, and the feature lists will never be the same length.

`plan--pick` marks the recommended plan with a 3px `--brand-violet-tint` ring — the system's selection colour — rather than a heavier border, so the emphasis does not change the card's size and break the row. Pair it with the one `btn--primary` in the set: the ring and the filled button should point at the same card, and there should be exactly one of each.

Lead every list after the first with "Everything in <previous>". Repeating the inherited features triples the reading and hides the actual difference.
