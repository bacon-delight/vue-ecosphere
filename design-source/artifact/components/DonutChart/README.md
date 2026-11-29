# DonutChart

A pie with its middle given back: the same part-to-whole reading, plus room for the total the slices add up to.

You provide the categories, their values and the figure for the hole; the chart provides the ring, the slot colours and the legend. The centre figure takes `--font-num` like every other number in the system, and it should be the total or the one ratio the ring is about — never a decoration.

Everything true of `PieChart` is true here: six slices at most, never for comparing close values, always a legend with numbers. The donut earns its hole only if you fill it with something worth reading. For a single ratio against a limit, this or a meter both work — pick the donut when the remainder matters as much as the used part.
