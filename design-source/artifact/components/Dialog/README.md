# Dialog

The centred modal: a title with one line of what it is for, a scrolling body, and a footer whose last button commits.

The panel is `--r-xl` on `--el-modal` over a blurred `dlgscrim`, capped at 560px and at the viewport height minus 72px, so a long body scrolls inside the dialog rather than growing it off-screen. Add `is-open` — or `[data-open]` — to both the scrim and the panel to show them.

Say what will happen in the committing button — "Add destination", "Create class", "Delete destination" — never "OK". A destructive dialog puts `btn--danger` in that position and nothing else filled, and its `dlg__s` says what is lost and that it cannot be undone. `dlg__f--end` drops the left-hand note when there is nothing to qualify.

Three things arrived with the Campus import. `dlg--wide` widens the panel to 720px for a form that needs two columns. The footer sits on `--surface-sunken` with the panel's bottom radius, so the actions read as a band rather than as more form, and `sp` is the spacer that pushes the confirming action to the end. `dlgrow` is the hairline-separated row for a list of sub-records inside the body — the sections being created with a class, the rooms in a block — with `dlgrow__n` for the name and `dlgrow__h` for its one line of state.

The import's element names are aliased, so its markup drops in unchanged: `dscrim` for `dlgscrim`, `dlg__b` for `dlg__body`, `dlg__note` for `dlg__n`, and `[data-open]` wherever `is-open` appears.

Use `ComposeModal` for long-form composition and `Drawer` for a record you read beside the list rather than instead of it.
