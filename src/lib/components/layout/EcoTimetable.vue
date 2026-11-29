<script setup lang="ts">
/**
 * Timetable — a week as a fixed time gutter plus one absolutely-positioned column per day.
 * Rows are 56px per period and an event is placed by its start and end time, so a double
 * period is one element and a lesson that starts mid-period lands where it starts.
 *
 * Colour is the subject, not the state (`subj1`…`subj6`). A clash is not a colour: it is a
 * glyph in the corner — warning for a soft clash, danger (`crit`) for one that cannot ship.
 * `slots` are empty periods as dashed targets; break rows become a band across every day;
 * the now-line is a 1px danger rule that never eats a click. Set `card` to wrap the grid in the
 * artifact's flush card, with the legend under the card (or put it in a flush `EcoCard` yourself).
 */
import { computed, h, type FunctionalComponent } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import type { TimetableDay, TimetableEvent, TimetableNow, TimetableRow, TimetableSlot } from "./types";

// Grid plus optional legend: extra attributes land on `.ttwrap`.
defineOptions({ name: "EcoTimetable", inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		days: TimetableDay[];
		/** The periods and breaks, top to bottom; each is one 56px row. */
		rows: TimetableRow[];
		events?: TimetableEvent[];
		slots?: TimetableSlot[];
		/** Draw the now-line. */
		now?: TimetableNow | null;
		/** Subject names for the legend under the grid, in `subj1`…`subj6` order. */
		subjects?: string[];
		/** Wrap the grid in a flush card (`card` › `card__body`), the legend sitting under the card. */
		card?: boolean;
	}>(),
	{ events: () => [], slots: () => [], now: null, subjects: () => [], card: false },
);

/** The artifact's `<div class="card"><div class="card__body" style="padding:0">`, or nothing. */
const CardShell: FunctionalComponent<{ on: boolean }> = (p, { slots }) =>
	p.on ? h("div", { class: "card" }, h("div", { class: "card__body", style: { padding: 0 } }, slots.default?.())) : slots.default?.();
CardShell.props = ["on"];

const emit = defineEmits<{
	select: [event: TimetableEvent];
	slot: [slot: TimetableSlot];
}>();

const ROW = 56;

function minutes(t: string): number {
	const [h, m] = t.split(":").map((n) => Number.parseInt(n, 10));
	return (h || 0) * 60 + (m || 0);
}

const spans = computed(() => props.rows.map((r) => ({ start: minutes(r.start), end: minutes(r.end) })));

/** Pixel offset of a time inside the grid; `end` resolves a boundary to the row it closes. */
function y(t: string, end = false): number {
	const v = minutes(t);
	const s = spans.value;
	if (!s.length) return 0;
	if (v <= s[0].start) return 0;
	for (let i = 0; i < s.length; i++) {
		const { start, end: stop } = s[i];
		const inside = end ? v > start && v <= stop : v >= start && v < stop;
		if (inside) return i * ROW + ((v - start) / Math.max(stop - start, 1)) * ROW;
		// A gap between rows: snap to the next row's top.
		const nxt = s[i + 1];
		if (nxt && v >= stop && v < nxt.start) return (i + 1) * ROW;
	}
	return s.length * ROW;
}

/** Events and slots sit 2px inside their rows (top + 2, height − 4). */
function box(start: string, end: string) {
	const top = y(start);
	const bottom = y(end, true);
	return { top: `${Math.round(top + 2)}px`, height: `${Math.max(Math.round(bottom - top - 4), 16)}px` };
}

const breaks = computed(() =>
	props.rows.flatMap((r, i) => (r.break ? [{ key: i, top: `${i * ROW + 2}px`, label: typeof r.break === "string" ? r.break : "Break" }] : [])),
);

const cols = computed(() =>
	props.days.map((_, d) => ({
		events: props.events.filter((e) => e.day === d).map((e) => ({ e, style: box(e.start, e.end) })),
		slots: props.slots.filter((s) => s.day === d).map((s) => ({ s, style: box(s.start, s.end) })),
	})),
);

const nowTop = computed(() => (props.now ? `${Math.round(y(props.now.time))}px` : ""));
const gridCols = computed(() => ({ gridTemplateColumns: `repeat(${props.days.length},minmax(0,1fr))` }));

function evtClass(e: TimetableEvent) {
	return [e.subject ? `subj${e.subject}` : "", { "is-warn": e.warn || e.crit, "evt--crit": e.crit, "is-now": e.now }];
}
</script>

<template>
	<CardShell :on="card">
			<div class="ttwrap" v-bind="$attrs">
				<div class="tt">
					<div class="tt__corner"></div>
					<div class="tt__days" :style="gridCols">
						<div v-for="(d, i) in days" :key="i" class="tt__day" :class="{ 'is-today': d.today }">
							<span v-if="d.date != null" class="tt__dnum">{{ d.date }}</span>
							<span class="tt__dlab">{{ d.label }}</span>
						</div>
					</div>
					<div class="tt__times">
						<div v-for="(r, i) in rows" :key="i" class="tt__time">{{ r.label ?? r.start }}</div>
					</div>
					<div class="tt__cols" :style="gridCols">
						<div v-for="(c, d) in cols" :key="d" class="tt__col" :class="{ 'is-today': days[d]?.today }">
							<div v-if="now && now.day === d" class="tt__now" :style="{ top: nowTop }">
								<span class="tt__nowdot"></span><span class="tt__nowlab">{{ now.time }}</span>
							</div>
							<div v-for="(_, i) in rows" :key="`hr${i}`" class="tt__hr"></div>
							<div v-for="b in breaks" :key="`b${b.key}`" class="ttbreak" :style="{ top: b.top }">{{ b.label }}</div>
							<button
								v-for="({ e, style }, i) in c.events"
								:key="e.id ?? `e${i}`"
								class="evt"
								:class="evtClass(e)"
								type="button"
								:style="style"
								@click="emit('select', e)"
							>
								<span class="evt__t">{{ e.title }}</span>
								<span v-if="e.hint" class="evt__h">{{ e.hint }}</span>
								<span v-if="e.warn || e.crit" class="evt__w"><EcoIcon name="alert-line" /><span class="sr">{{ e.crit ? "Clash" : "Possible clash" }}</span></span>
							</button>
							<button v-for="({ s, style }, i) in c.slots" :key="`s${i}`" class="slot" type="button" :style="style" @click="emit('slot', s)">
								{{ s.label ?? "+ Free" }}
							</button>
						</div>
					</div>
				</div>
			</div>
	</CardShell>
	<div v-if="subjects.length" class="legend legend--row">
		<div v-for="(s, i) in subjects" :key="s" class="legend__row">
			<span class="legend__sw" :style="{ color: `var(--sc-${i + 1})` }"></span><span class="legend__label">{{ s }}</span>
		</div>
	</div>
</template>
