<script setup lang="ts">
/**
 * Composer — the reply box: a `comp__in` textarea over a toolbar with attach and a split send.
 * Send stays disabled until there is something to send; Ctrl/⌘+Enter sends. The chevron beside
 * Send asks to schedule it (`schedule`), and `when` shows the scheduled time in `cwhen`.
 */
import { computed, ref } from "vue";

defineOptions({ name: "EcoComposer" });

const props = withDefaults(
	defineProps<{
		placeholder?: string;
		/** Accessible name of the textarea. */
		label?: string;
		sendLabel?: string;
		attachLabel?: string;
		scheduleLabel?: string;
		/** Show the attach button. */
		attachable?: boolean;
		/** Show the schedule chevron (`split-btn__c`). */
		schedulable?: boolean;
		/** The schedule menu is open (`aria-expanded`). */
		scheduleOpen?: boolean;
		/** Scheduled send time, e.g. "Sends tomorrow at 09:00". */
		when?: string;
		disabled?: boolean;
		/** Empty the box after `send`. */
		clearOnSend?: boolean;
	}>(),
	{
		placeholder: "Write your reply",
		label: "Your reply",
		sendLabel: "Send",
		attachLabel: "Attach a file",
		scheduleLabel: "Schedule send",
		attachable: true,
		schedulable: true,
		clearOnSend: true,
	},
);

const emit = defineEmits<{
	send: [text: string];
	attach: [];
	schedule: [];
}>();

const model = defineModel<string>({ default: "" });
const box = ref<HTMLTextAreaElement | null>(null);
const empty = computed(() => !model.value.trim());

function send() {
	if (empty.value || props.disabled) return;
	emit("send", model.value);
	if (props.clearOnSend) model.value = "";
}

function onKey(e: KeyboardEvent) {
	if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
		e.preventDefault();
		send();
	}
}

defineExpose({ focus: () => box.value?.focus() });
</script>

<template>
	<div class="comp">
		<slot name="top" />
		<textarea
			ref="box"
			v-model="model"
			class="comp__in"
			:aria-label="label"
			:placeholder="placeholder"
			:disabled="disabled"
			@keydown="onKey"
		></textarea>
		<div class="comp__bar">
			<slot name="tools" />
			<button
				v-if="attachable"
				class="iconbtn iconbtn--sm"
				type="button"
				:data-tip="attachLabel"
				:aria-label="attachLabel"
				:disabled="disabled"
				@click="emit('attach')"
			>
				<i class="ri-attachment-2" aria-hidden="true"></i>
			</button>
			<div class="cwhen" :hidden="!when">{{ when }}</div>
			<div class="split-btn">
				<button class="btn btn--primary btn--sm" type="button" :disabled="disabled || empty" @click="send">
					<i class="ri-send-plane-line" aria-hidden="true"></i>{{ sendLabel }}
				</button>
				<button
					v-if="schedulable"
					class="split-btn__c"
					type="button"
					:data-tip="scheduleLabel"
					:aria-label="scheduleLabel"
					aria-haspopup="menu"
					:aria-expanded="scheduleOpen ? 'true' : 'false'"
					:disabled="disabled || empty"
					@click="emit('schedule')"
				>
					<i class="ri-arrow-down-s-line" aria-hidden="true"></i>
				</button>
			</div>
			<slot name="schedule" />
		</div>
	</div>
</template>
