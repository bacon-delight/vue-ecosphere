# EmailField

An email field: the `ifield` wrapper puts a mail glyph inside the box, and `type="email"` brings the right keyboard.

You provide the label, the value and the validation result; the field provides the glyph, the states and the error line. The glyph is inert and says what the box wants — it never becomes a button.

Validate on blur, not on every keystroke: an address is invalid for most of the time a person spends typing it. When it fails, say what is missing ("that address is missing a domain, like .com") rather than "invalid email". A disabled address needs the reason and the way round it in a `field__hint` — §6.22, the rule that a blocked control is always paired with the reason.
