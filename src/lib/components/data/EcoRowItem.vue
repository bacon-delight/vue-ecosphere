<script setup lang="ts">
/**
 * RowItem — one row of a RowGroup: avatar, a name with its `score` pill, a qualifier line,
 * then a status badge and the row's actions. The row itself opens (role=button).
 */
import type { EcoDataBadge, EcoScoreStep } from "./types";

defineOptions({ name: "EcoRowItem" });

withDefaults(
	defineProps<{
		name: string;
		hint?: string;
		initials?: string;
		/** Score pill text, e.g. "95%". */
		score?: string;
		scoreTone?: EcoScoreStep;
		status?: EcoDataBadge;
		/** Show the save (bookmark) button. */
		saveButton?: boolean;
		saved?: boolean;
		saveLabel?: string;
		/** Primary action label (default "Open"); empty string hides it. */
		actionLabel?: string;
		selected?: boolean;
	}>(),
	{ scoreTone: 1, saveButton: true, saveLabel: "Save", actionLabel: "Open" },
);

const emit = defineEmits<{
	open: [event: MouseEvent | KeyboardEvent];
	save: [];
	action: [];
}>();

function onKey(e: KeyboardEvent) {
	if (e.target !== e.currentTarget) return;
	if (e.key === "Enter" || e.key === " ") {
		e.preventDefault();
		emit("open", e);
	}
}
</script>

<template>
	<div class="rowitem" :class="{ 'is-sel': selected }" role="button" tabindex="0" @click="emit('open', $event)" @keydown="onKey">
		<slot name="avatar">
			<span v-if="initials" class="avatar" aria-hidden="true">{{ initials }}</span>
		</slot>
		<span class="rowitem__b">
			<span class="rowitem__top">
				<span class="rowitem__n">{{ name }}</span>
				<span v-if="score" class="score" :class="`sc${scoreTone}`">{{ score }}</span>
			</span>
			<span v-if="hint" class="rowitem__h">{{ hint }}</span>
		</span>
		<span class="rowitem__act" @click.stop @keydown.stop>
			<slot name="actions">
				<span v-if="status" class="badge" :class="`badge--${status.tone ?? 'neutral'}`"
					><span v-if="status.dot !== false" class="badge__dot" aria-hidden="true"></span>{{ status.label }}</span
				>
				<button
					v-if="saveButton"
					class="iconbtn iconbtn--out"
					:class="{ 'is-on': saved }"
					type="button"
					:title="saveLabel"
					:aria-label="`${saveLabel} ${name}`"
					:aria-pressed="saved"
					@click="emit('save')"
				>
					<i :class="saved ? 'ri-bookmark-fill' : 'ri-bookmark-line'" aria-hidden="true"></i>
				</button>
				<button v-if="actionLabel" class="btn btn--primary btn--sm" type="button" @click="emit('action')">{{ actionLabel }}</button>
			</slot>
		</span>
	</div>
</template>
