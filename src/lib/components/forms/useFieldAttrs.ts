import { computed, useAttrs } from "vue";

/**
 * Internal: split fallthrough attributes so `class`/`style` land on the `field` wrapper
 * and everything else (name, autocomplete, inputmode, listeners) on the native control.
 * Use with `defineOptions({ inheritAttrs: false })`.
 */
export function useFieldAttrs() {
	const attrs = useAttrs();
	const rootAttrs = computed(() => ({
		class: attrs.class,
		style: attrs.style,
	}));
	const controlAttrs = computed(() => {
		const { class: _c, style: _s, ...rest } = attrs;
		return rest;
	});
	return { rootAttrs, controlAttrs };
}
