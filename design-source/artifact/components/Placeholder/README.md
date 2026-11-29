# Placeholder

A hatch for space that is empty, and the captioned viewport a scanned page sits in.

`ph` is a 135° repeating gradient, not a grey box, and the distinction is the point: a hatch reads as *nothing is here*, a grey box reads as *something is loading*. Use `Skeleton` for the second. Apply `ph` to whatever needs the fill — a book spine, an image slot, a scan viewport — rather than adding an element for it.

`scan` is the viewport itself: 300px minimum, with `scan__cap` anchored in the corner on an `--ink-plate` ground so white text clears 4.5:1 over whatever is underneath. Put the page and question in the caption. A marker looking at a cropped answer needs to know which sheet it came from, and the plate stays legible over a photographed page in a way a caption underneath does not.
