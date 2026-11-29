# Masthead

The institution's name where a topbar would be, tall at rest and tightening into a navbar as the page scrolls.

An ERP belongs to one school, and the school's name is the piece of context that never changes — so it takes the place of the topbar rather than sitting beside it. At rest the masthead carries an eyebrow (year and term) over the name at 26px. Scrolling collapses the eyebrow, closes the padding and drops the name to 16px.

The tightening is a scroll timeline, not a scroll listener: four `@keyframes` driven by `animation-timeline:scroll(root)` over the first 96px. It costs no JavaScript and cannot desync from the scroll position the way a class toggle can. A browser without scroll-driven animation keeps the masthead open, which is the right fallback — a tall header wastes space, it does not break.

Put the year and term in `mast__eyebrow` and nothing else: it is the first thing to disappear, so anything you need at all times belongs elsewhere. The name truncates with an ellipsis rather than wrapping, because a two-line school name would fight the tightening. Page-level titles and actions belong in `PageHeader`, below the masthead and inside the scroll.
