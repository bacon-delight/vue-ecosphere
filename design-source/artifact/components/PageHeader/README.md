# PageHeader

Eyebrow, title, one sentence of what the screen governs, and the actions on the same baseline.

`ptitle` is the display face at 25px; `psub` is capped at 64ch and set in `--text-secondary`. Use the subtitle to say what *depends* on this screen — which registers, which report card, which guardian view — because that is the question someone lands with, and it is the one thing the navigation cannot answer. Leave it off when the title is self-evident.

Actions sit in `pacts` and wrap rather than compress. Keep one `btn--primary` and let it be the act the screen exists for; everything else is `btn--secondary` or `btn--tertiary`. A scope control belongs here too, ahead of the buttons — see `CycleSelect`.

`page` is the column the header sits in: it takes the remaining width beside a sidebar and reserves 64px at the foot so the last card is never flush against the viewport.
