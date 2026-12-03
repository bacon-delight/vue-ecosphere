<script setup lang="ts">
/**
 * PhoneField — a dial code and a number in one box: one border, one focus ring. The number keeps
 * its formatting as typed. On an invalid number the whole `phonefield` turns, and the error says
 * what a valid number looks like in that country.
 * `v-model` is the number, `v-model:code` the dial code; `codes` fills the dial-code menu.
 * Without `codes` the dial code is plain text (not a button, not in the tab order) and the number
 * is described by it, so a fixed code is read out but never offered as a control that does nothing.
 */
import { computed, nextTick, ref } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import { usePopover } from "./usePopover";
import type { EcoDialCode } from "./types";

defineOptions({ name: "EcoPhoneField" });

const props = withDefaults(
	defineProps<{
		label?: string;
		required?: boolean;
		hint?: string;
		error?: string;
		invalid?: boolean;
		first?: boolean;
		disabled?: boolean;
		id?: string;
		placeholder?: string;
		/** Dial codes offered in the menu. Without them the code is shown but not changeable. */
		codes?: EcoDialCode[];
		numberLabel?: string;
	}>(),
	{ codes: () => [], numberLabel: "Phone number" },
);

const model = defineModel<string>({ default: "" });
const code = defineModel<string>("code", { default: "+1" });

const autoId = useEcoId("ph");
const inputId = computed(() => props.id ?? autoId);
const describedId = `${autoId}-d`;
const menuId = `${autoId}-m`;
const codeId = `${autoId}-cc`;
const isInvalid = computed(() => props.invalid || !!props.error);
/* With no codes to choose from the dial code is fixed: text, not a trigger. */
const fixed = computed(() => !props.codes.length);
const describedBy = computed(
	() => [fixed.value ? codeId : null, props.error || props.hint ? describedId : null].filter(Boolean).join(" ") || undefined,
);

const open = ref(false);
const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const menu = ref<HTMLElement | null>(null);
const { close } = usePopover(open, root, trigger);

function items() {
	return Array.from(menu.value?.querySelectorAll<HTMLButtonElement>(".menu__opt") ?? []);
}

function toggle() {
	if (!props.codes.length || props.disabled) return;
	open.value = !open.value;
	if (open.value) {
		nextTick(() => {
			const all = items();
			(all.find((b) => b.classList.contains("on")) ?? all[0])?.focus();
		});
	}
}

function pick(c: EcoDialCode) {
	code.value = c.code;
	close();
}

function onMenuKey(e: KeyboardEvent) {
	const all = items();
	const i = all.indexOf(document.activeElement as HTMLButtonElement);
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		e.preventDefault();
		const n = all.length;
		all[(i + (e.key === "ArrowDown" ? 1 : -1) + n) % n]?.focus();
	} else if (e.key === "Home" || e.key === "End") {
		e.preventDefault();
		(e.key === "Home" ? all[0] : all[all.length - 1])?.focus();
	} else if (e.key === "Escape") {
		e.preventDefault();
		close();
	} else if (e.key === "Tab") {
		close(false);
	}
}

function onTriggerKey(e: KeyboardEvent) {
	if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open.value) {
		e.preventDefault();
		toggle();
	}
}
</script>

<template>
	<EcoField
		:label="label"
		:required="required"
		:hint="hint"
		:error="error"
		:first="first"
		:for="inputId"
		:described-id="describedId"
	>
		<template v-if="$slots.label" #label><slot name="label" /></template>
		<div ref="root" style="position: relative">
			<span class="phonefield" :aria-invalid="isInvalid ? 'true' : undefined">
				<span v-if="fixed" :id="codeId" class="phonefield__cc phonefield__cc--fixed">{{ code }}</span>
				<button
					v-else
					ref="trigger"
					class="phonefield__cc"
					type="button"
					aria-haspopup="menu"
					:aria-expanded="open ? 'true' : 'false'"
					:aria-controls="menuId"
					:aria-label="`Dial code, currently ${code}`"
					:disabled="disabled"
					@click="toggle"
					@keydown="onTriggerKey"
				>
					{{ code }}<i class="ri-arrow-down-s-line" aria-hidden="true"></i>
				</button>
				<span class="phonefield__sep" aria-hidden="true"></span>
				<input
					:id="inputId"
					v-model="model"
					class="phonefield__in"
					type="tel"
					inputmode="tel"
					autocomplete="tel"
					:placeholder="placeholder"
					:disabled="disabled"
					:aria-label="label ? undefined : numberLabel"
					:aria-invalid="isInvalid ? 'true' : undefined"
					:aria-describedby="describedBy"
				/>
			</span>
			<div
				v-if="codes.length"
				:id="menuId"
				ref="menu"
				class="menu"
				:class="{ 'is-open': open }"
				role="menu"
				aria-label="Dial codes"
				@keydown="onMenuKey"
			>
				<div class="menu__list">
					<button
						v-for="c in codes"
						:key="c.code + (c.label ?? '')"
						class="menu__opt"
						:class="{ on: c.code === code }"
						type="button"
						role="menuitemradio"
						:aria-checked="c.code === code ? 'true' : 'false'"
						tabindex="-1"
						@click="pick(c)"
					>
						<span class="lbl">{{ c.label ?? c.code }}</span><span v-if="c.label" class="menu__n">{{ c.code }}</span
						><i class="tick ri-check-line" aria-hidden="true"></i>
					</button>
				</div>
			</div>
		</div>
	</EcoField>
</template>
