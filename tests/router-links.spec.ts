import { describe, expect, it, vi } from "vitest";
import { defineComponent, h } from "vue";
import { mount, flushPromises } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { EcoBarList, EcoButton, EcoLink } from "../src/lib";

function makeRouter() {
	const Page = defineComponent({ render: () => h("div") });
	return createRouter({
		history: createMemoryHistory(),
		routes: [
			{ path: "/", component: Page },
			{ path: "/requests/:id", name: "request", component: Page },
		],
	});
}

describe("EcoButton `to`", () => {
	it("renders an anchor with the resolved href and navigates through the router", async () => {
		const router = makeRouter();
		await router.push("/");
		const onClick = vi.fn();
		const w = mount(EcoButton, {
			props: { to: { name: "request", params: { id: "7" } }, variant: "primary", icon: "eye-line", onClick },
			slots: { default: "Open request" },
			global: { plugins: [router] },
		});
		const a = w.get("a");
		expect(a.classes()).toEqual(expect.arrayContaining(["btn", "btn--primary"]));
		expect(a.attributes("href")).toBe("/requests/7");
		expect(a.find("i.ri-eye-line").exists()).toBe(true);
		expect(a.text()).toBe("Open request");

		await a.trigger("click");
		await flushPromises();
		expect(router.currentRoute.value.fullPath).toBe("/requests/7");
		// The parent's own click listener still runs.
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("renders a button, not a link, while disabled or loading", async () => {
		const router = makeRouter();
		await router.push("/");
		const off = mount(EcoButton, { props: { to: "/requests/1", disabled: true }, global: { plugins: [router] } });
		expect(off.element.tagName).toBe("BUTTON");
		const busy = mount(EcoButton, { props: { to: "/requests/1", loading: true }, global: { plugins: [router] } });
		expect(busy.element.tagName).toBe("BUTTON");
		expect(busy.attributes("aria-busy")).toBe("true");
	});

	it("falls back to a plain link for a string `to` when vue-router is absent", () => {
		const w = mount(EcoButton, { props: { to: "/requests/1" }, slots: { default: "Open" } });
		expect(w.element.tagName).toBe("A");
		expect(w.attributes("href")).toBe("/requests/1");
	});

	it("server-renders the resolved href", async () => {
		const router = makeRouter();
		const app = createSSRApp({ render: () => h(EcoButton, { to: "/requests/3", variant: "primary" }, () => "Open") });
		app.use(router);
		await router.push("/");
		const html = await renderToString(app);
		expect(html).toContain('href="/requests/3"');
		expect(html).toContain("btn btn--primary");
	});
});

describe("EcoLink `to`", () => {
	it("renders a .link anchor with the resolved href and navigates through the router", async () => {
		const router = makeRouter();
		await router.push("/");
		const w = mount(EcoLink, {
			props: { to: "/requests/9", arrow: true, underline: true },
			slots: { default: "View request" },
			global: { plugins: [router] },
		});
		const a = w.get("a");
		expect(a.classes()).toEqual(expect.arrayContaining(["link", "link--ul"]));
		expect(a.attributes("href")).toBe("/requests/9");
		expect(a.find("i.ri-arrow-right-line").exists()).toBe(true);
		await a.trigger("click");
		await flushPromises();
		expect(router.currentRoute.value.fullPath).toBe("/requests/9");
	});

	it("disabled: an anchor without href and with aria-disabled (string `to`)", async () => {
		const router = makeRouter();
		await router.push("/");
		const w = mount(EcoLink, { props: { to: "/requests/9", disabled: true }, global: { plugins: [router] } });
		expect(w.element.tagName).toBe("A");
		expect(w.attributes("href")).toBeUndefined();
		expect(w.attributes("aria-disabled")).toBe("true");
	});

	it("falls back to a plain link for a string `to` when vue-router is absent", () => {
		const w = mount(EcoLink, { props: { to: "/requests/9" }, slots: { default: "View" } });
		expect(w.attributes("href")).toBe("/requests/9");
	});
});

describe("`to` marks the current page", () => {
	it("EcoButton and EcoLink set aria-current only on the exact current route", async () => {
		const router = makeRouter();
		await router.push("/requests/7");
		const global = { plugins: [router] };
		const here = mount(EcoButton, { props: { to: { name: "request", params: { id: "7" } }, variant: "tertiary" }, global });
		expect(here.get("a").attributes("aria-current")).toBe("page");
		const elsewhere = mount(EcoButton, { props: { to: "/requests/8", variant: "tertiary" }, global });
		expect(elsewhere.get("a").attributes("aria-current")).toBeUndefined();

		expect(mount(EcoLink, { props: { to: "/requests/7" }, global }).get("a").attributes("aria-current")).toBe("page");
		expect(mount(EcoLink, { props: { to: "/" }, global }).get("a").attributes("aria-current")).toBeUndefined();
	});
});

describe("EcoBarList item `to`", () => {
	const regions = [
		{ name: "North", to: { name: "request", params: { id: "7" } }, value: 2.1, display: "$2.10M" },
		{ name: "South", href: "#south", value: 1.31, display: "$1.31M" },
		{ name: "East", value: 0.86, display: "$0.86M" },
	];

	it("renders the name through RouterLink and navigates in the app", async () => {
		const router = makeRouter();
		await router.push("/");
		const push = vi.spyOn(router, "push");
		const w = mount(EcoBarList, { props: { items: regions }, global: { plugins: [router] } });
		const a = w.findAll(".barlist__row")[0].get("a.barlist__n");
		expect(a.attributes("href")).toBe("/requests/7");
		expect(a.text()).toBe("North");

		await a.trigger("click");
		await flushPromises();
		expect(push).toHaveBeenCalledOnce();
		expect(router.currentRoute.value.fullPath).toBe("/requests/7");
	});

	it("marks the row on the current page", async () => {
		const router = makeRouter();
		await router.push("/requests/7");
		const w = mount(EcoBarList, {
			props: { items: [regions[0], { name: "West", to: "/requests/8", value: 0.55 }] },
			global: { plugins: [router] },
		});
		const [here, elsewhere] = w.findAll("a.barlist__n");
		expect(here.attributes("aria-current")).toBe("page");
		expect(elsewhere.attributes("aria-current")).toBeUndefined();
	});

	it("leaves `href` a plain link and a row with neither unlinked", async () => {
		const router = makeRouter();
		await router.push("/");
		const push = vi.spyOn(router, "push");
		const w = mount(EcoBarList, { props: { items: regions }, global: { plugins: [router] } });
		const [, south, east] = w.findAll(".barlist__row");
		expect(south.get(".barlist__n").element.tagName).toBe("A");
		expect(south.get(".barlist__n").attributes("href")).toBe("#south");
		expect(south.get(".barlist__n").attributes("aria-current")).toBeUndefined();
		await south.get("a").trigger("click");
		expect(push).not.toHaveBeenCalled();
		expect(east.find("a").exists()).toBe(false);
		expect(east.get(".barlist__n").element.tagName).toBe("SPAN");
	});

	it("falls back to a plain link for a string `to` when vue-router is absent", () => {
		const w = mount(EcoBarList, {
			props: { items: [{ name: "North", to: "/regions/north", value: 2.1 }, { name: "East", to: { name: "east" }, value: 1 }] },
		});
		const [north, east] = w.findAll(".barlist__row");
		expect(north.get("a.barlist__n").attributes("href")).toBe("/regions/north");
		// An object needs the router to resolve: without it the name is text.
		expect(east.find("a").exists()).toBe(false);
	});

	it("server-renders the resolved href", async () => {
		const router = makeRouter();
		const app = createSSRApp({ render: () => h(EcoBarList, { items: [regions[0]] }) });
		app.use(router);
		await router.push("/");
		const html = await renderToString(app);
		expect(html).toContain('<a class="barlist__n" href="/requests/7">North</a>');
	});
});
