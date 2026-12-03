<script setup lang="ts">
/**
 * LeaderRow — the compact row a rail is made of: position, avatar, a name with one line of
 * why it is here, and its state. `top` puts the leader's numeral in accent; leave `rank` out
 * when the list is not ranked. `selectable` renders the row as a button (`lbrl`) for a rail
 * that selects what the body shows; selected takes the violet selection tint.
 */
import type { EcoDataBadge } from "./types";

defineOptions({ name: "EcoLeaderRow" });

defineProps<{
	name: string;
	/** Why this row is in this list ("Grade 9-B · 98.4% attendance"). One line; it truncates. */
	hint?: string;
	initials?: string;
	rank?: number | string;
	/** First place: the numeral takes `--accent`. */
	top?: boolean;
	status?: EcoDataBadge;
	/** Render as a `<button class="lbrl lbr">`. */
	selectable?: boolean;
	selected?: boolean;
}>();

/* `click` is a native listener, not a declared emit: it falls through to the row, button or not. */
</script>

<template>
	<button
		v-if="selectable"
		class="lbrl lbr"
		:class="{ 'lbr--top': top, 'is-sel': selected }"
		type="button"
		:aria-pressed="selected"
	>
		<span v-if="rank != null" class="lbr__p">{{ rank }}</span>
		<slot name="avatar"><span v-if="initials" class="avatar avatar--sm" aria-hidden="true">{{ initials }}</span></slot>
		<span class="lbr__b"><span class="lbr__n">{{ name }}</span><span v-if="hint" class="lbr__h">{{ hint }}</span></span>
		<slot name="badge">
			<span v-if="status" class="badge" :class="`badge--${status.tone ?? 'neutral'}`"
				><span v-if="status.dot !== false" class="badge__dot" aria-hidden="true"></span>{{ status.label }}</span
			>
		</slot>
	</button>
	<div v-else class="lbr" :class="{ 'lbr--top': top }">
		<span v-if="rank != null" class="lbr__p">{{ rank }}</span>
		<slot name="avatar"><span v-if="initials" class="avatar avatar--sm" aria-hidden="true">{{ initials }}</span></slot>
		<span class="lbr__b"><span class="lbr__n">{{ name }}</span><span v-if="hint" class="lbr__h">{{ hint }}</span></span>
		<slot name="badge">
			<span v-if="status" class="badge" :class="`badge--${status.tone ?? 'neutral'}`"
				><span v-if="status.dot !== false" class="badge__dot" aria-hidden="true"></span>{{ status.label }}</span
			>
		</slot>
	</div>
</template>
