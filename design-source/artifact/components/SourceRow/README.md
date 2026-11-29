# SourceRow

A document the system has ingested: a spine, the title, its extent, and whether it is indexed yet.

The 30×38 spine is deliberately not an icon. A stack of them reads as a shelf, and a shelf tells a teacher at a glance how much a generated paper is actually drawing on — which is the thing they want to know before they trust it. Give the spine `ph` for a source with no cover, or bind a colour or an image to it.

`src__h` carries the extent — pages, chapters, question count — in tabular figures, because these get compared down the column. The badge carries the only state that matters: indexed, indexing, or not uploaded. A source that is not indexed cannot contribute, and saying so here saves explaining an empty result later.

For a general file or attachment row, use `ListRow`. This one is for sources a system reasons over.
