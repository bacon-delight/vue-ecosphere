# NumberField

A figure you can edit: the `input--num` field, with optional steppers and a unit inside the box.

Give it `type="text"` with `inputmode="numeric"` rather than `type="number"` — the native spinner does not match `stepper__b`, and a wheel over a number input changes the value by accident. You provide the label, the value, and the bounds in a `field__hint`; the field provides tabular figures in `--font-num`, so a column of them lines up.

Use the steppers only where a person nudges the value (seats, retries, a timeout) — for a figure they type in full, leave them off and keep the box plain. Put the unit in `input__unit` inside the box, never in the label: the label says what the number is, the unit says what it is measured in. Disable a stepper at the end of its range instead of letting it do nothing, and pair the range with a hint so the limit is known before the field refuses it.
