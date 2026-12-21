import { computed, ref, type ComputedRef, type WritableComputedRef } from "vue";
import type { EcoTheme } from "../components/forms/types";

export interface EcoThemeOptions {
	/** Name the choice is stored under, in localStorage and in the cookie. Default `"ecosphere-theme"`. */
	storageKey?: string;
	/** The theme when nothing is stored. Default `"light"`. */
	fallback?: EcoTheme;
	/**
	 * Also keep the choice in a cookie on this domain (`".example.com"`), so every app on its
	 * subdomains opens in the same theme. The cookie wins over localStorage when both are set.
	 */
	cookieDomain?: string;
}

export interface EcoThemeControls {
	/** The choice: `"light"`, `"dark"` or `"auto"`. Setting it applies and stores it. */
	theme: WritableComputedRef<EcoTheme>;
	/** What is on screen: `"auto"` resolved against the device. */
	resolved: ComputedRef<"light" | "dark">;
	setTheme: (theme: EcoTheme) => void;
	/** The other of light and dark, whatever the device says: for a one-tap button. */
	toggleTheme: () => void;
}

const THEMES: readonly EcoTheme[] = ["light", "dark", "auto"];
const isTheme = (v: unknown): v is EcoTheme => THEMES.includes(v as EcoTheme);

/** One shared state per storage key, so every switch on the page shows the same choice. */
const shared = new Map<string, EcoThemeControls>();

/**
 * The page's theme: reads the stored choice, sets `data-theme` on the root element, follows the
 * device while the choice is `"auto"`, and remembers a new choice. Every caller with the same
 * `storageKey` shares one state. Safe on the server, where it returns the fallback and touches
 * nothing. Apply the stored value before first paint with a small inline script (see the docs),
 * or a dark reader sees a light flash.
 */
export function useEcoTheme(options: EcoThemeOptions = {}): EcoThemeControls {
	const { storageKey = "ecosphere-theme", fallback = "light", cookieDomain } = options;
	const client = typeof window !== "undefined";
	const existing = client ? shared.get(storageKey) : undefined;
	if (existing) return existing;

	function read(): EcoTheme {
		let saved: string | null | undefined = document.cookie.match(new RegExp(`(?:^|; )${storageKey}=([^;]+)`))?.[1];
		try {
			saved = saved || window.localStorage.getItem(storageKey);
		} catch {
			/* storage blocked: the cookie or the fallback decides */
		}
		return isTheme(saved) ? saved : fallback;
	}

	function store(theme: EcoTheme) {
		if (cookieDomain) {
			document.cookie = `${storageKey}=${theme}; path=/; max-age=31536000; samesite=lax; domain=${cookieDomain}`;
		}
		try {
			window.localStorage.setItem(storageKey, theme);
		} catch {
			/* storage blocked: the choice lasts for this visit */
		}
	}

	/** Ecosphere's light look is the `default` theme. */
	function apply() {
		document.documentElement.setAttribute("data-theme", choice.value === "light" ? "default" : choice.value);
	}

	const media = client && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
	const choice = ref<EcoTheme>(client ? read() : fallback);
	const deviceDark = ref(Boolean(media?.matches));

	function setTheme(theme: EcoTheme) {
		if (!isTheme(theme)) return;
		choice.value = theme;
		if (!client) return;
		store(theme);
		apply();
	}

	const resolved = computed<"light" | "dark">(() =>
		choice.value === "auto" ? (deviceDark.value ? "dark" : "light") : choice.value,
	);
	const controls: EcoThemeControls = {
		theme: computed({ get: () => choice.value, set: setTheme }),
		resolved,
		setTheme,
		toggleTheme: () => setTheme(resolved.value === "dark" ? "light" : "dark"),
	};

	if (client) {
		media?.addEventListener?.("change", (e) => (deviceDark.value = e.matches));
		apply();
		shared.set(storageKey, controls);
	}
	return controls;
}
