# QuestionItem

A question as it appears in a paper or in a marked script: number, question, marks, and what hangs off it.

The number column is a fixed 20px and everything beneath indents 32px to clear it, so the question, its mark scheme and its provenance all hang off one edge however long the numbering runs. Marks sit at the end of the top row in tabular figures, which is where someone totalling a paper looks.

Underneath goes one of two things. `qitem__f` carries `cite` chips — where the question came from, by book, chapter and past paper. That is the difference between a generated paper a teacher will sign and one they will re-derive themselves; an unattributed question is a question they have to verify. Or the footer carries `Checklist` steps as the mark scheme, one per criterion with the marks awarded, which is the same component doing the same job on the marking side.

Keep the question itself in a `<p>` with `text-wrap:pretty` — it is prose, often long, and it should not be allowed to leave one word on the last line of a five-mark question.
