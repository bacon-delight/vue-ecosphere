<script setup lang="ts">
/**
 * ValueChange — one value moving from before to after: the old value struck through, an
 * arrow, the new value and a signed badge. Every visual part is hidden from assistive tech and
 * an `sr` sentence says the change. Without `from`, it shows the value alone (unchanged / new).
 * Sign the badge with a true minus (U+2212). Neutral unless up or down is plainly better.
 */
import { computed } from "vue";
import type { EcoDataBadgeTone } from "./types";

defineOptions({ name: "EcoValueChange" });

const props = withDefaults(
	defineProps<{
		from?: string | number;
		to: string | number;
		/** Badge text: "+5.6%", "−3.2%", "No change", "New". */
		change?: string;
		tone?: EcoDataBadgeTone;
		/** The sentence a screen reader hears; defaults to "From A to B, change". */
		label?: string;
	}>(),
	{ tone: "neutral" },
);

const sentence = computed(
	() =>
		props.label ??
		(props.from != null ? `From ${props.from} to ${props.to}${props.change ? `, ${props.change}` : ""}` : `${props.to}${props.change ? `, ${props.change}` : ""}`),
);
</script>

<template>
	<p class="vchange">
		<span class="sr">{{ sentence }}</span>
		<template v-if="from != null">
			<span class="vchange__old" aria-hidden="true">{{ from }}</span>
			<i class="vchange__arr ri-arrow-right-line" aria-hidden="true"></i>
		</template>
		<span class="vchange__new" aria-hidden="true">{{ to }}</span>
		<span v-if="change" class="badge" :class="`badge--${tone}`" aria-hidden="true">{{ change }}</span>
	</p>
</template>
