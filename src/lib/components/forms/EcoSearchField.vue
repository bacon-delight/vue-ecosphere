<script setup lang="ts">
/**
 * SearchField — `search` is the full-width page bar; `finder` is the compact one that sits in a
 * toolbar and carries its own filter button. The clear button shows only while there is a value.
 * Enter emits `search`; Escape clears. Extra attributes (id, role, aria-*, listeners) go to the
 * `<input>`, so the field can be the input of a combobox; `class` and `style` stay on the wrapper.
 * A key handler you pass runs first: call `preventDefault()` to keep Enter or Escape for yourself.
 */
import { computed, ref } from "vue";
import { useFieldAttrs } from "./useFieldAttrs";

defineOptions({ name: "EcoSearchField", inheritAttrs: false });

const props = withDefaults(
	defineProps<{
		variant?: "search" | "finder";
		placeholder?: string;
		/** Accessible name of the input. */
		label?: string;
		clearLabel?: string;
		/** Finder only: show the filter button. */
		filter?: boolean;
		/** Finder only: a filter is applied (`filb is-on`). */
		filterActive?: boolean;
		filterLabel?: string;
		/** Finder only: the filter menu is open (`aria-expanded`). */
		filterOpen?: boolean;
		disabled?: boolean;
	}>(),
	{ variant: "search", clearLabel: "Clear search", filter: true, filterLabel: "Filter" },
);

const emit = defineEmits<{
	search: [value: string];
	clear: [];
	filter: [];
}>();

const model = defineModel<string>({ default: "" });
const input = ref<HTMLInputElement | null>(null);
const b = computed(() => props.variant);
const { rootAttrs, controlAttrs } = useFieldAttrs();

function clear() {
	model.value = "";
	emit("clear");
	input.value?.focus();
}

function onKey(e: KeyboardEvent) {
	// A handler passed by the parent (e.g. a combobox choosing an option) already used the key.
	if (e.defaultPrevented) return;
	if (e.key === "Enter") {
		e.preventDefault();
		emit("search", model.value);
	} else if (e.key === "Escape" && model.value) {
		e.preventDefault();
		clear();
	}
}

defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
	<div v-bind="rootAttrs" :class="[b, { 'has-value': !!model }]">
		<i :class="[`${b}__ico`, 'ri-search-line']" aria-hidden="true"></i>
		<input
			ref="input"
			v-model="model"
			:class="`${b}__in`"
			type="search"
			autocomplete="off"
			spellcheck="false"
			:placeholder="placeholder"
			:aria-label="label ?? placeholder"
			:disabled="disabled"
			v-bind="controlAttrs"
			@keydown="onKey"
		/>
		<button :class="`${b}__x`" type="button" :data-tip="clearLabel" :aria-label="clearLabel" @click="clear">
			<i class="ri-close-line" aria-hidden="true"></i>
		</button>
		<template v-if="variant === 'finder' && filter">
			<span class="finder__sep" aria-hidden="true"></span>
			<span class="filb" :class="{ 'is-on': filterActive }">
				<slot name="filter">
					<button
						class="iconbtn iconbtn--sm"
						type="button"
						:data-tip="filterLabel"
						:aria-label="filterLabel"
						aria-haspopup="menu"
						:aria-expanded="filterOpen ? 'true' : 'false'"
						:disabled="disabled"
						@click="emit('filter')"
					>
						<i class="ri-filter-3-line" aria-hidden="true"></i>
					</button>
				</slot>
			</span>
		</template>
	</div>
</template>
