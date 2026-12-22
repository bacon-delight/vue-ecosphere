import { nextTick, type Ref } from "vue";

/**
 * Internal: offer a value to the parent, then show what the parent holds. A parent that binds
 * `:model-value` and `@update:model-value` may refuse the value, or take it only after a question,
 * so once it has had its tick `show` puts the model back in the field. A value taken later arrives
 * as a change of the model. The same value offered again within that tick (a script that moves the
 * focus sends `change` and `focusout` in one go) is offered once.
 */
export function useOffer<T>(model: Ref<T>, show: () => void) {
	let waiting = false;
	let last: T;
	return (value: T) => {
		if (waiting && value === last) return;
		waiting = true;
		last = value;
		model.value = value;
		nextTick(() => {
			waiting = false;
			show();
		});
	};
}
