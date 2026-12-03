<script setup lang="ts">
/**
 * Pagination — paging for a table or a list: the range and total ("51–75 of 187"), an optional
 * rows-per-page or go-to-page control, and the page row. `bar` sits inside a table or card
 * footer, `row` under a list, `compact` is prev / position / next. At most seven page buttons,
 * the rest elided with `pg--gap`; prev and next disable at the ends rather than disappear.
 */
import { computed, ref, watch } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import type { EcoPaginationForm } from "./types";

defineOptions({ name: "EcoPagination" });

const props = withDefaults(
	defineProps<{
		/** Total number of items. */
		total: number;
		form?: EcoPaginationForm;
		/** Rows-per-page choices; shows the `pager__size` select when set. */
		pageSizes?: number[];
		/** Show the go-to-page field (`pager__jump`). */
		jump?: boolean;
		/** Text before the range, e.g. "Showing". */
		prefix?: string;
		sizeLabel?: string;
		jumpLabel?: string;
	}>(),
	{ form: "row", jump: false, sizeLabel: "Rows", jumpLabel: "Go to" },
);

/** Current page, 1-based. */
const page = defineModel<number>("page", { default: 1 });
/** Items per page. */
const pageSize = defineModel<number>("pageSize", { default: 25 });

const sizeId = useEcoId("pg-size");
const jumpId = useEcoId("pg-jump");

const pages = computed(() => Math.max(1, Math.ceil(props.total / Math.max(1, pageSize.value))));
const current = computed(() => Math.min(Math.max(1, page.value), pages.value));
const from = computed(() => (props.total === 0 ? 0 : (current.value - 1) * pageSize.value + 1));
const to = computed(() => Math.min(props.total, current.value * pageSize.value));

const fmt = (n: number) => n.toLocaleString("en-US");
const rangeText = computed(() => {
	const r = `${fmt(from.value)}–${fmt(to.value)} of ${fmt(props.total)}`;
	return props.prefix ? `${props.prefix} ${r}` : r;
});

/** Up to seven slots: numbers and `gap` markers. */
const slots = computed<(number | "gap")[]>(() => {
	const n = pages.value;
	const c = current.value;
	if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
	if (c <= 4) return [1, 2, 3, 4, 5, "gap", n];
	if (c >= n - 3) return [1, "gap", n - 4, n - 3, n - 2, n - 1, n];
	return [1, "gap", c - 1, c, c + 1, "gap", n];
});

function go(p: number) {
	const next = Math.min(Math.max(1, Math.round(p)), pages.value);
	if (next !== page.value) page.value = next;
}

/** Keep the first row the reader was looking at when the size changes. */
function setSize(e: Event) {
	const size = Number((e.target as HTMLSelectElement).value);
	const firstRow = (current.value - 1) * pageSize.value;
	pageSize.value = size;
	page.value = Math.floor(firstRow / size) + 1;
}

const jumpValue = ref(String(current.value));
watch(current, (v) => (jumpValue.value = String(v)));
function commitJump() {
	const n = Number.parseInt(jumpValue.value, 10);
	if (Number.isFinite(n)) go(n);
	jumpValue.value = String(current.value);
}

const classes = computed(() => ["pager", { "pager--bar": props.form === "bar", "pager--compact": props.form === "compact" }]);
</script>

<template>
	<div :class="classes">
		<template v-if="form !== 'compact'">
			<p class="pager__c"><slot name="count" :from="from" :to="to" :total="total" :page="current" :pages="pages">{{ rangeText }}</slot></p>
			<span v-if="pageSizes?.length" class="pager__size">
				<label :for="sizeId">{{ sizeLabel }}</label>
				<span class="pgsize">
					<select :id="sizeId" class="pgsel" @change="setSize">
						<option v-for="s in pageSizes" :key="s" :value="s" :selected="s === pageSize">{{ s }}</option>
					</select>
					<i class="pgsize__i ri-arrow-down-s-line" aria-hidden="true"></i>
				</span>
			</span>
			<span v-if="jump" class="pager__jump">
				<label :for="jumpId">{{ jumpLabel }}</label>
				<input
					:id="jumpId"
					v-model="jumpValue"
					class="input"
					type="text"
					inputmode="numeric"
					@keydown.enter.prevent="commitJump"
					@change="commitJump"
				/>
				<span>of {{ pages }}</span>
			</span>
		</template>
		<div class="pager__n">
			<button class="pg" type="button" :disabled="current <= 1" aria-label="Previous page" @click="go(current - 1)">
				<i class="ri-arrow-left-s-line" aria-hidden="true"></i>
			</button>
			<span v-if="form === 'compact'" class="pager__c">Page {{ current }} of {{ pages }}</span>
			<template v-else>
				<template v-for="(s, i) in slots" :key="`${i}-${s}`">
					<span v-if="s === 'gap'" class="pg pg--gap" aria-hidden="true">…</span>
					<button
						v-else
						class="pg"
						:class="{ on: s === current }"
						type="button"
						:aria-current="s === current ? 'page' : undefined"
						@click="go(s)"
					>
						{{ s }}
					</button>
				</template>
			</template>
			<button class="pg" type="button" :disabled="current >= pages" aria-label="Next page" @click="go(current + 1)">
				<i class="ri-arrow-right-s-line" aria-hidden="true"></i>
			</button>
		</div>
	</div>
</template>
