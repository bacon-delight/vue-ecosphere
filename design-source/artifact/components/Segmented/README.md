# Segmented

A filter over one dimension where the options are few, exclusive, and worth seeing all at once.

Put the count inside the option — `Received 78`, not `Received` — and the control doubles as the summary of the collection it filters. That removes a whole row of figures from the page and means the number the reader wants is already next to the thing that would fetch it.

Use it up to about six options. Past that the control runs out of width before the list runs out of values, and a `Menu` or `FilterChips` is the honest answer. Options are mutually exclusive by construction; for several filters at once, reach for `FilterChips`.

`on--p`, `on--a` and `on--l` colour the *selected* option rather than the whole control — present in `--success`, absent in `--danger`, late in `--warning`. In a register the mark is the semantic axis, and a tinted control would drown the row of students underneath it. `seg--tight` narrows the padding for a segmented control that repeats down a column.
