<script setup lang="ts" generic="V extends string | number">
/**
 * Select — a single choice from a short list: the `selbtn` combobox opens a `menu--select`
 * listbox under it. Arrow keys move the highlight, Enter chooses, Escape closes, typing jumps.
 * A disabled option stays in the list with a `hint` saying why. While nothing is chosen the
 * placeholder says what to choose ("Choose a region"), not "Select…".
 */
import { computed, nextTick, ref, watch } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { usePopover, scrollIntoList } from "./usePopover";
import type { EcoOption } from "../../types";

defineOptions({ name: "EcoSelect" });

const props = withDefaults(
	defineProps<{
		options: EcoOption<V>[];
		label?: string;
		required?: boolean;
		hint?: string;
		error?: string;
		invalid?: boolean;
		first?: boolean;
		disabled?: boolean;
		placeholder?: string;
		/** `sm` (32px) for toolbars and table headers; keep `md` inside forms. */
		size?: "md" | "sm";
		/** Id of an external label, when there is no `label` (e.g. a caption in a toolbar). */
		labelledby?: string;
		id?: string;
	}>(),
	{ size: "md", placeholder: "Choose an option" },
);

const model = defineModel<V | null>({ default: null });
const open = defineModel<boolean>("open", { default: false });

const autoId = useEcoId("sel");
const triggerId = computed(() => props.id ?? autoId);
const labelId = `${autoId}-l`;
const valueId = `${autoId}-v`;
const listId = `${autoId}-list`;
const describedId = `${autoId}-d`;
const optId = (i: number) => `${autoId}-o${i}`;

const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const list = ref<HTMLElement | null>(null);
const { close } = usePopover(open, root, trigger);

const hi = ref(-1);
const selectedIndex = computed(() => props.options.findIndex((o) => o.value === model.value));
const selected = computed(() => props.options[selectedIndex.value]);
const isInvalid = computed(() => props.invalid || !!props.error);
const hasField = computed(() => !!(props.label || props.hint || props.error));
const labelledby = computed(() => {
	const l = props.label ? labelId : props.labelledby;
	return [l, selected.value ? valueId : undefined].filter(Boolean).join(" ") || undefined;
});

const enabled = (i: number) => !!props.options[i] && !props.options[i].disabled;

function move(from: number, dir: 1 | -1) {
	const n = props.options.length;
	for (let k = 1; k <= n; k++) {
		const i = from + dir * k;
		if (i < 0 || i >= n) break;
		if (enabled(i)) return i;
	}
	return from;
}
const firstIdx = () => move(-1, 1);
const lastIdx = () => move(props.options.length, -1);

watch(hi, (i) => nextTick(() => scrollIntoList(list.value?.children[i])));

function show(at?: number) {
	if (props.disabled) return;
	open.value = true;
	hi.value = at ?? (selectedIndex.value >= 0 && enabled(selectedIndex.value) ? selectedIndex.value : firstIdx());
}

function choose(i: number) {
	if (!enabled(i)) return;
	model.value = props.options[i].value;
	close();
}

let typed = "";
let typedAt = 0;
function typeAhead(ch: string) {
	const now = Date.now();
	typed = now - typedAt > 600 ? ch : typed + ch;
	typedAt = now;
	const n = props.options.length;
	const start = typed.length === 1 ? hi.value + 1 : hi.value;
	for (let k = 0; k < n; k++) {
		const i = (Math.max(0, start) + k) % n;
		if (enabled(i) && props.options[i].label.toLowerCase().startsWith(typed.toLowerCase())) return i;
	}
	return -1;
}

function onKey(e: KeyboardEvent) {
	if (props.disabled) return;
	const k = e.key;
	if (!open.value) {
		if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") {
			e.preventDefault();
			show(k === "ArrowUp" && selectedIndex.value < 0 ? lastIdx() : undefined);
		} else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
			const i = typeAhead(k);
			if (i >= 0) show(i);
		}
		return;
	}
	if (k === "ArrowDown") {
		e.preventDefault();
		hi.value = move(hi.value, 1);
	} else if (k === "ArrowUp") {
		e.preventDefault();
		hi.value = move(hi.value, -1);
	} else if (k === "Home") {
		e.preventDefault();
		hi.value = firstIdx();
	} else if (k === "End") {
		e.preventDefault();
		hi.value = lastIdx();
	} else if (k === "Enter" || (k === " " && Date.now() - typedAt > 600)) {
		e.preventDefault();
		choose(hi.value);
	} else if (k === "Escape") {
		e.preventDefault();
		close();
	} else if (k === "Tab") {
		close(false);
	} else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
		const i = typeAhead(k);
		if (i >= 0) hi.value = i;
	}
}

function onClick() {
	if (open.value) close();
	else show();
}
</script>

<template>
	<component
		:is="hasField ? EcoField : 'div'"
		v-bind="
			hasField
				? { label, required, hint, error, first, labelId, describedId }
				: {}
		"
	>
		<template v-if="hasField && $slots.label" #label><slot name="label" /></template>
		<div ref="root" class="select">
			<button
				:id="triggerId"
				ref="trigger"
				class="selbtn"
				:class="{ 'selbtn--sm': size === 'sm' }"
				type="button"
				role="combobox"
				aria-haspopup="listbox"
				:aria-expanded="open ? 'true' : 'false'"
				:aria-controls="listId"
				:aria-labelledby="labelledby"
				:aria-activedescendant="open && hi >= 0 ? optId(hi) : undefined"
				:aria-describedby="error || hint ? describedId : undefined"
				:aria-invalid="isInvalid ? 'true' : undefined"
				:data-placeholder="selected ? undefined : ''"
				:disabled="disabled"
				@click="onClick"
				@keydown="onKey"
			>
				<span :id="valueId" class="selbtn__v"
					><slot name="value" :option="selected">{{ selected ? selected.label : placeholder }}</slot></span
				><svg class="selbtn__c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
			</button>
			<div
				:id="listId"
				class="menu menu--select"
				:class="{ 'menu--sm': size === 'sm', 'is-open': open }"
				role="listbox"
				:aria-labelledby="label ? labelId : labelledby"
			>
				<div ref="list" class="menu__list">
					<div
						v-for="(o, i) in options"
						:id="optId(i)"
						:key="String(o.value)"
						class="menu__opt"
						:class="{ 'is-hi': open && i === hi }"
						role="option"
						:aria-selected="i === selectedIndex ? 'true' : 'false'"
						:aria-disabled="o.disabled ? 'true' : undefined"
						@mousedown.prevent
						@mousemove="enabled(i) && (hi = i)"
						@click="choose(i)"
					>
						<slot name="option" :option="o" :selected="i === selectedIndex">
							<span class="lbl">{{ o.label }}</span>
							<span v-if="o.hint" class="menu__n">{{ o.hint }}</span>
							<span v-else class="menu__dot" aria-hidden="true"></span>
						</slot>
					</div>
				</div>
			</div>
		</div>
	</component>
</template>
