import { describe, expect, it } from "vitest";
import { createSSRApp, defineComponent, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { EcoTabs, type EcoTabItem } from "../src/lib";

function makeRouter() {
	const Page = defineComponent({ render: () => h("div") });
	return createRouter({
		history: createMemoryHistory(),
		routes: [
			{ path: "/", component: Page },
			{
				path: "/accounts/:id",
				component: Page,
				children: [
					{ path: "", name: "account-summary", component: Page },
					{ path: "vehicles", name: "account-vehicles", component: Page },
					{ path: "billing", name: "account-billing", component: Page },
				],
			},
		],
	});
}

const items: EcoTabItem[] = [
	{ key: "summary", label: "Summary", to: { name: "account-summary", params: { id: "42" } } },
	{ key: "vehicles", label: "Vehicles", to: { name: "account-vehicles", params: { id: "42" } }, count: 3 },
	{ key: "billing", label: "Billing", to: "/accounts/42/billing" },
];

const currentLabels = (w: ReturnType<typeof mount>) =>
	w.findAll("a.tab").filter((a) => a.attributes("aria-current") === "page").map((a) => a.text());

describe("EcoTabs `to`", () => {
	it("renders links with the resolved hrefs and marks the tab of the current route", async () => {
		const router = makeRouter();
		await router.push("/accounts/42/vehicles");
		const w = mount(EcoTabs, { props: { items, size: "page", label: "Account" }, global: { plugins: [router] } });

		expect(w.find("nav.tabs.tabs--page").attributes("aria-label")).toBe("Account");
		expect(w.findAll("a.tab").map((a) => a.attributes("href"))).toEqual([
			"/accounts/42",
			"/accounts/42/vehicles",
			"/accounts/42/billing",
		]);
		expect(currentLabels(w)).toEqual(["Vehicles3"]);
		expect(w.findAll("a.tab.is-active")).toHaveLength(1);
	});

	it("navigates through the router on click, emits change, and follows the route", async () => {
		const router = makeRouter();
		await router.push("/accounts/42");
		const w = mount(EcoTabs, { props: { items }, global: { plugins: [router] } });
		expect(currentLabels(w)).toEqual(["Summary"]);

		await w.findAll("a.tab")[2].trigger("click");
		await flushPromises();
		expect(router.currentRoute.value.fullPath).toBe("/accounts/42/billing");
		expect(w.emitted("change")).toEqual([["billing"]]);
		expect(w.emitted("update:modelValue")).toEqual([["billing"]]);
		expect(currentLabels(w)).toEqual(["Billing"]);

		// Back in history: the current tab follows the route, not the last click.
		router.back();
		await new Promise((r) => setTimeout(r, 10));
		await flushPromises();
		expect(router.currentRoute.value.fullPath).toBe("/accounts/42");
		expect(currentLabels(w)).toEqual(["Summary"]);
	});

	it("leaves modifier clicks to the browser: no navigation, no change", async () => {
		const router = makeRouter();
		await router.push("/accounts/42");
		const w = mount(EcoTabs, { props: { items }, global: { plugins: [router] } });

		await w.findAll("a.tab")[1].trigger("click", { ctrlKey: true });
		await flushPromises();
		expect(router.currentRoute.value.fullPath).toBe("/accounts/42");
		expect(w.emitted("change")).toBeUndefined();
	});

	it("falls back to plain links for string `to` without vue-router", () => {
		const w = mount(EcoTabs, {
			props: {
				items: [
					{ key: "a", label: "A", to: "/a" },
					{ key: "b", label: "B", to: "/b" },
				],
			},
		});
		expect(w.findAll("a.tab").map((a) => a.attributes("href"))).toEqual(["/a", "/b"]);
		expect(currentLabels(w)).toEqual(["A"]);
	});

	it("server-renders the resolved hrefs and the current tab", async () => {
		const router = makeRouter();
		const app = createSSRApp({ render: () => h(EcoTabs, { items, label: "Account" }) });
		app.use(router);
		await router.push("/accounts/42/billing");
		const html = await renderToString(app);
		expect(html).toContain('href="/accounts/42/vehicles"');
		expect(html).toMatch(/class="tab is-active" href="\/accounts\/42\/billing" aria-current="page"/);
	});
});
