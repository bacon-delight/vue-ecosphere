<script setup lang="ts">
/**
 * HeroPanelRow — one follow-up in the hero's glass panel (`prow`): initials, a name, a muted
 * hint line, and a chevron. The whole row is the button.
 */
import { computed } from "vue";
import EcoIcon from "../general/EcoIcon.vue";

defineOptions({ name: "EcoHeroPanelRow" });

const props = defineProps<{
	/** Row title (`prow__n`); the default slot overrides it. */
	name: string;
	/** Second line (`prow__h`): "api.internal · 6 days". */
	hint?: string;
	/** Initials in the avatar; derived from `name` when omitted. */
	initials?: string;
	/** Render as a link. */
	href?: string;
}>();

defineEmits<{ click: [event: MouseEvent] }>();

const av = computed(
	() =>
		props.initials ??
		props.name
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w.charAt(0).toUpperCase())
			.join(""),
);
</script>

<template>
	<component :is="href ? 'a' : 'button'" class="prow" :href="href" :type="href ? undefined : 'button'" @click="$emit('click', $event)">
		<span class="prow__av" aria-hidden="true">{{ av }}</span>
		<span class="prow__b">
			<span class="prow__n"><slot>{{ name }}</slot></span>
			<span v-if="hint" class="prow__h">{{ hint }}</span>
		</span>
		<EcoIcon name="arrow-right-s-line" />
	</component>
</template>
