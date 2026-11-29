# Meter

One proportion, in the two shapes a dashboard needs: a 6px bar and a 92px ring.

Use the bar wherever the proportion is one column of many — inside a table cell, beside a label, down a list — and the ring where a single figure leads a card. Both are a filled arc over an unfilled track, and both take `--surface-sunken` for that track: the same "unfilled measure" grey the charts use behind a column, so a meter and a bar chart on the same page agree about what empty looks like.

The ring is one element. A `conic-gradient` supplies the arc and a `--surface` disc punches the middle out, so the value is a single custom property — `style="--v:91%"` — with no SVG, no arc maths and nothing to keep in sync. Put the figure in the `<b>`; at 92px it is legible and the ring is then self-labelling.

`--ok`, `--warn` and `--bad` colour the fill by state, not by value. Use them only where high and low genuinely mean good and bad: attendance at 61% is a warning, but 61% of the syllabus covered in October is not. Always pair a meter with its figure — a bar alone tells the reader the shape of a number they cannot read.
