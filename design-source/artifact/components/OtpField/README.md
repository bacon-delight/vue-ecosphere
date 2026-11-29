# OtpField

A one-time code, one box per digit, in four, five or six digits.

You provide the digit count and the destination the code went to; the field provides the boxes, the filled state and the figure face. The count is part of the design — a person should see how long the code is before they start typing, which is why this is not a single input.

Set `autocomplete="one-time-code"` and `inputmode="numeric"` so a phone offers the code from the message. Mark each entered digit `is-filled`, and put the whole group in `is-invalid` rather than marking one box: a wrong code is wrong as a whole. Say where the code was sent in a `field__hint`, masked, and always offer a way to send another — an expired code with no way forward is a dead end.
