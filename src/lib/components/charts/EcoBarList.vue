<script setup lang="ts">
/**
 * BarList — a ranked list of named values: a two-line label, the value, its share of the total
 * and Meter's bar scaled to the largest item. A real `ol`, because the order is the ranking.
 * `limit` shows the top N with a "Show all" disclosure; `scaleMax` scales two related groups
 * (increases and decreases) to one largest absolute change. Bars are `aria-hidden`: the value and
 * the share are always in the row as text. An item's `href` makes its name a link; its `to` routes
 * through vue-router's RouterLink when the app has it installed.
 */
import { computed, getCurrentInstance, resolveComponent, type Component } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import type { BarListItem, ChartFormat } from "./types";
import { defaultFormat } from "./utils";

defineOptions({ name: "EcoBarList" });

const props = withDefaults(
	defineProps<{
		/** Rows in rank order. */
		items: BarListItem[];
		/** Group title (`h4.barlist__t`), for two related rankings. */
		title?: string;
		/** Show the top N and a "Show all" button. */
		limit?: number;
		/** What the rows are, for the footer caption: "product lines". */
		noun?: string;
		/** The whole the shares are of (including rows the list does not show). Default: the sum. */
		total?: number;
		/** Print the share column. Leave it off where a share means nothing, as with changes. */
		showShare?: boolean;
		/** Scale bars to this instead of the largest item (share one scale across groups). */
		scaleMax?: number;
		valueFormat?: ChartFormat;
		/** Text when there are no rows: "No sales recorded for this store in May." */
		emptyText?: string;
	}>(),
	{ noun: "items", showShare: true, emptyText: "Nothing recorded yet." },
);

/** Whether every row is shown (`v-model:expanded`). */
const expanded = defineModel<boolean>("expanded", { default: false });

const listId = useEcoId("barlist");
const fmt = computed(() => props.valueFormat ?? defaultFormat);
const sum = computed(() => props.total ?? props.items.reduce((t, it) => t + Math.max(0, it.value), 0));
const largest = computed(() => props.scaleMax ?? Math.max(0, ...props.items.map((it) => Math.abs(it.value))));

const trim = (n: number) => String(Number(n.toFixed(1)));

// Resolve RouterLink only when the app registered it, so the package never needs vue-router.
const instance = getCurrentInstance();
const routerLink = computed<Component | null>(() =>
	instance?.appContext.components.RouterLink ? (resolveComponent("RouterLink") as Component) : null,
);

const rows = computed(() =>
	props.items.map((it, i) => {
		const width = largest.value > 0 ? (Math.abs(it.value) / largest.value) * 100 : 0;
		let share: string | undefined;
		if (props.showShare) {
			if (typeof it.share === "string") share = it.share;
			else if (typeof it.share === "number") share = `${it.share.toFixed(1)}%`;
			else if (sum.value > 0) share = `${((it.value / sum.value) * 100).toFixed(1)}%`;
		}
		return {
			...it,
			key: `${i}-${it.name}`,
			display: it.display ?? fmt.value(it.value),
			share,
			/** The name routes through RouterLink. */
			routed: it.to != null && !!routerLink.value,
			/** Plain href: `href`, or a string `to` when RouterLink is not available. */
			link: it.href ?? (typeof it.to === "string" ? it.to : undefined),
			width: `${trim(Math.min(100, width))}%`,
			hidden: props.limit !== undefined && !expanded.value && i >= props.limit,
		};
	}),
);

const hasMore = computed(() => props.limit !== undefined && props.items.length > props.limit);
</script>

<template>
	<div class="barlist">
		<h4 v-if="title" class="barlist__t">{{ title }}</h4>
		<p v-if="!items.length" class="barlist__empty">{{ emptyText }}</p>
		<template v-else>
			<ol :id="listId" class="barlist__list">
				<li v-for="r in rows" :key="r.key" class="barlist__row" :hidden="r.hidden">
					<span class="barlist__b">
						<component :is="routerLink" v-if="r.routed" v-slot="{ href: rHref, navigate, isExactActive }" :to="r.to" custom>
							<a class="barlist__n" :href="rHref" :aria-current="isExactActive ? 'page' : undefined" @click="navigate">{{ r.name }}</a>
						</component>
						<a v-else-if="r.link" class="barlist__n" :href="r.link">{{ r.name }}</a>
						<span v-else class="barlist__n">{{ r.name }}</span>
						<span v-if="r.detail" class="barlist__h">{{ r.detail }}</span>
					</span>
					<span class="barlist__v">{{ r.display }}</span>
					<span v-if="r.share" class="barlist__pct">{{ r.share }}</span>
					<span class="bar" aria-hidden="true"><span :style="`width:${r.width}`"></span></span>
				</li>
			</ol>
			<div v-if="hasMore" class="barlist__foot">
				<span class="caption">Top {{ limit }} of {{ items.length }} {{ noun }}</span>
				<button class="link" type="button" :aria-expanded="expanded" :aria-controls="listId" @click="expanded = !expanded">
					{{ expanded ? `Show top ${limit}` : `Show all ${items.length}` }}
				</button>
			</div>
		</template>
	</div>
</template>
