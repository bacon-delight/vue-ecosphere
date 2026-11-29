# LeaderRow

The compact row a rail is made of: position, avatar, a name with one line of why it is here, and its state.

The position column is a fixed 20px so names align whether the rank is 1 or 12, and `lbr--top` puts the leader's numeral in `--accent` — the only thing distinguishing first place, because a whole highlighted row in a list of ten says less than one coloured numeral. Drop `lbr__p` entirely when the list is not ranked.

`lbr__h` is the row's justification: *why this row is in this list*. "Grade 9-B · 98.4%" earns its place; "Grade 9-B" does not. Keep it to one line — it truncates rather than wraps, and a rail is not where anyone reads two lines.

`lbrl` turns the whole row into a `<button>` without inheriting button chrome, for a rail that selects what the body shows. Selected takes `--brand-violet-tint`, the system's selection fill. For rows carrying several columns of data, or sortable ones, use `ListRow` or `Table` instead.
