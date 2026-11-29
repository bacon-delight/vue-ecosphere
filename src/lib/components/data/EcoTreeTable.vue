<script setup lang="ts">
/**
 * TreeTable — nested rows inside a table: a row with children gets a toggle in its name cell,
 * and opening it shows that level's rows directly beneath it, indented one step per level,
 * with their own loading, failed, empty and "show more" rows. Rows stay flat `tr`s in one
 * `tbody`. A row whose id repeats among its ancestors never gets a toggle, so a cycle cannot
 * loop. Native table semantics with disclosure buttons, not `role="treegrid"`. Frame it in
 * `EcoDataTable` (default slot) or a `tablewrap`. Listen to `toggle` to load a level.
 */
import { computed } from "vue";
import type { EcoBranchState, EcoTableColumn, EcoTreeTableRow } from "./types";

defineOptions({ name: "EcoTreeTable" });

const props = withDefaults(
	defineProps<{
		columns: EcoTableColumn[];
		rows: EcoTreeTableRow[];
		/** Visually hidden caption. Say that a row with a toggle lists its children below it. */
		caption?: string;
		compact?: boolean;
		sticky?: boolean;
		nowrap?: boolean;
		repeatText?: string;
	}>(),
	{ nowrap: true, repeatText: "Repeats higher up, so it is not expanded again." },
);

const expanded = defineModel<string[]>("expanded", { default: () => [] });

const emit = defineEmits<{
	toggle: [row: EcoTreeTableRow, open: boolean];
	retry: [row: EcoTreeTableRow];
	more: [row: EcoTreeTableRow];
}>();

defineSlots<{
	[name: `cell-${string}`]: (props: { row: EcoTreeTableRow; value: unknown; depth: number }) => unknown;
	more?: (props: { row: EcoTreeTableRow }) => unknown;
}>();

type Line =
	| { kind: "row"; key: string; row: EcoTreeTableRow; depth: number; repeat: boolean; kids: boolean }
	| { kind: "state"; key: string; parent: EcoTreeTableRow; depth: number; state: EcoBranchState; first: boolean }
	| { kind: "more"; key: string; parent: EcoTreeTableRow; depth: number };

const open = computed(() => new Set(expanded.value));
const hasKids = (r: EcoTreeTableRow) => !!(r.hasChildren || r.children?.length || r.state);
const nameKey = computed(() => props.columns[0]?.key ?? "");
const nameOf = (r: EcoTreeTableRow) => String(r.cells[nameKey.value] ?? "");

const lines = computed(() => {
	const out: Line[] = [];
	const walk = (rows: EcoTreeTableRow[], depth: number, ancestors: Set<string>, path: string) => {
		for (const row of rows) {
			const repeat = ancestors.has(row.id);
			const kids = hasKids(row) && !repeat;
			const key = `${path}/${row.id}`;
			out.push({ kind: "row", key, row, depth, repeat, kids });
			if (!kids || !open.value.has(row.id)) continue;
			const d = depth + 1;
			if (row.state === "loading") {
				out.push({ kind: "state", key: `${key}#l1`, parent: row, depth: d, state: "loading", first: true });
				out.push({ kind: "state", key: `${key}#l2`, parent: row, depth: d, state: "loading", first: false });
			} else if (row.state === "error" || row.state === "empty" || (row.children && !row.children.length && !row.hasChildren)) {
				out.push({ kind: "state", key: `${key}#s`, parent: row, depth: d, state: row.state ?? "empty", first: true });
			} else {
				walk(row.children ?? [], d, new Set([...ancestors, row.id]), key);
			}
			if (row.more && row.state !== "loading" && row.state !== "error") out.push({ kind: "more", key: `${key}#m`, parent: row, depth: d });
		}
	};
	walk(props.rows, 0, new Set(), "");
	return out;
});

function toggle(row: EcoTreeTableRow) {
	const isOpen = open.value.has(row.id);
	expanded.value = isOpen ? expanded.value.filter((x) => x !== row.id) : [...expanded.value, row.id];
	emit("toggle", row, !isOpen);
}

const depthStyle = (d: number) => (d > 0 ? { "--ttable-depth": d } : undefined);
const display = (col: EcoTableColumn, row: EcoTreeTableRow) => {
	const v = row.cells[col.key];
	return col.format ? col.format(v, row.cells) : v == null ? "" : String(v);
};
</script>

