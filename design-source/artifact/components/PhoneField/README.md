# PhoneField

A dial code and a number in one box: a `phonefield__cc` menu trigger, a hairline, and a `--font-num` input.

You provide the dial code, the value and the menu of codes; the field provides the frame, the divider and one focus ring around the pair — they are one value, so they get one border and one ring.

Default the dial code from the account's country rather than making it the first thing a person has to set. Keep the number's own formatting as typed; do not reformat it under the cursor. On an invalid number, put `aria-invalid` on the `phonefield` itself so the whole box turns, and say in a `field__err` what a valid number looks like in that country — "invalid phone number" tells a person nothing they can act on.
