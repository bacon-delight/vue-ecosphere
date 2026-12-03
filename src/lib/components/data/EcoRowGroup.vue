<script setup lang="ts">
/**
 * RowGroup — a titled band with its rows underneath: the unit you repeat when a list is
 * ranked or bucketed rather than flat. The band dot takes the same `dot1`…`dot6` ramp as
 * `score`, so a group's colour and its rows' scores agree. Two or three groups per view.
 */
import EcoRowItem from "./EcoRowItem.vue";
import type { EcoRowItemData, EcoScoreStep } from "./types";

defineOptions({ name: "EcoRowGroup" });

withDefaults(
	defineProps<{
		title: string;
		/** Band dot / default score step, 1…6. */
		tone?: EcoScoreStep;
		/** Heading level of the band title. */
		level?: 2 | 3 | 4;
		/** Rows as data; or put `EcoRowItem`s in the default slot. */
		items?: EcoRowItemData[];
	}>(),
	{ tone: 1, level: 2 },
);

const emit = defineEmits<{
	open: [item: EcoRowItemData];
	save: [item: EcoRowItemData];
	action: [item: EcoRowItemData];
}>();
</script>

<template>
	<div class="rowgroup">
		<div class="rowgroup__head">
			<span class="rowgroup__dot" :class="`dot${tone}`" aria-hidden="true"></span>
			<component :is="`h${level}`" class="rowgroup__t">{{ title }}</component>
			<span class="rowgroup__rule" aria-hidden="true"></span>
		</div>
		<slot>
			<EcoRowItem
				v-for="item in items"
				:key="item.id"
				:name="item.name"
				:hint="item.hint"
				:initials="item.initials"
				:score="item.score"
				:score-tone="item.scoreTone ?? tone"
				:status="item.status"
				:saved="!!item.saved"
				@open="emit('open', item)"
				@save="emit('save', item)"
				@action="emit('action', item)"
			>
				<template v-if="$slots.actions" #actions><slot name="actions" :item="item" /></template>
			</EcoRowItem>
		</slot>
	</div>
</template>
