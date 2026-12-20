<script setup lang="ts">
import { ref } from "vue";
import { EcoTimetable, type TimetableEvent, type TimetableRow, type TimetableSubject } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const days = [
	{ label: "Mon", date: 14, today: true },
	{ label: "Tue", date: 15 },
	{ label: "Wed", date: 16 },
	{ label: "Thu", date: 17 },
	{ label: "Fri", date: 18 },
	{ label: "Sat", date: 19 },
];

const rows: TimetableRow[] = [
	{ label: "P1 · 8:00", start: "8:00", end: "8:50" },
	{ label: "P2 · 8:50", start: "8:50", end: "9:40" },
	{ label: "P3 · 9:40", start: "9:40", end: "10:30" },
	{ label: "10:30", start: "10:30", end: "10:50", break: true },
	{ label: "P4 · 10:50", start: "10:50", end: "11:40" },
	{ label: "P5 · 11:40", start: "11:40", end: "12:30" },
	{ label: "P6 · 12:30", start: "12:30", end: "13:20" },
	{ label: "P7 · 13:20", start: "13:20", end: "14:10" },
];

const SUBJECTS: Record<string, { subject?: TimetableSubject; hint: string }> = {
	Mathematics: { subject: 1, hint: "R. Menon · 9B-Home" },
	Physics: { subject: 2, hint: "S. Gupta · Lab 201" },
	English: { subject: 3, hint: "P. Nair · 9B-Home" },
	Biology: { subject: 4, hint: "A. Desai · Lab 112" },
	"Social science": { subject: 5, hint: "F. Qureshi · 9B-Home" },
	Chemistry: { subject: 6, hint: "K. Iyer · Lab 204" },
	Games: { hint: "Ground" },
};

// [row, subject, flags] per day — the artifact's sample week.
type Cell = [number, string, ("warn" | "crit" | "now")?];
const week: Cell[][] = [
	[[0, "Mathematics"], [1, "English"], [2, "Physics", "now"], [4, "Chemistry", "crit"], [5, "Social science"], [6, "Biology"], [7, "Games"]],
	[[0, "English"], [1, "Physics"], [4, "Social science"], [6, "Games"], [7, "Mathematics"]],
	[[0, "Physics"], [2, "Chemistry"], [4, "Biology"], [5, "Games"], [6, "Mathematics", "warn"], [7, "English"]],
	[[1, "Chemistry"], [2, "Social science"], [4, "Games"], [5, "Mathematics"], [6, "English"], [7, "Physics"]],
	[[0, "Chemistry"], [1, "Social science"], [2, "Biology"], [4, "Mathematics"], [5, "English"], [6, "Physics"]],
	[[0, "Social science"], [1, "Biology"], [2, "Games"], [4, "English"], [5, "Physics"], [7, "Chemistry"]],
];

const events: TimetableEvent[] = week.flatMap((cells, day) =>
	cells.map(([row, title, flag]) => ({
		day,
		start: rows[row].start,
		end: rows[row].end,
		title,
		...SUBJECTS[title],
		warn: flag === "warn",
		crit: flag === "crit",
		now: flag === "now",
	})),
);

const slots = [{ day: 1, start: "11:40", end: "12:30" }];
const picked = ref("");

const code = `<EcoTimetable
  card
  :days="days"
  :rows="rows"
  :events="events"
  :slots="[{ day: 1, start: '11:40', end: '12:30' }]"
  :now="{ day: 0, time: '9:52' }"
  :subjects="['Mathematics', 'Physics', 'English', 'Biology', 'Social science', 'Chemistry']"
  @select="open"
  @slot="assign"
/>

// rows: one 56px row per period; a break is a band across every day
[
  { label: "P1 · 8:00", start: "8:00", end: "8:50" },
  …
  { label: "10:30", start: "10:30", end: "10:50", break: true },
  …
]
// events: placed by start and end, coloured by subject
[
  { day: 0, start: "8:00", end: "8:50", title: "Mathematics", hint: "R. Menon · 9B-Home", subject: 1 },
  { day: 0, start: "9:40", end: "10:30", title: "Physics", hint: "S. Gupta · Lab 201", subject: 2, now: true },
  { day: 0, start: "10:50", end: "11:40", title: "Chemistry", hint: "K. Iyer · Lab 204", subject: 6, crit: true },
  { day: 2, start: "12:30", end: "13:20", title: "Mathematics", hint: "R. Menon · 9B-Home", subject: 1, warn: true },
  …
]`;
const codeReact = `<EcoTimetable
  card
  days={days}
  rows={rows}
  events={events}
  slots={[{ day: 1, start: "11:40", end: "12:30" }]}
  now={{ day: 0, time: "9:52" }}
  subjects={["Mathematics", "Physics", "English", "Biology", "Social science", "Chemistry"]}
  onSelect={open}
  onSlot={assign}
/>

// rows: one 56px row per period; a break is a band across every day
[
  { label: "P1 · 8:00", start: "8:00", end: "8:50" },
  …
  { label: "10:30", start: "10:30", end: "10:50", break: true },
  …
]
// events: placed by start and end, coloured by subject
[
  { day: 0, start: "8:00", end: "8:50", title: "Mathematics", hint: "R. Menon · 9B-Home", subject: 1 },
  { day: 0, start: "9:40", end: "10:30", title: "Physics", hint: "S. Gupta · Lab 201", subject: 2, now: true },
  { day: 0, start: "10:50", end: "11:40", title: "Chemistry", hint: "K. Iyer · Lab 204", subject: 6, crit: true },
  { day: 2, start: "12:30", end: "13:20", title: "Mathematics", hint: "R. Menon · 9B-Home", subject: 1, warn: true },
  …
]`;

