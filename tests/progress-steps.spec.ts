import { describe, expect, it } from "vitest";
import { createSSRApp, defineComponent, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { EcoProgressSteps } from "../src/lib";
import type { EcoStep } from "../src/lib";

function makeRouter() {
	const Page = defineComponent({ render: () => h("div") });
	return createRouter({
		history: createMemoryHistory(),
		routes: [
			{ path: "/", component: Page },
			{ path: "/apply/:step", name: "apply", component: Page },
		],
	});
}

const steps: EcoStep[] = [
	{ title: "Details", to: { name: "apply", params: { step: "details" } } },
	{ title: "Profile", to: "/apply/profile" },
	{ title: "Go live", to: "/apply/go-live", reachable: true },
	{ title: "Verify", href: "/apply/verify" },
];

describe("EcoProgressSteps horizontal links", () => {
	it("links a complete step through the router and navigates without a page load", async () => {
		const router = makeRouter();
		await router.push("/");
		const w = mount(EcoProgressSteps, {
			props: {
				horizontal: true,
				label: "Application steps",
				current: 1,
				steps,
			},
			global: { plugins: [router] },
		});
		const links = w.findAll("a.steps__lnk");
		// Details (complete) and Go live (reachable upcoming); never Profile (current) or Verify (upcoming, not reachable).
		expect(links.map((a) => a.attributes("href"))).toEqual([
			"/apply/details",
			"/apply/go-live",
		]);
		expect(links[0].find(".ri-check-line").exists()).toBe(true);
		expect(links[0].find(".sr").text()).toBe("(complete)");

		await links[0].trigger("click");
		await flushPromises();
		expect(router.currentRoute.value.fullPath).toBe("/apply/details");
	});

	it("links a reachable upcoming step with its number, and keeps unreachable ones as text", async () => {
		const router = makeRouter();
		await router.push("/");
		const w = mount(EcoProgressSteps, {
			props: { horizontal: true, current: 1, steps },
			global: { plugins: [router] },
		});
		const items = w.findAll("li.steps__item");
		const goLive = items[2].get("a.steps__lnk");
		expect(goLive.get(".steps__mk").text()).toBe("3");
		expect(goLive.find(".sr").exists()).toBe(false);
		expect(items[1].attributes("aria-current")).toBe("step");
		expect(items[1].find("a").exists()).toBe(false);
		expect(items[3].find("a").exists()).toBe(false);

		await goLive.trigger("click");
		await flushPromises();
		expect(router.currentRoute.value.fullPath).toBe("/apply/go-live");
	});

	it("keeps `href` on complete steps as before, and falls back to a plain link for a string `to` without a router", () => {
		const w = mount(EcoProgressSteps, {
			props: {
				horizontal: true,
				current: 2,
				steps: [
					{ title: "One", href: "/one" },
					{ title: "Two", to: "/two" },
					{ title: "Three", to: { name: "x" } },
				],
			},
		});
		expect(
			w.findAll("a.steps__lnk").map((a) => a.attributes("href")),
		).toEqual(["/one", "/two"]);
	});

	it("does not link an upcoming step that is not reachable, even with an href", () => {
		const w = mount(EcoProgressSteps, {
			props: {
				horizontal: true,
				current: 0,
				steps: [
					{ title: "One", href: "/one" },
					{ title: "Two", href: "/two" },
				],
			},
		});
		expect(w.findAll("a").length).toBe(0);
	});

	it("server-renders the resolved href", async () => {
		const router = makeRouter();
		await router.push("/");
		const app = createSSRApp({
			render: () =>
				h(EcoProgressSteps, { horizontal: true, current: 1, steps }),
		});
		app.use(router);
		const html = await renderToString(app);
		expect(html).toContain('href="/apply/details"');
		expect(html).toContain('href="/apply/go-live"');
	});
});
