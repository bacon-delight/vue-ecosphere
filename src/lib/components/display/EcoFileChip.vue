<script setup lang="ts">
/**
 * FileChip — one file: its name, size and upload state. A ready, openable chip is a button that
 * emits `open`; `removable` adds a separate remove button beside it. While `uploading` or after it
 * `failed`, only the remove button can be pressed. Uploading and opening are your code.
 */
import { computed } from "vue";
import EcoSpinner from "../feedback/EcoSpinner.vue";
import { fileSize } from "./files";
import type { EcoFileChipState } from "./types";

defineOptions({ name: "EcoFileChip" });

const props = withDefaults(
	defineProps<{
		/** The file's name. A long one is cut with an ellipsis. */
		name: string;
		/** Size in bytes. */
		size?: number;
		state?: EcoFileChipState;
		/** Why it failed, in the reader's terms. Shown while `state` is `failed`. */
		error?: string;
		removable?: boolean;
		/** Name of the remove button. Default "Remove {name}". */
		removeLabel?: string;
		/** Set false where there is nothing to open, such as a file not sent yet. */
		openable?: boolean;
	}>(),
	{ state: "ready", openable: true },
);

const emit = defineEmits<{
	remove: [];
	/** A ready, openable chip was pressed. */
	open: [];
}>();

const canOpen = computed(() => props.state === "ready" && props.openable);
const note = computed(() => {
	if (props.state === "uploading") return "Uploading";
	return props.size == null ? undefined : fileSize(props.size);
});
</script>

<template>
	<span class="filechip" :class="{ [`filechip--${state}`]: state !== 'ready' }">
		<component
			:is="canOpen ? 'button' : 'span'"
			class="filechip__main"
			:type="canOpen ? 'button' : undefined"
			@click="canOpen && emit('open')"
		>
			<EcoSpinner v-if="state === 'uploading'" size="sm" label="" />
			<i
				v-else
				class="filechip__ico"
				:class="state === 'failed' ? 'ri-error-warning-line' : 'ri-file-line'"
				aria-hidden="true"
			></i>
			<span class="filechip__n" :title="name">{{ name }}</span>
			<span v-if="note" class="filechip__h">{{ note }}</span>
		</component>
		<button
			v-if="removable"
			type="button"
			class="filechip__x"
			:aria-label="removeLabel ?? `Remove ${name}`"
			@click="emit('remove')"
		>
			<i class="ri-close-line" aria-hidden="true"></i>
		</button>
		<span v-if="state === 'failed'" class="filechip__err" role="alert"><span class="sr">{{ name }}: </span>{{ error ?? "Could not upload" }}</span>
	</span>
</template>
