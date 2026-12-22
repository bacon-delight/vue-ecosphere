<script setup lang="ts" generic="V extends string | number">
/**
 * SelectButton — a disclosure button opening a `Menu`, for a choice a native select cannot show:
 * "Block A · 9 rooms, 4 unassigned" is the decision, "Block A" a guess at it. It matches `input`
 * exactly, so it sits in an `fgrid` beside real inputs. The trigger shows the chosen value; the
 * label sits above it.
 */
import { computed, nextTick, ref, useSlots } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { usePopover } from "./usePopover";
import type { EcoOption } from "../../types";

defineOptions({ name: "EcoSelectButton" });

const props = withDefaults(
	defineProps<{
		options: EcoOption<V>[];
		label?: string;
		required?: boolean;
		hint?: string;
		error?: string;
		first?: boolean;
		disabled?: boolean;
		placeholder?: string;
		/** Accessible name of the trigger when there is no `label`. */
		ariaLabel?: string;
		/** Join between an option's label and hint in the trigger. */
		separator?: string;
	}>(),
	{ placeholder: "Choose an option", separator: " · " },
);

const model = defineModel<V | null>({ default: null });
const open = defineModel<boolean>("open", { default: false });

const autoId = useEcoId("sb");
const labelId = `${autoId}-l`;
const triggerId = `${autoId}-b`;
const textId = `${autoId}-t`;
const menuId = `${autoId}-m`;
const describedId = `${autoId}-d`;

const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const menu = ref<HTMLElement | null>(null);
const { close } = usePopover(open, root, trigger);

const selected = computed(() => props.options.find((o) => o.value === model.value));
const text = computed(() =>
	selected.value
		? [selected.value.label, selected.value.hint].filter(Boolean).join(props.separator)
		: props.placeholder,
);
const slots = useSlots();
/** A visible label: the `label` prop or a `#label` slot. */
const hasLabel = computed(() => !!(props.label || slots.label));
/** Without one, the root is a plain `<div>`; the same element becomes the field when one appears. */
const hasField = computed(() => !!(hasLabel.value || props.hint || props.error));

function items() {
	return Array.from(menu.value?.querySelectorAll<HTMLButtonElement>(".menu__opt:not(:disabled)") ?? []);
}

function show(focusLast = false) {
	if (props.disabled) return;
	open.value = true;
	nextTick(() => {
		const all = items();
		const on = all.find((b) => b.classList.contains("on"));
		(on ?? (focusLast ? all[all.length - 1] : all[0]))?.focus();
	});
}

function choose(o: EcoOption<V>) {
	if (o.disabled) return;
	model.value = o.value;
	close();
}

function onTriggerKey(e: KeyboardEvent) {
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		e.preventDefault();
		show(e.key === "ArrowUp");
	}
}

function onMenuKey(e: KeyboardEvent) {
	const all = items();
	const i = all.indexOf(document.activeElement as HTMLButtonElement);
	const n = all.length;
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		e.preventDefault();
		all[(i + (e.key === "ArrowDown" ? 1 : -1) + n) % n]?.focus();
	} else if (e.key === "Home" || e.key === "End") {
		e.preventDefault();
		(e.key === "Home" ? all[0] : all[n - 1])?.focus();
	} else if (e.key === "Escape") {
		e.preventDefault();
		close();
	} else if (e.key === "Tab") {
		close(false);
	} else if (e.key.length === 1) {
		const ch = e.key.toLowerCase();
		const j = all.findIndex((b, k) => k > i && b.textContent?.trim().toLowerCase().startsWith(ch));
		const k = j >= 0 ? j : all.findIndex((b) => b.textContent?.trim().toLowerCase().startsWith(ch));
		if (k >= 0) all[k].focus();
	}
}
</script>

<template>
	<EcoField
		:bare="!hasField"
		:label="label"
		:required="required"
		:hint="hint"
		:error="error"
		:first="first"
		:label-id="labelId"
		:described-id="describedId"
	>
		<template v-if="$slots.label" #label><slot name="label" /></template>
		<div ref="root" class="select">
			<span v-if="!hasLabel && ariaLabel" :id="labelId" class="sr">{{ ariaLabel }}</span>
			<button
				ref="trigger"
				:id="!hasLabel && !ariaLabel ? triggerId : undefined"
				class="selbtn"
				type="button"
				aria-haspopup="menu"
				:aria-expanded="open ? 'true' : 'false'"
				:aria-controls="menuId"
				:aria-labelledby="hasLabel || ariaLabel ? `${labelId} ${textId}` : undefined"
				:aria-describedby="error || hint ? describedId : undefined"
				:aria-invalid="error ? 'true' : undefined"
				:data-placeholder="selected ? undefined : ''"
				:disabled="disabled"
				@click="open ? close() : show()"
				@keydown="onTriggerKey"
			>
				<span :id="textId"><slot name="value" :option="selected">{{ text }}</slot></span
				><svg class="selbtn__c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
			</button>
			<div
				:id="menuId"
				ref="menu"
				class="menu menu--select"
				:class="{ 'is-open': open }"
				role="menu"
				:aria-labelledby="hasLabel ? labelId : ariaLabel ? undefined : triggerId"
				:aria-label="hasLabel ? undefined : ariaLabel"
				@keydown="onMenuKey"
			>
				<div class="menu__list">
					<button
						v-for="o in options"
						:key="String(o.value)"
						class="menu__opt"
						:class="{ on: o.value === model }"
						type="button"
						role="menuitemradio"
						:aria-checked="o.value === model ? 'true' : 'false'"
						:disabled="o.disabled"
						tabindex="-1"
						@click="choose(o)"
					>
						<slot name="option" :option="o" :selected="o.value === model">
							<span class="lbl">{{ o.label }}</span>
							<span v-if="o.hint" class="menu__n">{{ o.hint }}</span>
							<span v-if="o.count != null" class="menu__n">{{ o.count }}</span>
						</slot>
						<i class="tick ri-check-line" aria-hidden="true"></i>
					</button>
				</div>
			</div>
		</div>
	</EcoField>
</template>
