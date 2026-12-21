import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import { mount } from "@vue/test-utils";
import { EcoMenu, EcoThemeSwitch, useEcoTheme, type EcoTheme } from "../src/lib";

const css = readFileSync("src/lib/styles/ecosphere.css", "utf8");

describe("EcoThemeSwitch", () => {
	it("icons: a radio group of three named icons, one of them checked and in the tab order", () => {
		const w = mount(EcoThemeSwitch, { props: { modelValue: "dark" } });
		expect(w.classes()).toEqual(["themesw", "themesw--icons"]);
		const group = w.get(".seg");
		expect(group.attributes("role")).toBe("radiogroup");
		expect(group.attributes("aria-label")).toBe("Theme");
		const buttons = w.findAll("button");
		expect(buttons.map((b) => b.attributes("aria-label"))).toEqual(["Light", "Dark", "Match device"]);
		expect(buttons.map((b) => b.attributes("role"))).toEqual(["radio", "radio", "radio"]);
		expect(buttons.map((b) => b.attributes("aria-checked"))).toEqual(["false", "true", "false"]);
		expect(buttons.map((b) => b.attributes("tabindex"))).toEqual(["-1", "0", "-1"]);
		expect(buttons.map((b) => b.get("i").classes()[0])).toEqual(["ri-sun-line", "ri-moon-line", "ri-computer-line"]);
		expect(buttons[1].classes()).toContain("on");
		expect(w.find(".themesw__label").exists()).toBe(false);
	});

	it("labels: the names are visible, so the buttons carry no aria-label or title", () => {
		const w = mount(EcoThemeSwitch, { props: { variant: "labels", labels: { auto: "Auto" } } });
		expect(w.classes()).toContain("themesw--labels");
		const buttons = w.findAll("button");
		expect(buttons.map((b) => b.text())).toEqual(["Light", "Dark", "Auto"]);
		expect(buttons.every((b) => b.attributes("aria-label") === undefined && b.attributes("title") === undefined)).toBe(true);
	});

	it("inline: the visible label names the group", () => {
		const w = mount(EcoThemeSwitch, { props: { variant: "inline", label: "Appearance" } });
		const label = w.get(".themesw__label");
		expect(label.text()).toBe("Appearance");
		expect(w.get(".seg").attributes("aria-labelledby")).toBe(label.attributes("id"));
		expect(w.get(".seg").attributes("aria-label")).toBeUndefined();
	});

	it("updates the model on click, and the arrow keys select as they move", async () => {
		const theme = ref<EcoTheme>("light");
		const w = mount(
			defineComponent({
				render: () => h(EcoThemeSwitch, { modelValue: theme.value, "onUpdate:modelValue": (v: EcoTheme) => (theme.value = v) }),
			}),
			{ attachTo: document.body },
		);
		await w.findAll("button")[2].trigger("click");
		expect(theme.value).toBe("auto");
		// Right from the last wraps to the first; left from the first wraps to the last.
		await w.findAll("button")[2].trigger("keydown", { key: "ArrowRight" });
		expect(theme.value).toBe("light");
		expect(document.activeElement).toBe(w.findAll("button")[0].element);
		await w.findAll("button")[0].trigger("keydown", { key: "ArrowLeft" });
		expect(theme.value).toBe("auto");
		w.unmount();
	});

	it("menu: the choices are menu entries the menu's arrow keys reach, and picking one keeps the menu open", async () => {
		const theme = ref<EcoTheme>("light");
		const w = mount(
			defineComponent({
				render: () =>
					h(
						EcoMenu,
						{ items: [{ label: "Profile", value: "profile" }], label: "Account" },
						{
							trigger: ({ attrs }: { attrs: Record<string, unknown> }) => h("button", { ...attrs, class: "t" }, "Account"),
							default: () =>
								h(EcoThemeSwitch, {
									variant: "inline",
									menu: true,
									modelValue: theme.value,
									"onUpdate:modelValue": (v: EcoTheme) => (theme.value = v),
								}),
						},
					),
			}),
			{ attachTo: document.body },
		);
		await w.get(".t").trigger("click");
		await nextTick();
		expect(w.get(".themesw .seg").attributes("role")).toBe("group");
		const choices = w.findAll(".themesw button");
		expect(choices.map((b) => b.attributes("role"))).toEqual(["menuitemradio", "menuitemradio", "menuitemradio"]);
		expect(choices.every((b) => b.classes().includes("menu__opt") && b.attributes("tabindex") === "-1")).toBe(true);
		// Down from Profile lands on the first choice; right moves along the row without choosing.
		await w.get(".menu__opt").trigger("keydown", { key: "ArrowDown" });
		expect(document.activeElement).toBe(choices[0].element);
		await choices[0].trigger("keydown", { key: "ArrowRight" });
		expect(document.activeElement).toBe(choices[1].element);
		expect(theme.value).toBe("light");
		await choices[1].trigger("click");
		expect(theme.value).toBe("dark");
		expect(w.get(".menu").classes()).toContain("is-open");
		w.unmount();
	});

	it("keeps its look inside a menu and its size for touch", () => {
		expect(css).toContain(".themesw__seg button.menu__opt:hover{background:none");
		expect(css).toMatch(/@media \(pointer:coarse\)\{[^}]*\}?[\s\S]*?\.themesw__seg button\{height:36px;min-width:44px\}/);
	});
});

describe("useEcoTheme", () => {
	beforeEach(() => {
		localStorage.clear();
		document.documentElement.removeAttribute("data-theme");
	});

	it("applies the stored choice, and stores and applies a new one", () => {
		localStorage.setItem("t-one", "dark");
		const { theme, resolved, setTheme } = useEcoTheme({ storageKey: "t-one" });
		expect(theme.value).toBe("dark");
		expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
		theme.value = "auto";
		expect(document.documentElement.getAttribute("data-theme")).toBe("auto");
		expect(localStorage.getItem("t-one")).toBe("auto");
		setTheme("light");
		// Ecosphere's light look is the `default` theme.
		expect(document.documentElement.getAttribute("data-theme")).toBe("default");
		expect(resolved.value).toBe("light");
	});

	it("falls back when nothing valid is stored, toggles between light and dark, and shares state per key", () => {
		localStorage.setItem("t-two", "sepia");
		const first = useEcoTheme({ storageKey: "t-two", fallback: "dark" });
		expect(first.theme.value).toBe("dark");
		first.toggleTheme();
		expect(first.theme.value).toBe("light");
		expect(useEcoTheme({ storageKey: "t-two" })).toBe(first);
	});
});
