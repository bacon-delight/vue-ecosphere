# Textarea

The multi-line field: `textarea` in three heights, with an optional counter in a `field__foot` beneath it.

You provide the label, the value and the limit; the field provides the well, 1.6 line spacing and vertical resize. It resizes down the page only — horizontal resize breaks the grid the field sits in.

Size it for the answer you expect: `textarea--sm` for a sentence, the default for a paragraph, `textarea--lg` for a handover note. Show a `charcount` only where a real limit exists, and turn it `is-over` at the limit, with the fix in a `field__err` beside it — a counter that only ever counts up is decoration. A hint and an error never stack: the error replaces the hint.
