<script setup lang="ts">
/**
 * Toaster — the fixed bottom-left `toasts` stack that shows what `useToast()` pushes,
 * newest at the bottom. Mount it once near the root of the app.
 */
import { computed } from "vue";
import EcoToast from "./EcoToast.vue";
import { useToast } from "./useToast";

defineOptions({ name: "EcoToaster" });

withDefaults(defineProps<{ /** Teleport target (default `body`). */ to?: string }>(), { to: "body" });

const { toasts, dismiss } = useToast();
/* `.toasts` is a column-reverse flex: the first child sits at the bottom, so newest first. */
const ordered = computed(() => [...toasts].reverse());

function act(id: number, fn?: () => void) {
	fn?.();
	dismiss(id);
}
</script>

<template>
	<Teleport :to="to">
		<!-- The list is the live region: it is always in the page, so screen readers read each
		     toast added to it. The toasts themselves are not live regions too. -->
		<div class="toasts" aria-live="polite" aria-relevant="additions text" aria-atomic="false">
			<EcoToast
				:live="false"
				v-for="t in ordered"
				:key="t.id"
				:title="t.title"
				:description="t.description"
				:tone="t.tone"
				:icon="t.icon"
				:action="t.action"
				:dismissible="t.dismissible"
				:leaving="t.leaving"
				@dismiss="dismiss(t.id)"
				@action="act(t.id, t.onAction)"
			/>
		</div>
	</Teleport>
</template>
