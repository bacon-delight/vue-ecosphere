<script setup lang="ts">
/**
 * The Ecosphere landing background: three radial gradients drifting and rotating
 * at co-prime periods so the pattern never visibly repeats. Same motion as the
 * original v0 landing page, recoloured to the system's blues. Motion stops under
 * `prefers-reduced-motion`. Place it inside a `position: relative` container.
 */
import { computed } from "vue";
import { useEcoId } from "../../composables/useEcoId";

defineOptions({ name: "EcoAuroraBackground" });

const props = withDefaults(
	defineProps<{
		/** Three gradient colours as `r, g, b` triplets. Defaults to accent, p3 and p1. */
		colors?: [string, string, string];
		/** Opacity of the `--app-canvas` veil laid over the colour (0 = none). */
		veil?: number;
	}>(),
	{ colors: () => ["29, 87, 166", "92, 151, 234", "130, 180, 251"], veil: 0.55 },
);

const uid = useEcoId("aurora");
const ids = computed(() => [0, 1, 2].map((i) => `${uid}-g${i}`));

// Focal drift of each gradient: [start fx, period, max drift] — from the original.
const grads = [
	{ fx: "0.441602%", dur: "34s", to: "3%" },
	{ fx: "2.68147%", dur: "23.5s", to: "3%" },
	{ fx: "0.836536%", dur: "21.5s", to: "3%" },
];
// Each rect: start position, x/y drift, rotation period and direction — from the original.
const rects = [
	{ x: "13.744%", y: "1.18473%", rot: 334.41, xv: "25%;0%;25%", xd: "20s", yv: "0%;25%;0%", yd: "21s", rd: "7s", from: "0 50 50", to: "360 50 50" },
	{ x: "-2.17916%", y: "35.4267%", rot: 255.072, xv: "-25%;0%;-25%", xd: "23s", yv: "0%;50%;0%", yd: "24s", rd: "12s", from: "0 50 50", to: "360 50 50" },
	{ x: "9.00483%", y: "14.5733%", rot: 139.903, xv: "0%;25%;0%", xd: "25s", yv: "0%;25%;0%", yd: "12s", rd: "9s", from: "360 50 50", to: "0 50 50" },
];
</script>

<template>
	<div class="eco-aurora" aria-hidden="true">
		<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
			<defs>
				<radialGradient v-for="(g, i) in grads" :id="ids[i]" :key="i" cx="50%" cy="50%" :fx="g.fx" fy="50%" r=".5">
					<animate attributeName="fx" :dur="g.dur" :values="`0%;${g.to};0%`" repeatCount="indefinite" />
					<stop offset="0%" :stop-color="`rgba(${props.colors[i]}, 1)`" />
					<stop offset="100%" :stop-color="`rgba(${props.colors[i]}, 0)`" />
				</radialGradient>
			</defs>
			<rect
				v-for="(r, i) in rects"
				:key="i"
				:x="r.x"
				:y="r.y"
				width="100%"
				height="100%"
				:fill="`url(#${ids[i]})`"
				:transform="`rotate(${r.rot} 50 50)`"
			>
				<animate attributeName="x" :dur="r.xd" :values="r.xv" repeatCount="indefinite" />
				<animate attributeName="y" :dur="r.yd" :values="r.yv" repeatCount="indefinite" />
				<animateTransform
					attributeName="transform"
					type="rotate"
					:from="r.from"
					:to="r.to"
					:dur="r.rd"
					repeatCount="indefinite"
				/>
			</rect>
		</svg>
		<div v-if="veil > 0" class="eco-aurora__veil" :style="{ opacity: veil }"></div>
	</div>
</template>
