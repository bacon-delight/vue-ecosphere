<script setup lang="ts">
/**
 * IconButton — an icon-only button: default, small, outlined, with an unread dot, or a star toggle.
 * Every icon-only button needs an `aria-label` (the required `label`); `tip` adds the hover tooltip,
 * which is not a substitute for it. A toggled-on icon takes the filled glyph (`ri-star-fill`), and
 * `is-on` carries the colour change only. While its action runs, set `loading`: the glyph becomes
 * a spinner and clicks are ignored; the `label` still names the action.
 */
import { computed } from "vue";
import EcoIcon from "../general/EcoIcon.vue";
import EcoSpinner from "../feedback/EcoSpinner.vue";
import type { IconName } from "../../types";

defineOptions({ name: "EcoIconButton" });

const props = withDefaults(
	defineProps<{
		/** Accessible name, rendered as `aria-label`. Required: the button has no visible text. */
		label: string;
		/** RemixIcon name. Defaults to `star-line` / `star-fill` for a star toggle. */
		icon?: IconName;
		/** Icon while pressed (the filled glyph). */
		iconPressed?: IconName;
		/** `aria-label` while pressed, e.g. "Remove star" against "Add star". */
		labelPressed?: string;
		size?: "md" | "sm";
		/** Outlined (`iconbtn--out`). */
		outlined?: boolean;
		/** Star toggle (`iconbtn--star`); implies a pressed state. */
		star?: boolean;
		/** Unread dot (`iconbtn__dot`). */
		dot?: boolean;
		/** Hover tooltip text (`data-tip`). */
		tip?: string;
		type?: "button" | "submit" | "reset";
		disabled?: boolean;
		/**
		 * The action is running: the glyph becomes a spinner, `aria-busy` and `aria-disabled` are set,
		 * and clicks (including a toggle) are ignored. The button keeps its focus.
		 */
		loading?: boolean;
	}>(),
	{ size: "md", type: "button" },
);

/** Pressed state. Leave unbound for a plain action button; bind it to make a toggle. */
const pressed = defineModel<boolean | undefined>("pressed", { default: undefined });

const isToggle = computed(() => props.star || pressed.value !== undefined);
const isOn = computed(() => isToggle.value && !!pressed.value);

const glyph = computed(() => {
	if (isOn.value) return props.iconPressed ?? (props.star ? "star-fill" : props.icon ?? "star-fill");
	return props.icon ?? "star-line";
});

const ariaLabel = computed(() => (isOn.value && props.labelPressed ? props.labelPressed : props.label));

const classes = computed(() => [
	"iconbtn",
	{
		"iconbtn--sm": props.size === "sm",
		"iconbtn--out": props.outlined,
		"iconbtn--star": props.star,
		"is-on": isOn.value,
		"is-loading": props.loading && !props.disabled,
	},
]);

/* Runs before any listener the parent attached, so a busy button never reaches them. */
function onClick(e: MouseEvent) {
	if (props.loading) {
		e.preventDefault();
		e.stopImmediatePropagation();
		return;
	}
	if (isToggle.value) pressed.value = !pressed.value;
}
</script>

<template>
	<button
		:class="classes"
		:type="type"
		:disabled="disabled"
		:data-tip="tip"
		:aria-pressed="isToggle ? (isOn ? 'true' : 'false') : undefined"
		:aria-label="ariaLabel"
		:aria-busy="loading ? 'true' : undefined"
		:aria-disabled="loading && !disabled ? 'true' : undefined"
		@click="onClick"
	>
		<EcoSpinner v-if="loading" label="" />
		<EcoIcon v-else :name="glyph" />
		<span v-if="dot" class="iconbtn__dot" aria-hidden="true"></span>
	</button>
</template>
