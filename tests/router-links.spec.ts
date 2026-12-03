import { describe, expect, it, vi } from "vitest";
import { defineComponent, h } from "vue";
import { mount, flushPromises } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { EcoButton, EcoLink } from "../src/lib";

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
