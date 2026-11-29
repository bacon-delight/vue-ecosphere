<script setup lang="ts">
/**
 * SourceRow — a document the system has ingested: a spine, the title, its extent, and
 * whether it is indexed yet. A stack of spines reads as a shelf. For a general file or
 * attachment row, use ListRow; this one is for sources a system reasons over.
 */
import { computed } from "vue";
import type { EcoDataBadge } from "./types";

defineOptions({ name: "EcoSourceRow" });

const props = defineProps<{
	title: string;
	/** Pages, chapters, question count — "412 pages · chapters 1–12". */
	extent?: string;
	/** Indexed / Indexing / Not uploaded. */
	status?: EcoDataBadge;
	/** Spine colour (any CSS colour or token). Without it or `coverImage` the spine is a `ph` placeholder. */
	coverColor?: string;
	/** Spine image URL. */
	coverImage?: string;
}>();

const spineStyle = computed(() => {
	if (props.coverImage) return { backgroundImage: `url("${props.coverImage}")`, backgroundSize: "cover" };
	if (props.coverColor) return { background: props.coverColor };
	return undefined;
});
</script>

<template>
	<div class="src">
		<span class="src__t" :class="{ ph: !coverColor && !coverImage }" :style="spineStyle" aria-hidden="true"></span>
		<span class="src__b"><span class="src__n">{{ title }}</span><span class="src__h">{{ extent ?? "—" }}</span></span>
		<slot name="badge">
			<span v-if="status" class="badge" :class="`badge--${status.tone ?? 'neutral'}`"
				><span v-if="status.dot !== false" class="badge__dot" aria-hidden="true"></span>{{ status.label }}</span
			>
		</slot>
	</div>
</template>
