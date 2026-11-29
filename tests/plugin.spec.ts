import { describe, expect, it } from "vitest";
import { createApp, defineComponent, h } from "vue";
import { mount } from "@vue/test-utils";
import Ecosphere, { EcoButton, EcoIcon, EcoAuroraBackground } from "../src/lib";

describe("plugin", () => {
	it("registers every Eco* export globally with the default prefix", () => {
		const app = createApp(defineComponent({ render: () => h("div") }));
		app.use(Ecosphere);
		expect(app.component("EcoButton")).toBe(EcoButton);
		expect(app.component("EcoIcon")).toBe(EcoIcon);
	});

	it("honours a custom prefix and opting out", () => {
		const a = createApp(defineComponent({ render: () => h("div") }));
		a.use(Ecosphere, { prefix: "Ui" });
		expect(a.component("UiButton")).toBe(EcoButton);

		const b = createApp(defineComponent({ render: () => h("div") }));
		b.use(Ecosphere, { components: false });
		expect(b.component("EcoButton")).toBeUndefined();
	});
});

describe("EcoButton", () => {
	it("maps variant and size to BEM modifiers", () => {
		const w = mount(EcoButton, {
			props: { variant: "primary", size: "sm", icon: "add-line" },
			slots: { default: "New" },
		});
		expect(w.classes()).toEqual(
			expect.arrayContaining(["btn", "btn--primary", "btn--sm"]),
		);
		expect(w.find("i.ri-add-line").attributes("aria-hidden")).toBe("true");
		expect(w.attributes("type")).toBe("button");
	});

	it("renders an anchor for href and a button when disabled", () => {
		expect(
			mount(EcoButton, { props: { href: "/x" } }).element.tagName,
		).toBe("A");
		expect(
			mount(EcoButton, { props: { href: "/x", disabled: true } }).element
				.tagName,
		).toBe("BUTTON");
	});
});

describe("EcoIcon", () => {
	it("is decorative unless labelled", () => {
		expect(
			mount(EcoIcon, { props: { name: "add-line" } }).attributes(
				"aria-hidden",
			),
		).toBe("true");
		const labelled = mount(EcoIcon, {
			props: { name: "ri-alert-line", label: "Warning" },
		});
		expect(labelled.classes()).toContain("ri-alert-line");
		expect(labelled.attributes("role")).toBe("img");
	});
});

describe("EcoAuroraBackground", () => {
	it("renders three gradients with unique ids per instance", () => {
		// useId is unique within one app, so render two instances side by side.
		const w = mount(
			defineComponent({
				render: () =>
					h("div", [h(EcoAuroraBackground), h(EcoAuroraBackground)]),
			}),
		);
		const ids = w.findAll("radialGradient").map((g) => g.attributes("id"));
		expect(ids).toHaveLength(6);
		expect(new Set(ids).size).toBe(6);
		expect(w.findAll("rect")).toHaveLength(6);
	});
});
