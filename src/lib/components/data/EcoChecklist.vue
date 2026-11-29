<script setup lang="ts">
/**
 * Checklist — two thin rows that carry an audit trail: `step` for what was satisfied
 * (a tick disc when met, a cross under `step--miss` when not — never colour alone), and
 * `bp` for how a total was reached: a named part, its arithmetic and its contribution.
 */
import type { EcoBreakdownPart, EcoChecklistStep } from "./types";

defineOptions({ name: "EcoChecklist" });

defineProps<{
	/** One step per criterion or prerequisite. */
	steps?: EcoChecklistStep[];
	/** The breakdown under a total. */
	parts?: EcoBreakdownPart[];
}>();
</script>

<template>
	<div>
		<div v-for="(s, i) in steps" :key="`s${i}`" class="step" :class="{ 'step--miss': s.met === false }">
			<span class="step__i" aria-hidden="true"><i :class="s.met === false ? 'ri-close-line' : 'ri-check-line'" aria-hidden="true"></i></span>
			<span class="step__n">{{ s.label }}</span>
			<span v-if="s.score" class="num" style="font-weight: 500">{{ s.score }}</span>
		</div>
		<div v-for="(p, i) in parts" :key="`p${i}`" class="bp">
			<span class="bp__n">{{ p.label }}</span>
			<span v-if="p.formula" class="num">{{ p.formula }}</span>
			<span v-if="p.tag" class="badge badge--neutral">{{ p.tag }}</span>
			<span class="num" style="width: 44px; text-align: right; font-weight: 500">{{ p.value }}</span>
		</div>
		<slot />
	</div>
</template>
