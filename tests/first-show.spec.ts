import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick, ref, type Ref } from "vue";
import { EcoFadeIn } from "../src/lib";
import { FIRST_SHOW_MS, useFirstShow } from "../src/lib/composables/useFirstShow";

const css = readFileSync("src/lib/styles/ecosphere.css", "utf8");
beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("EcoFadeIn", () => {
	const slots = { default: "<p>One</p><p>Two</p>" };

	it("fades what it holds once: the state goes, so showing it again does not replay", async () => {
		const w = mount(EcoFadeIn, { slots });
		expect(w.classes()).toEqual(["fadein", "is-fading"]);
		expect(w.findAll(".fadein > p")).toHaveLength(2);
		await vi.advanceTimersByTimeAsync(2000);
		expect(w.classes()).toEqual(["fadein"]);
	});

	it("shows everything at once with on=false, also when `on` comes later", async () => {
		const w = mount(EcoFadeIn, { props: { on: false }, slots });
		expect(w.classes()).toEqual(["fadein"]);
		await w.setProps({ on: true });
		expect(w.classes()).toEqual(["fadein"]);
	});

	it("animates only where motion is welcome: outside that block nothing hides or delays content", () => {
		const start = css.indexOf("@media (prefers-reduced-motion:no-preference){\n.fadein.is-fading");
		expect(start).toBeGreaterThan(-1);
		const end = css.indexOf("\n}", start);
		const outside = css.slice(0, start) + css.slice(end);
		expect(outside).not.toMatch(/\.is-fading/);
		expect(css.slice(start, end)).toContain("backwards");
	});
});

describe("useFirstShow", () => {
	it("holds the state until `ready`, then ends it once and stays ended", async () => {
		const ready = ref(false);
		let shown!: Ref<boolean>;
		const w = mount({
			setup() {
				shown = useFirstShow(() => true, () => ready.value);
				return () => null;
			},
		});
		await vi.advanceTimersByTimeAsync(FIRST_SHOW_MS * 2);
		expect(shown.value).toBe(true);
		ready.value = true;
		await nextTick();
		await vi.advanceTimersByTimeAsync(FIRST_SHOW_MS);
		expect(shown.value).toBe(false);
		ready.value = false;
		await nextTick();
		ready.value = true;
		await nextTick();
		expect(shown.value).toBe(false);
		expect(vi.getTimerCount()).toBe(0);
		w.unmount();
	});

	it("leaves no timer behind when it goes first", () => {
		const w = mount(EcoFadeIn);
		expect(vi.getTimerCount()).toBe(1);
		w.unmount();
		expect(vi.getTimerCount()).toBe(0);
	});
});
