# Timetable

A week as a fixed time gutter plus one absolutely-positioned column per day.

Rows are 56px per period and an event is placed by `top` and `height`, so a double period is one element rather than two stacked ones and a lesson that starts mid-period lands where it actually starts. The day header and the time gutter are sticky, so they stay put while the grid scrolls sideways under them.

**Colour is the subject, not the state.** `subj1`…`subj6` each set three custom properties from one `--sc-n` family, so an event's dot, tint and border are a single decision and a seventh subject is one rule. The six are the score scale's blues and slates, so subjects differ in lightness and depth of blue rather than in hue, and the subject's name in `evt__t` is what identifies it. The dot before the title carries the colour at full strength, so the subject survives for a viewer who cannot separate the pale tints.

**A clash is not a colour.** It is a glyph in the corner of the event — `--warning` for a soft clash, `evt--crit` in `--danger` for one that cannot ship — because the tint is already spoken for by the subject, and because a conflict should be findable by scanning one shape rather than by comparing two shades.

`slot` is an empty period as a dashed target, which is what makes an unfilled timetable something you click rather than something you read. `ttbreak` is a non-teaching band across the row. The now-line is a 1px `--danger` rule with a dot and a tabular time, and it is `pointer-events:none`, so it never eats a click meant for the period underneath it.

This is renamed from the source design's `.cal`, which collides with the date picker's month grid — the one markup change an imported screen needs.
