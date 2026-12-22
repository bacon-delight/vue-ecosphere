import { inject, onBeforeUnmount, watch, type Ref } from "vue";
import { FIELD_GROUP } from "./fieldGroup";

/**
 * Internal: tell the parent (`update:unusable`) and the `EcoFieldGroup` around it while a field shows
 * text that cannot be used, so that is not the model's value. Told at once, inside the event that
 * caused it, so a Save pressed next already knows; taken back when the field goes away. A page that
 * clears its flag while the text is still there hears it once more. Once for each `text`, or a page
 * that answers every `true` with `false` would never come to rest; and only that way round: were
 * `false` repeated too, two fields on one flag would answer each other without end.
 */
export function useUnusable(unusable: Ref<boolean>, bad: Ref<boolean>, text: Ref<unknown>) {
	const group = inject(FIELD_GROUP, null);
	const id = Symbol("eco-field");
	function tell(v: boolean) {
		unusable.value = v;
		group?.set(id, v);
	}
	let repeated = false;
	watch(bad, tell, { flush: "sync" });
	watch(
		text,
		() => {
			repeated = false;
			if (bad.value) group?.set(id, true); // another text: the group may repeat itself too
		},
		{ flush: "sync" },
	);
	watch(unusable, (v) => {
		if (v || !bad.value || repeated) return;
		repeated = true;
		unusable.value = true;
	});
	onBeforeUnmount(() => {
		if (bad.value) tell(false);
	});
}
