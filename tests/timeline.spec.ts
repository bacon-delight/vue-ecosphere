import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { EcoTimeline } from "../src/lib";

describe("EcoTimeline trail status", () => {
	const stage = (dot?: boolean) => ({ title: "Applied", status: { label: "Done", tone: "success" as const, dot } });

	it("shows the badge dot by default, like every other data badge", () => {
		const w = mount(EcoTimeline, { props: { variant: "trail", stages: [stage()] } });
		expect(w.find(".badge .badge__dot").exists()).toBe(true);
	});

	it("hides it when dot is false", () => {
		const w = mount(EcoTimeline, { props: { variant: "trail", stages: [stage(false)] } });
		expect(w.find(".badge .badge__dot").exists()).toBe(false);
	});
});
