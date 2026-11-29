# Checkbox

A labelled on/off choice: the `cbox` box inside a `checkbox` label, with an optional hint, plus `checkgroup` for a set of related choices under one legend.

You provide the label, the checked state and what changes when it toggles. The component provides the box (checked, indeterminate, disabled, invalid, focus), the label's alignment and the group's spacing. The input stays a native `<input type="checkbox">`, so the keyboard, the form value and the screen-reader name work without extra code.

Markup. Wrap the input and its text in `label.checkbox` so the whole line toggles the box. A second line goes in `checkbox__h` inside `checkbox__b`. Group related boxes in `fieldset.checkgroup` with a `legend.field__l`. Use `checkgroup--row` to lay out short options side by side. Errors go once, under the group, as `field__err`, with `aria-invalid="true"` on each box in the group.

States:

- **Indeterminate.** Set the `indeterminate` property from script on a parent box whose children are partly checked, such as select-all in a table header. It is not an attribute.
- **Disabled.** Use `disabled` on the input; the label fades with it. Say why in the hint, because a disabled box with no reason reads as broken.
- **Invalid.** Set `aria-invalid="true"` on the box and give one message for the group, not one per box.

Write the label as the thing that becomes true when checked ("Email me when a request is assigned"), never as a question or a negative ("Don't email me"). A checkbox changes a setting that is saved with the rest of the form. For a change that takes effect the moment it is clicked, use a switch-style toggle or a button. For one choice out of several, use radio buttons or a `Select`, never a group of checkboxes where only one may stay checked.
