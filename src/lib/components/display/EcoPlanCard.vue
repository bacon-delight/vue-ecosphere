<script setup lang="ts">
/**
 * PlanCard — a price card: eyebrow (what it is filed under), a promise as the title (what is
 * being bought), the price with its period, what is included, and one action. `picked` marks the
 * recommended plan with the selection ring and makes its button the one primary in the set —
 * exactly one of each. Lead every list after the first with "Everything in <previous>".
 * Lay several out in a `cg cg--3` grid; `plan__f` keeps the buttons on one baseline.
 */
import EcoButton from "../actions/EcoButton.vue";
import EcoIcon from "../general/EcoIcon.vue";

defineOptions({ name: "EcoPlanCard" });

withDefaults(
	defineProps<{
		/** Tier name ("Foundation"). */
		eyebrow?: string;
		/** The promise ("Practice that marks itself"). */
		title: string;
		/** Price figure ("₹499"). */
		price: string;
		/** Period beside the price ("/ month"). */
		period?: string;
		/** What is included. The `features` slot overrides the list items. */
		features?: string[];
		/** Button label. The `action` slot overrides the button. */
		actionLabel?: string;
		/** The recommended plan (`plan--pick`, primary button). */
		picked?: boolean;
	}>(),
	{ features: () => [], actionLabel: "Choose this plan" },
);

const emit = defineEmits<{ choose: [event: MouseEvent] }>();
</script>

<template>
	<div :class="['plan', { 'plan--pick': picked }]">
		<p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
		<h3 class="card-title" style="margin-top: 8px; font-size: 17px">{{ title }}</h3>
		<div class="plan__p"><b>{{ price }}</b><span v-if="period">{{ period }}</span></div>
		<ul class="plan__l">
			<slot name="features">
				<li v-for="f in features" :key="f"><EcoIcon name="check-line" />{{ f }}</li>
			</slot>
		</ul>
		<div class="plan__f">
			<slot name="action">
				<EcoButton :variant="picked ? 'primary' : 'secondary'" wide @click="emit('choose', $event)">{{ actionLabel }}</EcoButton>
			</slot>
		</div>
	</div>
</template>
