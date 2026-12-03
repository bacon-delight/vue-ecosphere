import { computed, useAttrs } from "vue";

/**
 * Internal: split fallthrough attributes so `class`/`style` land on the `field` wrapper
 * and everything else (name, autocomplete, inputmode, listeners) on the native control. A passed
 * `aria-describedby` is kept and merged with the field's own hint or error through `describedBy`.
 * Use with `defineOptions({ inheritAttrs: false })`.
 */
export function useFieldAttrs() {
	const attrs = useAttrs();
	const rootAttrs = computed(() => ({
		class: attrs.class,
		style: attrs.style,
	}));
	// aria-describedby is merged by `describedBy`, not passed through: the field's own binding would
	// otherwise replace the caller's ids (or drop them when there is no hint or error).
	const controlAttrs = computed(() => {
		const { class: _c, style: _s, "aria-describedby": _d, ...rest } = attrs;
		return rest;
	});
	/** The control's `aria-describedby`: the field's own hint or error id, then any ids the caller passed. */
	function describedBy(own?: string): string | undefined {
		const ids = [own, attrs["aria-describedby"]].filter((v) => typeof v === "string" && v.trim()).join(" ");
		return ids || undefined;
	}
	return { rootAttrs, controlAttrs, describedBy };
}
