<script setup lang="ts">
/**
 * Findings — a short list of observations set beside a chart or a summary figure: a toned
 * icon, one plain statement and an optional link to the rows behind it. Each tone has its own
 * icon shape and `sr` word, so it never rests on colour alone. Order problems first; keep it
 * to five or fewer. `compact` drops the discs for use inside a card or under a KPI figure.
 */
import { computed, useAttrs } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import type { EcoFinding, EcoFindingTone } from "./types";

defineOptions({ name: "EcoFindings" });

const props = withDefaults(
	defineProps<{
		items: EcoFinding[];
		/**
		 * Accessible name of the list. Default "Findings", unless a visible heading names it through
		 * an `aria-labelledby` you pass.
		 */
		label?: string;
		compact?: boolean;
	}>(),
	{ label: undefined },
);

const attrs = useAttrs();
/* An aria-labelledby names the list on its own; the default name would only compete with it. */
const ariaLabel = computed(() => props.label ?? (attrs["aria-labelledby"] ? undefined : "Findings"));

const TONES: Record<EcoFindingTone, { icon: string; word: string }> = {
	danger: { icon: "ri-error-warning-line", word: "Problem: " },
	warning: { icon: "ri-alert-line", word: "Check: " },
	success: { icon: "ri-checkbox-circle-line", word: "Good: " },
	neutral: { icon: "ri-information-line", word: "Note: " },
};

const base = useEcoId("finding");

/** Split "**West** sales fell **18%**" into plain and bold runs. */
function runs(text: string) {
	return text.split(/\*\*(.+?)\*\*/g).map((t, i) => ({ t, b: i % 2 === 1 }));
}

const rows = computed(() =>
	props.items.map((f, i) => {
		const tone = f.tone ?? "neutral";
		return { ...f, tone, id: `${base}-${i}`, runs: runs(f.text), ...TONES[tone] };
	}),
);
</script>

<template>
	<ul class="findings" :class="{ 'findings--compact': compact }" :aria-label="ariaLabel">
		<li v-for="r in rows" :key="r.id" class="findings__row" :class="{ [`findings__row--${r.tone}`]: r.tone !== 'neutral' }">
			<i class="findings__ico" :class="r.icon" aria-hidden="true"></i>
			<div class="findings__b">
				<p class="findings__t" :id="r.link ? r.id : undefined">
					<span class="sr">{{ r.word }}</span
					><template v-for="(x, i) in r.runs" :key="i"><b v-if="x.b">{{ x.t }}</b><template v-else>{{ x.t }}</template></template>
				</p>
				<a v-if="r.link" class="link findings__a" :href="r.link.href" :aria-describedby="r.id"
					>{{ r.link.label }}<i class="ri-arrow-right-line arr" aria-hidden="true"></i
				></a>
			</div>
		</li>
	</ul>
</template>