<template>
	<table class="table ttable" :class="{ 'table--compact': compact, 'table--sticky': sticky, 'table--nowrap': nowrap }">
		<caption v-if="caption" class="sr">{{ caption }}</caption>
		<thead>
			<tr>
				<th v-for="col in columns" :key="col.key" :class="{ 'col-num': col.numeric }" scope="col" :style="col.width ? { width: col.width } : undefined">
					{{ col.label }}
				</th>
			</tr>
		</thead>
		<tbody>
			<template v-for="line in lines" :key="line.key">
				<tr v-if="line.kind === 'row'" :style="depthStyle(line.depth)">
					<template v-for="(col, i) in columns" :key="col.key">
						<th v-if="i === 0" scope="row">
							<span class="ttable__name">
								<button
									v-if="line.kids"
									class="iconbtn iconbtn--sm ttable__tog"
									type="button"
									:aria-expanded="open.has(line.row.id)"
									:aria-label="`${open.has(line.row.id) ? 'Collapse' : 'Expand'} children for ${nameOf(line.row)}`"
									@click="toggle(line.row)"
								>
									<i class="ri-arrow-right-s-line" aria-hidden="true"></i>
								</button>
								<span v-else class="ttable__pad" aria-hidden="true"><i v-if="line.repeat" class="ri-loop-left-line"></i></span>
								<span v-if="line.row.sub || line.repeat" class="ttable__b">
									<slot :name="`cell-${col.key}`" :row="line.row" :value="line.row.cells[col.key]" :depth="line.depth">
										<a v-if="line.row.href" class="link" :href="line.row.href">{{ display(col, line.row) }}</a>
										<template v-else>{{ display(col, line.row) }}</template>
									</slot>
									<span class="table__s">{{ line.repeat ? repeatText : line.row.sub }}</span>
								</span>
								<slot v-else :name="`cell-${col.key}`" :row="line.row" :value="line.row.cells[col.key]" :depth="line.depth">
									<a v-if="line.row.href" class="link" :href="line.row.href">{{ display(col, line.row) }}</a>
									<template v-else>{{ display(col, line.row) }}</template>
								</slot>
							</span>
						</th>
						<td v-else :class="{ 'col-num': col.numeric }">
							<slot :name="`cell-${col.key}`" :row="line.row" :value="line.row.cells[col.key]" :depth="line.depth">{{ display(col, line.row) }}</slot>
						</td>
					</template>
				</tr>
				<tr
					v-else-if="line.kind === 'state'"
					class="ttable__state"
					:style="depthStyle(line.depth)"
					:aria-hidden="line.state === 'loading' && !line.first ? 'true' : undefined"
				>
					<td :colspan="columns.length">
						<template v-if="line.state === 'loading'">
							<template v-if="line.first">
								<span class="sr" role="status">{{ line.parent.stateText ?? `Loading children of ${nameOf(line.parent)}` }}</span>
								<span class="skel" style="width: 46%" aria-hidden="true"></span>
							</template>
							<span v-else class="skel" style="width: 32%"></span>
						</template>
						<div v-else-if="line.state === 'error'" class="notice" role="alert">
							<i class="notice__i ri-error-warning-line" aria-hidden="true"></i>
							<p class="notice__b"><b>Children did not load.</b> {{ line.parent.stateText ?? "The server did not answer in time." }}</p>
							<span class="notice__a"><button class="btn btn--secondary btn--sm" type="button" @click="emit('retry', line.parent)">Retry</button></span>
						</div>
						<p v-else class="ttable__msg">{{ line.parent.stateText ?? `No child units to show under ${nameOf(line.parent)}.` }}</p>
					</td>
				</tr>
				<tr v-else class="ttable__state" :style="depthStyle(line.depth)">
					<td :colspan="columns.length">
						<div class="ttable__more">
							<p class="ttable__msg">{{ line.parent.more?.message }}</p>
							<slot name="more" :row="line.parent">
								<button class="btn btn--secondary btn--sm" type="button" @click="emit('more', line.parent)">{{ line.parent.more?.label }}</button>
							</slot>
						</div>
					</td>
				</tr>
			</template>
		</tbody>
	</table>
</template>
