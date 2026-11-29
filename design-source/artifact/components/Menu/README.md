# Menu

A popup list anchored to the control that opened it: actions, a checklist, a single choice with a tick, or a long checklist that scrolls under a fixed footer.

You provide the entries, what each does, and the control that opens the menu. The component provides the surface, the entry states, the separators, the search line, the header and the footer. Opening, focus, arrow keys, Escape and closing on an outside click come from your framework's dropdown-menu primitive; the classes style the parts it renders. `menu.is-open` shows the menu, and `menu--right` aligns it to the trigger's right edge.

Choose the entry role by what the entry does:

- **Actions** (`menuitem`) run something and close the menu. Lead with an icon only when every entry has one. Put a destructive action last, after `menu__sep`, as `menu__opt--danger`.
- **Checklist** (`menuitemcheckbox` with `aria-checked`, a `check` box and `on` when checked) toggles without closing, so several entries can change in one visit.
- **Single choice** (`menuitemradio`, or a `tick` and `on`) marks the current value and closes on choosing.

**Long lists.** A `menu__list` shows ten entries before it scrolls (368px). Past ten, add `menu__find` above it so the reader can type. When a checklist has a setting that must stay in reach while it scrolls, use `menu--scroll`: the entries go in `menu__scroll`, which scrolls within the height the screen has, and the setting goes in `menu__foot` under it. A table's column chooser, with "Compact rows" in the footer, is the reference case.

Keep labels to the action or the value ("Archive", "Compact rows"), never a sentence. A menu is never the only way to reach something the page needs often, because its entries are invisible until it opens.
