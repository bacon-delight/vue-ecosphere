import { useId } from "vue";

/** Stable, SSR-safe id for label/for, aria-controls and SVG gradient ids. */
export function useEcoId(prefix = "eco"): string {
	return `${prefix}-${useId()}`;
}
