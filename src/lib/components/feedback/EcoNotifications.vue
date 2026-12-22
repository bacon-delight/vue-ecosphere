<script setup lang="ts">
/**
 * Notifications — the popover under the bell: a heading with "Mark all as read", a tab per
 * category, rows (`nrow`) grouped under section labels, and a footer link to the full list.
 * Opens from its own bell icon button (or the `trigger` slot), closes on Escape and outside click.
 */
import { computed, nextTick, ref } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useOutsideClick, useOpeningPress, useViewportFit } from "./overlay";
import type { EcoNotification, EcoNotificationTab } from "./types";

defineOptions({ name: "EcoNotifications" });

const props = withDefaults(
	defineProps<{
		items: EcoNotification[];
		/** One tab per category. Use the key `all` for the grouped overview. Omit for no tab row. */
		tabs?: EcoNotificationTab[];
		title?: string;
		markAllLabel?: string;
		/** Footer link label (emits `view-all`). Empty string hides the footer. */
		viewAllLabel?: string;
		/** Accessible name of the bell button. */
		bellLabel?: string;
	}>(),
	{ tabs: () => [], title: "Notifications", markAllLabel: "Mark all as read", viewAllLabel: "View all notifications", bellLabel: "Notifications" },
);

const open = defineModel<boolean>("open", { default: false });
/** Key of the selected tab. */
const tab = defineModel<string>("tab", { default: "all" });

const emit = defineEmits<{ select: [item: EcoNotification]; "mark-all": []; "view-all": [] }>();

const root = ref<HTMLElement | null>(null);
const panelEl = ref<HTMLElement | null>(null);
const bell = ref<HTMLElement | null>(null);
const baseId = useEcoId("notif");
const tabRefs = ref<HTMLElement[]>([]);

const ICONS: Record<NonNullable<EcoNotification["kind"]>, string> = {
	reply: "reply-line",
	fup: "time-line",
	err: "error-warning-line",
	sys: "settings-3-line",
};

const hasUnread = computed(() => props.items.some((n) => n.unread));

interface Group {
	heading?: string;
	rows: EcoNotification[];
}

/** Rows for a tab, grouped: by category on `all`, by `section` inside a category tab. */
function groups(key: string): Group[] {
	const rows = key === "all" || !props.tabs.length ? props.items : props.items.filter((n) => n.category === key);
	const by = key === "all" ? (n: EcoNotification) => n.category : (n: EcoNotification) => n.section;
	const out: Group[] = [];
	for (const n of rows) {
		const h = by(n);
		const last = out[out.length - 1];
		if (last && last.heading === h) last.rows.push(n);
		else out.push({ heading: h, rows: [n] });
	}
	return out;
}

function labelFor(key: string) {
	return props.tabs.find((t) => t.key === key)?.label ?? key;
}
/** On `all`, section headings are the category's tab label. */
function headingText(key: string, h?: string) {
	return key === "all" && h ? labelFor(h) : h;
}

const panels = computed(() => (props.tabs.length ? props.tabs.map((t) => t.key) : ["all"]));

function close(restore = true) {
	if (!open.value) return;
	open.value = false;
	if (restore) trigger()?.focus();
}
/** The opener: the default bell, or the element a `#trigger` slot bound `attrs` to. */
function trigger() {
	return bell.value ?? root.value?.querySelector<HTMLElement>(`[aria-controls="${baseId}-pop"]`) ?? null;
}
function toggle() {
	// Read the new state from a local: with `v-model:open` the model only changes once the parent
	// re-renders, so `open.value` still holds the old value here.
	const next = !open.value;
	open.value = next;
	if (next) nextTick(() => panelEl.value?.querySelector<HTMLElement>(".tab.is-active, .nrow")?.focus());
}

function onKeydown(e: KeyboardEvent) {
	if (e.key === "Escape") {
		e.preventDefault();
		e.stopPropagation();
		close();
	}
}

