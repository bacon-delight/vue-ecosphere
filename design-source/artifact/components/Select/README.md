# Select

A single choice from a list: the `selbtn` trigger opens a `menu--select` listbox under it, and the chosen value shows in the trigger.

You provide the options, the chosen value, the label and what happens on change. The component provides the trigger in every state, the listbox and its option states. Wire the behaviour with your framework's listbox primitive (Reka `Select`, Radix `Select`, Headless UI `Listbox`, or the ARIA combobox pattern by hand): the classes style the parts such a primitive renders and do not open anything on their own.

Markup. Wrap the trigger and the list in `select` so the list can sit under the trigger at its full width. The trigger is a `button` with `role="combobox"`, `aria-haspopup="listbox"`, `aria-expanded` and `aria-controls`. Put the chosen label in `selbtn__v`, which truncates with an ellipsis instead of pushing the chevron out. Each option is `menu__opt` with `role="option"` and `aria-selected`. The `menu__dot` after the label marks the chosen option, and `is-hi` (or the `data-highlighted` attribute most primitives set) marks the option the keyboard is on. Disable an option with `aria-disabled="true"` and keep it in the list, with a `menu__n` that says why.

States:

- **Placeholder.** Put `data-placeholder` on the trigger while nothing is chosen. The text goes muted, and it should say what to choose ("Choose a region"), not "Select…".
- **Disabled.** Use `disabled` on the trigger. Say why nearby, in `field__hint`.
- **Invalid.** Set `aria-invalid="true"` on the trigger and add a `field__err` under it. The border and focus ring turn to `--danger`.
- **Small.** `selbtn--sm` with `menu--sm` is 32px high, for toolbars, table headers and the rows-per-page control. Keep the 40px default inside forms so it lines up with `input`.

Use it when the options are known and fit in a short list. Past about ten options, the list scrolls inside `menu__list` (368px). Past about twenty, use a menu with `menu__find` search instead. For several choices, use a filter chip or a `checkgroup`, not a select. Where each option needs a count or a second line in the trigger, `SelectButton` opening a `Menu` is the better fit. Where the list is short, plain and genuinely one line per option, a native `<select class="pgsel">` is still fine.
