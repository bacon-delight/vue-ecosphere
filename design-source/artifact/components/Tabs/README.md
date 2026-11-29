# Tabs

A row of views of one thing, with the active one underlined in `--accent`: page tabs across the top of a screen, or section tabs inside a card or a drawer.

You provide the tabs (label, optional icon and count), which one is active, and the content under them. The component provides the row, the active rule, the counts and the space between the row and the content (`tabpanel`).

**Links or tabs.** When each tab is a view someone might share, bookmark, refresh or return to with Back (a record's Summary, Vehicles and Billing), make each one a link: `nav.tabs` with `a.tab` and `aria-current="page"` on the active one, alongside `is-active`. Each view then has its own URL and the browser history does the rest. Use `role="tablist"` with `button.tab`, `aria-selected` and arrow-key movement only for tabs that switch content in place and are never worth a URL, such as inside a dialog.

Use `tabs--page` for the screen's main views. Its tabs size to their labels and start at the left. Plain `tabs` share the width equally and suit two to four short sections. A count goes in `tab__n`. A count that asks for attention, such as unread items, uses `badge--notification`, and only on the tab where acting on it is possible. An icon goes before the label, decorative, so the label alone must name the tab. Give either every tab an icon or none.

Put the content in `tabpanel` right after the row, so it keeps 16px clear of the rule. Keep tabs to one row. When the labels no longer fit, the views are too many for tabs: move some to a sidebar or a menu rather than wrapping or scrolling the row.
