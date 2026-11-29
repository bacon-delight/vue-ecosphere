# AppShell

The frame every screen sits in: a fixed sidebar, a topbar, and the work area between them.

Copy the markup from the preview — `<aside class="sidebar">` beside `<div class="main">`, with `<header class="topbar">` and `<div class="work">` inside it. `work` is capped at `--content-max` with `--page-x` gutters, so a screen laid out inside it stays readable on a wide display without any layout of its own.

Collapse the sidebar by putting `data-rail` on `body`. That scope re-points `--sidebar-w` at `--sidebar-w-min`, hides the wordmark and the `nav-item__label`s, shows `sidebar__glyph`, and turns each item's `data-label` into a hover tooltip. It is a layout state, not a theme: no colour changes with it, and the rail is a real navigation mode rather than a degraded one.

The sidebar takes two things from the Campus import. `brand` is the lockup at the top — a 26px accent tile carrying one letter, then the product name with its qualifier in `--text-muted` — which replaces a wordmark that has to be redrawn per product. `navsec` is a section label between groups of nav items, set as an `eyebrow`: a sidebar that runs past about six items stops being scannable without them. Both disappear in the rail, where the tile alone still identifies the product.

Ecosphere ships no logo file. Set the lockup in type and put your own product name in that text.
