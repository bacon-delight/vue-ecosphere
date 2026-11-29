<script setup lang="ts">
/**
 * KeyValue — a real `<dl>` for the facts of one record: term muted, value primary. Plain `kv`
 * for up to about six facts; `grid` (`kv--grid`) for a full record, term over value in columns.
 * Empty values show a muted dash with "Not recorded" for screen readers — never a blank `dd`.
 * Booleans read "Yes" or "No". Keep it to facts that are read, not edited.
 */
import { computed } from "vue";
import type { KeyValueItem } from "./types";

defineOptions({ name: "EcoKeyValue", inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		/** The facts, already formatted. The default slot (raw `dt`/`dd`) overrides them. */
		items?: KeyValueItem[];
		/** Facts grid (`kv--grid`). */
		grid?: boolean;
		/** Section heading (`kv__h`) above the list. */
		title?: string;
		/** Heading level for `title`. */
		as?: "h2" | "h3" | "h4";
		/** Screen-reader words for an empty value. */
		emptyText?: string;
	}>(),
	{ items: () => [], as: "h3", emptyText: "Not recorded" },
);

const rows = computed(() =>
	props.items.map((it) => {
		const empty = it.value === null || it.value === undefined || it.value === "";
		const text = typeof it.value === "boolean" ? (it.value ? "Yes" : "No") : String(it.value ?? "");
		return { ...it, empty, text };
	}),
);
</script>

<template>
	<component :is="as" v-if="title" class="kv__h">{{ title }}</component>
	<dl v-bind="$attrs" :class="['kv', { 'kv--grid': grid }]">
		<slot>
			<template v-for="r in rows" :key="r.term">
				<div v-if="grid">
					<dt>{{ r.term }}</dt>
					<dd v-if="r.empty" class="kv__empty"><span aria-hidden="true">—</span><span class="sr">{{ emptyText }}</span></dd>
					<dd v-else :class="{ num: r.num }">{{ r.text }}</dd>
				</div>
				<template v-else>
					<dt>{{ r.term }}</dt>
					<dd v-if="r.empty" class="kv__empty"><span aria-hidden="true">—</span><span class="sr">{{ emptyText }}</span></dd>
					<dd v-else :class="{ num: r.num }">{{ r.text }}</dd>
				</template>
			</template>
		</slot>
	</dl>
</template>
