<script setup lang="ts">
/**
 * Timeline — a dated group with a tile, a heading pair, and nested entries under a running
 * rule: versions of a release, stages of a case, roles at an employer. `variant="trail"`
 * turns it into an evidence trail: the stages a value passed through, source first, each
 * with a heading, a status badge, its evidence and a link to that stage's source. Attributes
 * (`class`, `style`, `aria-*`) land on the trail's `ol`, or on the plain `div` around the groups.
 */
import type { EcoTimelineGroup, EcoTrailStage } from "./types";

defineOptions({ name: "EcoTimeline", inheritAttrs: false });

withDefaults(
	defineProps<{
		variant?: "group" | "trail";
		/** Dated groups (variant "group"). Each renders its own `tl` block. */
		groups?: EcoTimelineGroup[];
		/** Stages in order, source first (variant "trail"). */
		stages?: EcoTrailStage[];
		/** Trail: names what is traced ("Evidence for the price of …"). */
		label?: string;
		/** Trail: heading level of each stage name. */
		level?: 2 | 3 | 4 | 5;
	}>(),
	{ variant: "group", level: 3 },
);
/* The groups share one plain wrapper, so class, style and other attributes have an element to
   land on (a fragment of `tl` blocks would drop them). */
</script>

<template>
	<ol v-if="variant === 'trail'" class="tl tl--trail" :aria-label="label" v-bind="$attrs">
		<li v-for="(s, i) in stages" :key="i" class="tl__sub">
			<span class="tl__dot" aria-hidden="true"></span>
			<div class="tl__top">
				<component :is="`h${level}`" class="tl__st">{{ s.title }}</component>
				<span v-if="s.status" class="badge" :class="`badge--${s.status.tone ?? 'neutral'}`"
					><span v-if="s.status.dot !== false" class="badge__dot" aria-hidden="true"></span>{{ s.status.label }}</span
				>
			</div>
			<p v-if="s.meta?.length" class="tl__sh">
				<template v-for="(m, j) in s.meta" :key="j"><i v-if="j > 0" aria-hidden="true"></i>{{ m }}</template>
			</p>
			<p v-for="(d, j) in s.body" :key="`d${j}`" class="tl__d">{{ d }}</p>
			<dl v-if="s.values?.length" class="kv">
				<template v-for="(v, j) in s.values" :key="`v${j}`"><dt>{{ v.term }}</dt><dd>{{ v.detail }}</dd></template>
			</dl>
			<a v-if="s.link" class="link" :href="s.link.href">{{ s.link.label }}<i class="ri-arrow-right-up-line" aria-hidden="true"></i></a>
		</li>
	</ol>
	<div v-else v-bind="$attrs">
		<div v-for="(g, gi) in groups" :key="gi" class="tl">
			<p v-if="g.when" class="tl__when">{{ g.when }}</p>
			<div class="tl__item">
				<span v-if="g.tile" class="tl__tile" aria-hidden="true">{{ g.tile }}</span>
				<div class="tl__b">
					<p class="tl__co">{{ g.title }}</p>
					<p v-if="g.heading" class="tl__h">{{ g.heading }}</p>
					<div v-if="g.entries?.length" class="tl__subs">
						<div v-for="(e, ei) in g.entries" :key="ei" class="tl__sub">
							<span class="tl__dot" aria-hidden="true"></span>
							<p class="tl__st">{{ e.title }}</p>
							<p v-if="e.span || e.meta?.length" class="tl__sh">
								<template v-if="e.span">{{ e.span }}</template>
								<template v-for="(m, mi) in e.meta" :key="mi"
									><i v-if="e.span || mi > 0" aria-hidden="true"></i>{{ m }}</template
								>
							</p>
							<p v-if="e.description" class="tl__d">{{ e.description }}</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>
