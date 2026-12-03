/**
 * Light or dark for the docs site. With no choice stored, the site follows the system setting
 * (data-theme="auto"); the switch stores an explicit "light" or "dark". index.html applies the
 * stored choice before the first paint, so a dark reader never sees a white flash.
 */
import { ref } from "vue";

export type Theme = "light" | "dark";
const KEY = "ecosphere-theme";

function systemDark() {
	return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}
function stored(): Theme | null {
	try {
		const v = window.localStorage.getItem(KEY);
		return v === "light" || v === "dark" ? v : null;
	} catch {
		return null;
	}
}

/** The theme in effect right now. */
export const theme = ref<Theme>(typeof window === "undefined" ? "light" : (stored() ?? (systemDark() ? "dark" : "light")));

if (typeof window !== "undefined") {
	window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
		if (!stored()) theme.value = e.matches ? "dark" : "light";
	});
}

export function toggleTheme() {
	theme.value = theme.value === "dark" ? "light" : "dark";
	document.documentElement.dataset.theme = theme.value === "dark" ? "dark" : "default";
	try {
		window.localStorage.setItem(KEY, theme.value);
	} catch {
		/* storage blocked: the choice lasts for this visit */
	}
}
