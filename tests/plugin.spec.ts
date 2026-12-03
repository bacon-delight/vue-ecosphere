import { describe, expect, it, vi } from "vitest";
import { createApp, defineComponent, h } from "vue";
import { mount } from "@vue/test-utils";
import Ecosphere, {
	EcoButton,
	EcoConfirmHost,
	EcoIcon,
	EcoIconButton,
	EcoAuroraBackground,
	EcoSpinner,
} from "../src/lib";

describe("plugin", () => {
	it("registers every Eco* export globally with the default prefix", () => {
		const app = createApp(defineComponent({ render: () => h("div") }));
		app.use(Ecosphere);
		expect(app.component("EcoButton")).toBe(EcoButton);
		expect(app.component("EcoIcon")).toBe(EcoIcon);
		expect(app.component("EcoSpinner")).toBe(EcoSpinner);
		expect(app.component("EcoConfirmHost")).toBe(EcoConfirmHost);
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

	it("loading: a spinner takes the leading icon's place, the label stays, clicks are ignored", async () => {
		const onClick = vi.fn();
		const w = mount(EcoButton, {
			props: { variant: "primary", icon: "save-line", loading: true, onClick },
			slots: { default: "Save changes" },
		});
		expect(w.classes()).toEqual(
			expect.arrayContaining(["btn", "btn--primary", "is-loading"]),
		);
		expect(w.attributes("aria-busy")).toBe("true");
		expect(w.attributes("aria-disabled")).toBe("true");
		// Not natively disabled: it keeps focus and its variant colour.
		expect(w.attributes("disabled")).toBeUndefined();
		expect(w.find("i.ri-save-line").exists()).toBe(false);
		const spinner = w.get(".spinner");
		expect(spinner.attributes("aria-hidden")).toBe("true");
		expect(spinner.attributes("role")).toBeUndefined();
		expect(spinner.find(".spinner__ring").exists()).toBe(true);
		expect(w.text()).toBe("Save changes");

		await w.trigger("click");
		expect(onClick).not.toHaveBeenCalled();

		await w.setProps({ loading: false });
		expect(w.classes()).not.toContain("is-loading");
		expect(w.attributes("aria-busy")).toBeUndefined();
		expect(w.find(".spinner").exists()).toBe(false);
		expect(w.find("i.ri-save-line").exists()).toBe(true);
		await w.trigger("click");
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("loading: a submit button does not submit its form, and an href button renders as a button", async () => {
		const onSubmit = vi.fn((e: Event) => e.preventDefault());
		const w = mount(
			defineComponent({
				render: () =>
					h("form", { onSubmit }, [
						h(EcoButton, { type: "submit", loading: true }, () => "Send invite"),
					]),
			}),
			{ attachTo: document.body },
		);
		await w.get("button").trigger("click");
		expect(onSubmit).not.toHaveBeenCalled();
		w.unmount();

		const link = mount(EcoButton, { props: { href: "/x", loading: true } });
		expect(link.element.tagName).toBe("BUTTON");
		expect(link.attributes("aria-busy")).toBe("true");
	});
});

describe("EcoIconButton", () => {
	it("loading: the glyph becomes the spinner, the label stays, clicks and toggles are ignored", async () => {
		const onClick = vi.fn();
		const w = mount(EcoIconButton, {
			props: {
				label: "Add star",
				star: true,
				pressed: false,
				loading: true,
				onClick,
				"onUpdate:pressed": (v: boolean | undefined) => w.setProps({ pressed: v }),
			},
		});
		expect(w.classes()).toEqual(expect.arrayContaining(["iconbtn", "is-loading"]));
		expect(w.attributes("aria-busy")).toBe("true");
		expect(w.attributes("aria-disabled")).toBe("true");
		expect(w.attributes("aria-label")).toBe("Add star");
		expect(w.find("i.ri-star-line").exists()).toBe(false);
		expect(w.get(".spinner").attributes("aria-hidden")).toBe("true");

		await w.trigger("click");
		expect(onClick).not.toHaveBeenCalled();
		expect(w.props("pressed")).toBe(false);

		await w.setProps({ loading: false });
		expect(w.find("i.ri-star-line").exists()).toBe(true);
		await w.trigger("click");
		expect(onClick).toHaveBeenCalledOnce();
		expect(w.props("pressed")).toBe(true);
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
