<script setup lang="ts">
/**
 * QuestionItem — a question as it appears in a paper or a marked script: number, question,
 * marks, and what hangs off it — `cite` chips for where it came from (an unattributed
 * question is one a teacher has to verify), or Checklist steps as its mark scheme.
 */
import { computed } from "vue";
import EcoChecklist from "./EcoChecklist.vue";
import type { EcoChecklistStep } from "./types";

defineOptions({ name: "EcoQuestionItem" });

const props = defineProps<{
	number: number | string;
	question?: string;
	/** A number renders as "5 marks"; a string is shown as given. */
	marks?: number | string;
	/** Provenance chips: "NCERT Physics 11 · ch 7.4". */
	sources?: string[];
	/** A neutral badge after the sources, e.g. the cognitive level "Apply". */
	tag?: string;
	/** Mark scheme, one step per criterion with the marks awarded. */
	steps?: EcoChecklistStep[];
}>();

const marksText = computed(() =>
	typeof props.marks === "number" ? `${props.marks} ${props.marks === 1 ? "mark" : "marks"}` : props.marks,
);
</script>

<template>
	<div class="qitem">
		<div class="qitem__top">
			<span class="qitem__no">{{ number }}</span>
			<p class="qitem__q"><slot>{{ question }}</slot></p>
			<span v-if="marksText" class="qitem__m">{{ marksText }}</span>
		</div>
		<div v-if="sources?.length || tag" class="qitem__f">
			<span v-for="s in sources" :key="s" class="cite"><i class="ri-book-2-line" aria-hidden="true"></i>{{ s }}</span>
			<span v-if="tag" class="badge badge--neutral">{{ tag }}</span>
		</div>
		<div v-if="steps?.length" style="margin: 14px 0 0 32px"><EcoChecklist :steps="steps" /></div>
		<slot name="footer" />
	</div>
</template>
