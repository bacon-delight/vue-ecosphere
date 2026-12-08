<script setup lang="ts">
/**
 * RowItem — one row of a RowGroup: avatar, a name with its `score` pill, a qualifier line,
 * then a status badge and the row's actions. The name is the row's button: it takes Tab, Enter and
 * Space, is described by the score, qualifier and status, and its hit area is stretched over the
 * whole row in CSS. The row itself has no role and no handler, so its action buttons stay real
 * buttons to a screen reader.
 */
import { computed, useSlots } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import type { EcoDataBadge, EcoScoreStep } from "./types";

defineOptions({ name: "EcoRowItem" });

const props = withDefaults(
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

const slots = useSlots();
const uid = useEcoId("ri");
const scoreId = `${uid}-s`;
const hintId = `${uid}-h`;
const statusId = `${uid}-b`;
/** What the name button is described by: the rest of the row's text. */
const describedby = computed(
	() =>
		[props.score && scoreId, props.hint && hintId, !slots.actions && props.status && statusId].filter(Boolean).join(" ") ||
		undefined,
);
</script>

<template>
	<div class="rowitem" :class="{ 'is-sel': selected }">
		<slot name="avatar">
			<span v-if="initials" class="avatar" aria-hidden="true">{{ initials }}</span>
		</slot>
		<span class="rowitem__b">
			<span class="rowitem__top">
				<button
					class="rowitem__n"
					type="button"
					:aria-describedby="describedby"
					:aria-current="selected ? 'true' : undefined"
					@click="emit('open', $event)"
				>
					{{ name }}
				</button>
				<span v-if="score" :id="scoreId" class="score" :class="`sc${scoreTone}`">{{ score }}</span>
			</span>
			<span v-if="hint" :id="hintId" class="rowitem__h">{{ hint }}</span>
		</span>
		<span class="rowitem__act" @click.stop @keydown.stop>
			<slot name="actions">
				<span v-if="status" :id="statusId" class="badge" :class="`badge--${status.tone ?? 'neutral'}`"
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
