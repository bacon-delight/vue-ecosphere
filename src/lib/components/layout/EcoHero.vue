<script setup lang="ts">
/**
 * Hero — the dashboard moment: the one gradient wash per screen (with noise), a big count,
 * a line with its key words in white (`hi`), on-fill CTAs and an optional glass panel of
 * follow-ups beside it. Never put it behind data. Buttons inside take `onfill` / `ghostfill`.
 */
defineOptions({ name: "EcoHero" });

withDefaults(
	defineProps<{
		/** On-fill eyebrow, usually the date ("Saturday, 8 August"). */
		eyebrow?: string;
		/** The figure (`hero__n`). */
		count?: number | string;
		/** Unit after the figure ("requests"). */
		unit?: string;
		/** The line under the count, before the highlighted part. */
		line?: string;
		/** The words set in white (`hi`). */
		highlight?: string;
		/** Text after the highlighted part. */
		lineEnd?: string;
		/** One or two sentences under the line. */
		sub?: string;
		/** Figure in the side panel's head (`panel__n`). */
		panelCount?: number | string;
		/** Label in the side panel's head ("Reminders due"). */
		panelLabel?: string;
		/** Heading level of the line. */
		as?: "h1" | "h2" | "p";
	}>(),
	{ as: "h1" },
);
</script>

<template>
	<section class="hero noise">
		<div class="wash" aria-hidden="true"></div>
		<div class="wash wash--b" aria-hidden="true"></div>
		<div class="hero__main">
			<p v-if="eyebrow || $slots.eyebrow" class="eyebrow eyebrow--onfill"><slot name="eyebrow">{{ eyebrow }}</slot></p>
			<p v-if="count != null || unit" class="hero__count">
				<span class="hero__n">{{ count }}</span><span v-if="unit" class="hero__unit">{{ unit }}</span>
			</p>
			<component :is="as" v-if="line || highlight || lineEnd || $slots.line" class="hero__line">
				<slot name="line">{{ line }}<template v-if="highlight">{{ " " }}<span class="hi">{{ highlight }}</span></template><template v-if="lineEnd">{{ " " + lineEnd }}</template></slot>
			</component>
			<p v-if="sub || $slots.sub" class="hero__sub"><slot name="sub">{{ sub }}</slot></p>
			<div v-if="$slots.cta" class="hero__cta"><slot name="cta" /></div>
			<slot />
		</div>
		<div v-if="$slots.panel || panelLabel || panelCount != null" class="panel">
			<div class="panel__head">
				<span v-if="panelCount != null" class="panel__n">{{ panelCount }}</span>
				<p v-if="panelLabel" class="eyebrow eyebrow--onfill">{{ panelLabel }}</p>
			</div>
			<slot name="panel" />
			<div v-if="$slots['panel-foot']" class="panel__foot"><slot name="panel-foot" /></div>
		</div>
	</section>
</template>
