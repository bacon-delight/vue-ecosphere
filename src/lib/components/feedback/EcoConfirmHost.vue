<script setup lang="ts">
/**
 * ConfirmHost — shows what `useConfirm()` asks, one question at a time, as an `EcoDialog` with no
 * body: the title asks, the subtitle says what happens (for a deletion, what is lost), and the
 * commit button names the consequence. Mount it once near the root of the app, beside `EcoToaster`.
 * Use it for yes-or-no decisions only; a decision that needs input is an `EcoDialog` of its own.
 * It is an `alertdialog`, described by its text, so the consequence is read out as it opens.
 */
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import EcoDialog from "./EcoDialog.vue";
import { STATE_MS } from "./overlay";
import {
	addConfirmHost,
	confirmHosts,
	confirmQueue,
	removeConfirmHost,
	settleConfirm,
	type ConfirmRequest,
} from "./useConfirm";

defineOptions({ name: "EcoConfirmHost" });

const id = Symbol("eco-confirm-host");
const owner = computed(() => confirmHosts[0] === id);

/* The request on screen. It stays set through the exit transition, so the text does not change as it fades. */
const active = shallowRef<ConfirmRequest | null>(null);
const open = ref(false);
const busy = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let alive = true;

function next() {
	if (!alive || !owner.value || active.value || !confirmQueue.length) return;
	active.value = confirmQueue[0];
	busy.value = false;
	open.value = true;
}

function finish(ok: boolean) {
	const req = active.value;
	if (!req || !open.value) return;
	open.value = false;
	busy.value = false;
	settleConfirm(req, ok);
	timer = setTimeout(() => {
		active.value = null;
		next();
	}, STATE_MS);
}

/* Cancel, ×, Escape and the scrim all arrive here (EcoDialog holds them while `busy`). */
function onOpen(value: boolean) {
	if (!value) finish(false);
}

async function onConfirm() {
	const req = active.value;
	if (!req || !open.value || busy.value) return;
	if (!req.onConfirm) return finish(true);
	busy.value = true;
	try {
		await req.onConfirm();
	} catch {
		// The caller reports the failure; the dialog stays open for a retry or a cancel.
		if (alive && active.value === req) busy.value = false;
		return;
	}
	if (alive && active.value === req) finish(true);
}

watch([owner, () => confirmQueue.length], next);
onMounted(() => {
	addConfirmHost(id);
	next();
});
onBeforeUnmount(() => {
	alive = false;
	clearTimeout(timer);
	removeConfirmHost(id);
});
</script>

<template>
	<EcoDialog
		v-if="active"
		:key="active.id"
		:open="open"
		:title="active.title"
		:subtitle="active.text"
		:danger="!!active.danger"
		alert
		:confirm-label="active.confirmLabel"
		:cancel-label="active.cancelLabel"
		:confirm-loading="busy"
		@update:open="onOpen"
		@confirm="onConfirm"
	/>
</template>
