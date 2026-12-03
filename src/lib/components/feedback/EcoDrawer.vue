<script setup lang="ts">
/**
 * Drawer — a right-side panel for a record or a queue you read beside the list rather than
 * instead of it ("Reminders due"). Modal: Escape and the scrim close it, focus stays inside
 * while it is open and returns to the control that opened it. Leave `width` unset unless the
 * content has a natural width (a short form is narrower, a record with a wide table wider);
 * below 1024px the drawer spans the screen whatever `width` says.
 */
import { computed, ref } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { useModalOverlay } from "./overlay";

defineOptions({ name: "EcoDrawer" });

const props = withDefaults(
	defineProps<{
		title: string;
		/** Short figure beside the title (`note`), e.g. "6 people". */
		note?: string;
		/** Close on a scrim click (default true). */
		dismissible?: boolean;
		closeLabel?: string;
		/**
		 * Panel width: a number of px or any CSS length (`"40rem"`). Set through `--drawer-w`, so it
		 * never exceeds the viewport and screens below 1024px still get the full-width drawer.
		 * Default `min(64vw, 900px)`.
		 */
		width?: number | string;
	}>(),
	{ dismissible: true, closeLabel: "Close" },
);

const open = defineModel<boolean>("open", { default: false });
const emit = defineEmits<{ close: [] }>();

const panel = ref<HTMLElement | null>(null);
const titleId = useEcoId("drawer-t");

const panelStyle = computed(() => {
	const w = props.width;
	if (w === undefined || w === null || w === "") return undefined;
	return { "--drawer-w": typeof w === "number" ? `${w}px` : w };
});

function close() {
	open.value = false;
	emit("close");
}

const { rendered, shown } = useModalOverlay(open, panel, { onEscape: close, skipInitial: ".drawer__head .iconbtn" });
</script>

<template>
	<Teleport to="body">
		<template v-if="rendered">
			<div class="scrim scrim--drawer" :class="{ 'is-open': shown }" @click="dismissible && close()"></div>
			<aside
				ref="panel"
				class="drawer"
				:class="{ 'is-open': shown }"
				:style="panelStyle"
				role="dialog"
				aria-modal="true"
				:aria-labelledby="titleId"
				tabindex="-1"
			>
				<div class="drawer__head">
					<h2 :id="titleId" class="drawer__t"><slot name="title">{{ title }}</slot></h2>
					<span v-if="note || $slots.note" class="note"><slot name="note">{{ note }}</slot></span>
					<span style="flex: 1"></span>
					<slot name="actions" />
					<button class="iconbtn" type="button" :aria-label="closeLabel" @click="close">
						<i class="ri-close-line" aria-hidden="true"></i>
					</button>
				</div>
				<div class="drawer__body">
					<slot :close="close" />
				</div>
			</aside>
		</template>
	</Teleport>
</template>