function onTabKeydown(e: KeyboardEvent, i: number) {
	const n = props.tabs.length;
	let j = -1;
	if (e.key === "ArrowRight") j = (i + 1) % n;
	else if (e.key === "ArrowLeft") j = (i - 1 + n) % n;
	else if (e.key === "Home") j = 0;
	else if (e.key === "End") j = n - 1;
	if (j < 0) return;
	e.preventDefault();
	tab.value = props.tabs[j].key;
	tabRefs.value[j]?.focus();
}

useOutsideClick(open, root, () => close(false));
useViewportFit(open, root);
useOpeningPress(open, root);

const bellAttrs = computed(() => ({
	"aria-haspopup": "dialog" as const,
	"aria-expanded": (open.value ? "true" : "false") as "true" | "false",
	"aria-controls": `${baseId}-pop`,
	onClick: toggle,
}));
</script>

<template>
	<div ref="root" class="topbar__pop" style="display: inline-block" @keydown="onKeydown">
		<slot name="trigger" :attrs="bellAttrs" :open="open" :toggle="toggle">
			<button ref="bell" class="iconbtn" type="button" :aria-label="bellLabel" v-bind="bellAttrs">
				<i class="ri-notification-3-line" aria-hidden="true"></i>
				<span v-if="hasUnread" class="iconbtn__dot" aria-hidden="true"></span>
			</button>
		</slot>
		<div :id="`${baseId}-pop`" ref="panelEl" class="notif" :class="{ 'is-open': open }" role="dialog" :aria-label="title">
			<div class="notif__head">
				<h2 class="notif__t">{{ title }}</h2>
				<button v-if="markAllLabel" class="link" type="button" @click="emit('mark-all')">{{ markAllLabel }}</button>
			</div>
			<div v-if="tabs.length" class="tabs" role="tablist" aria-label="Notification categories">
				<button
					v-for="(t, i) in tabs"
					:id="`${baseId}-${t.key}-t`"
					:key="t.key"
					ref="tabRefs"
					class="tab"
					:class="{ 'is-active': tab === t.key }"
					type="button"
					role="tab"
					:aria-selected="tab === t.key ? 'true' : 'false'"
					:aria-controls="`${baseId}-${t.key}`"
					:tabindex="tab === t.key ? 0 : -1"
					@click="tab = t.key"
					@keydown="onTabKeydown($event, i)"
				>
					{{ t.label }}<span v-if="t.count != null" class="tab__n">{{ t.count }}</span>
				</button>
			</div>
			<div class="notif__body">
				<div
					v-for="key in panels"
					:id="`${baseId}-${key}`"
					:key="key"
					class="notif__panel"
					:role="tabs.length ? 'tabpanel' : undefined"
					:aria-labelledby="tabs.length ? `${baseId}-${key}-t` : undefined"
					:hidden="tabs.length ? tab !== key : undefined"
				>
					<template v-for="(g, gi) in groups(key)" :key="gi">
						<p v-if="g.heading" class="notif__sec">{{ headingText(key, g.heading) }}</p>
						<button v-for="n in g.rows" :key="n.id" class="nrow" type="button" @click="emit('select', n)">
							<span class="nrow__ico" :class="`nrow__ico--${n.kind ?? 'sys'}`" aria-hidden="true">
								<EcoIcon :name="n.icon ?? ICONS[n.kind ?? 'sys']" />
							</span>
							<span class="nrow__b">
								<span class="nrow__t">{{ n.title }}</span>
								<span v-if="n.text" class="nrow__h">{{ n.text }}</span>
								<span v-if="n.date" class="nrow__d">{{ n.date }}</span>
							</span>
							<span v-if="n.unread" class="nrow__unread" role="img" aria-label="Unread"></span>
						</button>
					</template>
					<slot v-if="!groups(key).length" name="empty" :tab="key" />
				</div>
			</div>
			<div v-if="viewAllLabel" class="notif__foot">
				<button class="link" type="button" @click="emit('view-all')">
					{{ viewAllLabel }}
					<i class="arr ri-arrow-right-line" aria-hidden="true"></i>
				</button>
			</div>
		</div>
	</div>
</template>
