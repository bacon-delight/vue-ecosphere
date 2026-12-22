import { onBeforeUnmount, watch, type Ref } from "vue";

/**
 * Internal: tell the parent (`update:unusable`) while a field shows text that cannot be used, so
 * that is not the model's value. Told at once, inside the event that caused it, so a Save pressed
 * next already knows; taken back when the field goes away.
 */
export function useUnusable(unusable: Ref<boolean>, bad: Ref<boolean>) {
	watch(bad, (v) => (unusable.value = v), { flush: "sync" });
	onBeforeUnmount(() => {
		if (bad.value) unusable.value = false;
	});
}
