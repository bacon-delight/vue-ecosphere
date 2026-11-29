# ProgressSteps

The ordered steps of a long-running job, each with a state marker and a state badge, where only the current step carries its description and live counts; `steps--h` lays the same list out as a compact numbered row for a multi-step form.

You provide the steps in order, each step's state, the current step's description and counts, and an explanation when nothing is running. The component provides a marker for every state, the connector between markers, the heading row with its badge, the live block with an optional `bar`, the explanatory note and the footnote. It does not poll or work anything out: derive each state from what the job actually recorded (see the rules below) and re-render as updates arrive.

Markup. `div.steps` holds an optional `steps__note`, the `ol.steps__list` and an optional `steps__foot`. Name the list with `aria-label`, or with `aria-labelledby` pointing at the visible heading. Each step is `li.steps__item` containing:

- `steps__mk`, the marker, with `aria-hidden="true"` and a RemixIcon for the state inside it;
- `steps__b`, holding `steps__top` (the title `steps__t` and a `badge`) and, on the current step only, the description `steps__d` and the live block `steps__live`.

States. Each one is a modifier on `steps__item`, an icon in the marker and a badge:

- **Complete.** `steps__item--done`, `ri-check-line` on `--success-tint`, `badge--neutral` "Complete". The connector below a complete step turns green.
- **Active.** `aria-current="step"`, `ri-loader-4-line` on `--accent` with an `--accent-tint` halo, `badge--accent` "In progress". The loader turns slowly and stands still under `prefers-reduced-motion`.
- **Upcoming.** No modifier: an empty ring, `badge--neutral` "Upcoming", and the title in `--text-secondary`.
- **Stopped.** `steps__item--stopped`, `ri-close-line` on `--danger-tint`, `badge--danger` "Stopped here".
- **Waiting to retry.** `steps__item--retry`, `ri-restart-line` in a `--warning` ring, `badge--warning` "Waiting to retry".
- **Last reported.** `steps__item--stale`, `ri-time-line` in a dashed ring, `badge--neutral` "Last reported". Use it when updates have stopped arriving and the counts shown may be out of date.
- **Unknown.** `steps__item--unknown`, `ri-question-line` in a dashed ring, `badge--quiet` "Not recorded".

Stopped, waiting to retry and last reported are still the current step. Keep `aria-current="step"`, the description and the counts on them; the modifier only swaps the accent marker for its own, so nothing looks active unless work is actually happening.

The live block. `steps__live` carries `aria-live="polite"`. Keep it in the DOM while its step is current and change its text, rather than inserting a new block, so screen readers announce the change. Inside it:

- `steps__n`, the count, in `--font-num` ("312 of 480 rows read");
- an optional `bar` from Meter with `aria-hidden="true"`, because the count already says the same thing. Leave it plain while active or last reported, `bar--bad` when stopped and `bar--warn` while waiting to retry;
- `steps__x` lines for anything else the step reported: work restored from saved progress, what is being worked on now, or why it stopped.

Update the text when the count changes, not on every heartbeat, and no more often than every few seconds, or the region becomes noise.

Keep it honest:

- Mark a step complete only when it comes before the recorded step. Never infer completion from a percentage or from elapsed time.
- Draw the bar only from a real count (done of total). Never show a percentage, a finish time or time remaining that the job did not measure.
- When updates stop, switch the current step from active to last reported. Keep its counts and drop the "Working on" line.
- When the recorded stage does not map to a known step, mark every step unknown and say so in a note, with the last reported task. Do not turn the last message into a completed step.

Explanations. `steps__note` (an icon and a sentence on `--surface-sunken`) sits above the list and explains what the markers cannot:

- **Queued, never started.** "Waiting for a worker to start." Every step is upcoming and none carries `aria-current`.
- **Queued again after a person retried it.** "Any saved work is restored when the next attempt starts." Do not show restored counts the new attempt may not have.
- **Waiting to retry.** "Waiting to retry from the last recorded step. Saved progress is restored when the retry starts." The step it stopped at keeps `steps__item--retry` and its counts.
- **Unknown.** "Step progress was not recorded for this run. Last reported task: …", with the task in `b`.

Put `steps__foot` under the list to say what the counts cover ("Counts describe the current step. Earlier steps are inferred from the recorded stage, and no finish time is estimated."), or, once finished, when it finished.

Horizontal. `steps--h` lays the list out in a row for a multi-step form or wizard: numbered markers, a check for complete steps (`steps__item--done`), the accent marker for the current step (`aria-current="step"`) and a number in an empty ring for upcoming steps. It has no badges, descriptions or live block. Wrap it in `nav` with an `aria-label`. Make each complete step a `steps__lnk` link to that step's own URL, so a person can go back to it, and add `<span class="sr"> (complete)</span>` inside the link because the check mark is hidden from assistive technology. Leave upcoming steps as plain text unless the form genuinely lets people skip ahead. Titles wrap to a second line when space runs short, and below 640px only the current title shows; the others stay available to screen readers. Keep titles to two or three words.

Use the vertical list for a job that runs for minutes or longer in named stages and that people come back to check, typically in a drawer or detail page. Use the horizontal row for a form split over three to seven steps. Do not use either for one quick action (use the button's busy state or a toast), for a single proportion (use Meter), for a history of dated events (use Timeline), or for sections a person can visit in any order (use Tabs).

Accessibility. The ordered list conveys position, so the numbers and markers are `aria-hidden`. The badge states each step's condition in words, so colour is never the only signal, and marker icons keep 3:1 against their ground. `aria-current="step"` marks the current step, as WAI-ARIA defines it for a step indicator. The live block is a polite live region; nothing in the vertical list takes focus. In the horizontal row, the links are ordinary links in a `nav` landmark and take the system focus ring.
