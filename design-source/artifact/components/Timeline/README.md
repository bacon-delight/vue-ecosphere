# Timeline

The Timeline showcase page from the standalone version (`components/Data/Timeline/Timeline.html`): plain HTML with the system’s classes — copy the markup.

## Evidence trail

`tl--trail` turns the timeline into an evidence trail: the stages a value passed through, from its source to where it is used, in order on a 2px rail, each with a heading and status badge, a body and a link to that stage's source.

You provide the stages in order (source first), each stage's status, its evidence and where its link goes. The modifier provides the rail, the dot at each stage, the heading row, the body spacing and room for a `kv` list and a link. It reuses the timeline's `tl__sub`, `tl__dot`, `tl__st`, `tl__sh` and `tl__d`, and adds only `tl__top` for the heading row.

Markup. Use `ol.tl.tl--trail` with an `aria-label` that names what is being traced ("Evidence for the price of …"). Each stage is `li.tl__sub` containing:

- `tl__dot` with `aria-hidden="true"`;
- `tl__top`, holding the stage name as a heading, `h3.tl__st` or whatever level fits the page, and a `badge`;
- optionally `tl__sh`, a meta line such as file, page and row, separated by `<i aria-hidden="true"></i>` as elsewhere in the timeline;
- `tl__d` paragraphs for the evidence. In a trail they are not clamped to two lines;
- optionally `dl.kv` for the values found at that stage;
- `a.link` with a trailing `ri-arrow-right-up-line` (`aria-hidden="true"`) that opens the source.

Status badges. `badge--neutral` for a plain source ("Source page"), `badge--success` when the stage was checked and matches, `badge--warning` for a difference inside tolerance or one that needs a look, `badge--danger` for a mismatch, `badge--accent` for the stage that is live now ("Published"), and `badge--quiet` for "Not assessed".

When a stage was not assessed, say why in `tl__d`. If you list nearby values for context, say in the same place that they were not checked and are left out of any totals. When a stage has nothing to open, leave the link out rather than showing a disabled one.

The rail is `--border-strong` and runs the full height of every stage, the last included, so each stage's evidence reads as part of the trail. Unlike the grouped timeline, where the first entry is the latest and its dot is filled with `--accent`, every dot in a trail is the same hollow ring: order here is cause and effect, not recency.

Use it to answer "where did this number come from?" for one value, in a detail page or drawer. Do not use it for dated events (use the grouped timeline above) or for the progress of a running job (use ProgressSteps).

Accessibility. The ordered list carries the sequence, and the stage headings let screen-reader users jump from stage to stage. Write link text that names the destination ("Open the source page", "View the price list"), never a bare "View". The arrow is decorative. If a link opens a new tab, say so in its text or in a `.sr` span.
