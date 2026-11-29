<script setup lang="ts">
/**
 * Disclosure — a section that shows its summary line and hides its detail until opened, built on
 * native `<details>`/`<summary>`. Use it for secondary detail most readers skip (timing, notes, a
 * breakdown behind a total); never hide something needed to finish the task. Keep the summary to
 * one short line of plain text: the whole summary is already the control.
 * Stack several inside `EcoDisclosureGroup` for the bordered `discs` accordion.
 */
import { inject, ref, watch } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import { DISCLOSURE_GROUP } from "./disclosure";

defineOptions({ name: "EcoDisclosure" });

const props = withDefaults(
	defineProps<{
		title: string;
		/** Small pill for how many items the body holds (`disc__n`). */
		count?: number | string;
		/** A figure or short fact at the end of the line (`disc__m`): "Total 4,539.25". */
		meta?: string;
		/** Disabled-looking: nothing to show yet. Say why in `meta` ("None recorded"). */
		disabled?: boolean;
		/** Native exclusive-group name; normally set by `EcoDisclosureGroup exclusive`. */
		name?: string;
	}>(),
	{ disabled: false },
);

const open = defineModel<boolean>("open", { default: false });
const emit = defineEmits<{ toggle: [open: boolean] }>();

const group = inject(DISCLOSURE_GROUP, null);
const uid = useEcoId("disc");
const metaId = `${uid}-m`;
const el = ref<HTMLDetailsElement | null>(null);

function onSummaryClick(e: MouseEvent) {
	if (props.disabled) e.preventDefault();
}

function onToggle() {
	const v = !!el.value?.open;
	if (v === open.value) return;
	open.value = v;
	emit("toggle", v);
	if (v && group?.name) group.openId.value = uid;
}

/* Fallback for browsers without exclusive `<details name>`: close when a sibling opens. */
if (group) {
	watch(group.openId, (id) => {
		if (group.name && id && id !== uid && open.value) open.value = false;
	});
}
watch(open, (v) => {
	if (v && group?.name) group.openId.value = uid;
});
</script>

<template>
	<details ref="el" class="disc" :name="name ?? group?.name" :open="open" @toggle="onToggle">
		<summary
			class="disc__s"
			:aria-disabled="disabled ? 'true' : undefined"
			:aria-describedby="disabled && (meta || $slots.meta) ? metaId : undefined"
			@click="onSummaryClick"
		>
			<svg class="disc__c" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
			<span class="disc__t"><slot name="title">{{ title }}</slot></span>
			<span v-if="count != null" class="disc__n">{{ count }}</span>
			<span v-if="meta || $slots.meta" :id="disabled ? metaId : undefined" class="disc__m"><slot name="meta">{{ meta }}</slot></span>
		</summary>
		<div class="disc__b"><slot /></div>
	</details>
</template>