const double = `<EcoTimetable
  card
  :days="[{ label: 'Mon', date: 14 }, { label: 'Tue', date: 15 }]"
  :rows="rows"
  :events="[
    { day: 0, start: '8:00', end: '9:40', title: 'Chemistry practical', hint: 'K. Iyer · Lab 204', subject: 6 },
    { day: 1, start: '9:15', end: '10:30', title: 'Physics', hint: 'S. Gupta · Lab 201', subject: 2 },
  ]"
/>`;
const doubleReact = `<EcoTimetable
  card
  days={[{ label: "Mon", date: 14 }, { label: "Tue", date: 15 }]}
  rows={rows}
  events={[
    { day: 0, start: "8:00", end: "9:40", title: "Chemistry practical", hint: "K. Iyer · Lab 204", subject: 6 },
    { day: 1, start: "9:15", end: "10:30", title: "Physics", hint: "S. Gupta · Lab 201", subject: 2 },
  ]}
/>`;

const doubleEvents: TimetableEvent[] = [
	{ day: 0, start: "8:00", end: "9:40", title: "Chemistry practical", hint: "K. Iyer · Lab 204", subject: 6 },
	{ day: 1, start: "9:15", end: "10:30", title: "Physics", hint: "S. Gupta · Lab 201", subject: 2 },
];

const apiRows = [
	{ name: "days", type: "{ label, date?, today? }[]", description: "Day columns; today takes the tinted column and accent header." },
	{ name: "rows", type: "{ label?, start, end, break? }[]", description: "Periods top to bottom, one 56px row each (times as H:MM). A break row draws a ttbreak band across every day." },
	{ name: "events", type: "TimetableEvent[]", default: "[]", description: "{ day, start, end, title, hint?, subject? 1–6, warn?, crit?, now? }. Placed by time, so a double period is one element." },
	{ name: "slots", type: "{ day, start, end, label? }[]", default: "[]", description: "Empty periods as dashed targets (\"+ Free\")." },
	{ name: "now", type: "{ day, time } | null", default: "null", description: "The now-line: a 1px danger rule with a dot and the time, which never eats a click." },
	{ name: "subjects", type: "string[]", default: "[]", description: "Legend under the grid, in subj1…subj6 order." },
	{ name: "card", type: "boolean", default: "false", description: "Wrap the grid in the flush card (card › card__body card__body--flush, no padding) with the legend under the card, as the artifact lays it out." },
	{ name: "@select / @slot", type: "event", description: "An event or an empty slot was clicked." },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Timetable"
		summary="A week as a fixed time gutter plus one absolutely-positioned column per day."
		:components="['EcoTimetable']"
	>
		<DemoBlock
			title="A week, with today, the now-line, a free slot and two clashes"
			description="Colour is the subject, not the state. A clash is a glyph in the corner — warning for a soft clash, danger for one that cannot ship."
			:code="code"
			:react="codeReact"
			column
			canvas
		>
			<div>
				<EcoTimetable
					card
					:days="days"
					:rows="rows"
					:events="events"
					:slots="slots"
					:now="{ day: 0, time: '9:52' }"
					:subjects="['Mathematics', 'Physics', 'English', 'Biology', 'Social science', 'Chemistry']"
					@select="(e) => (picked = `${e.title}, ${days[e.day].label} ${e.start}`)"
					@slot="(s) => (picked = `Free slot, ${days[s.day].label} ${s.start}`)"
				/>
			</div>
			<p v-if="picked" class="caption" style="margin: 0; color: var(--text-secondary)">Selected: {{ picked }}</p>
		</DemoBlock>

		<DemoBlock
			title="Double periods and mid-period starts"
			description="An event spans as many rows as its times cover, and one that starts mid-period lands where it actually starts."
			:code="double"
			:react="doubleReact"
			column
			canvas
		>
			<EcoTimetable card :days="days.slice(0, 2).map((d) => ({ ...d, today: false }))" :rows="rows.slice(0, 3)" :events="doubleEvents" />
		</DemoBlock>

		<PropsTable :rows="apiRows" />
	</DocPage>
</template>
