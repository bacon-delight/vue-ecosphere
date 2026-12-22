import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import EcoBadge from "../src/lib/components/display/EcoBadge.vue";
import EcoAvatar from "../src/lib/components/display/EcoAvatar.vue";
import EcoMeter from "../src/lib/components/display/EcoMeter.vue";
import EcoScore from "../src/lib/components/display/EcoScore.vue";
import EcoKeyValue from "../src/lib/components/display/EcoKeyValue.vue";
import EcoSkeleton from "../src/lib/components/display/EcoSkeleton.vue";
import EcoIconButton from "../src/lib/components/actions/EcoIconButton.vue";
import EcoSplitButton from "../src/lib/components/actions/EcoSplitButton.vue";

describe("EcoBadge", () => {
	it("renders a status badge with a dot", () => {
		const w = mount(EcoBadge, { props: { tone: "success", label: "Resolved" } });
		expect(w.classes()).toEqual(["badge", "badge--success"]);
		expect(w.find(".badge__dot").attributes("aria-hidden")).toBe("true");
		expect(w.text()).toBe("Resolved");
	});

	it("drops the dot for neutral", () => {
		const w = mount(EcoBadge, { props: { tone: "neutral", label: "Archived" } });
		expect(w.find(".badge__dot").exists()).toBe(false);
	});

	it("renders a notification count, capped by max", () => {
		const w = mount(EcoBadge, { props: { count: 128, max: 99 } });
		expect(w.classes()).toEqual(["badge", "badge--notification"]);
		expect(w.text()).toBe("99+");
		const a = mount(EcoBadge, { props: { count: 9, tone: "accent" } });
		expect(a.classes()).toContain("badge--accent");
		expect(a.find(".badge__dot").exists()).toBe(false);
	});
});

describe("EcoAvatar", () => {
	it("takes word initials, not the first two letters", () => {
		expect(mount(EcoAvatar, { props: { name: "Alex Jordan" } }).text()).toBe("AJ");
		expect(mount(EcoAvatar, { props: { name: "Analytics warehouse" } }).text()).toBe("AW");
		expect(mount(EcoAvatar, { props: { name: "Aarav Nilesh Shah" } }).text()).toBe("AS");
	});

	it("skips punctuation", () => {
		const of = (name: string) => mount(EcoAvatar, { props: { name } }).text();
		expect(of("Riverside School (North)")).toBe("RN");
		expect(of("(Trial) Rao & Sons -")).toBe("TS");
		expect(of("Élodie")).toBe("É");
		expect(of("—")).toBe("");
	});

	it("is decorative by default and sized by modifier", () => {
		const w = mount(EcoAvatar, { props: { name: "Kim Cho", size: "xs" } });
		expect(w.attributes("aria-hidden")).toBe("true");
		expect(w.classes()).toEqual(["avatar", "avatar--xs"]);
		const l = mount(EcoAvatar, { props: { name: "Felipe Alfaro", label: "Felipe Alfaro" } });
		expect(l.attributes("aria-hidden")).toBeUndefined();
		expect(l.attributes("aria-label")).toBe("Felipe Alfaro");
	});
});

describe("EcoScore", () => {
	it("maps level to scN and formats a number as a percentage", () => {
		const w = mount(EcoScore, { props: { level: 4, value: 72 } });
		expect(w.classes()).toEqual(["score", "sc4"]);
		expect(w.text()).toBe("72%");
	});
});

describe("EcoIconButton", () => {
	it("requires and renders an aria-label", () => {
		const w = mount(EcoIconButton, { props: { label: "Notifications", icon: "notification-3-line", dot: true } });
		expect(w.attributes("aria-label")).toBe("Notifications");
		expect(w.attributes("aria-pressed")).toBeUndefined();
		expect(w.find("i").classes()).toContain("ri-notification-3-line");
		expect(w.find(".iconbtn__dot").exists()).toBe(true);
	});

	it("toggles a star with aria-pressed, is-on and the filled glyph", async () => {
		const w = mount(EcoIconButton, {
			props: { label: "Add star", labelPressed: "Remove star", star: true, size: "sm", pressed: false },
		});
		expect(w.classes()).toEqual(expect.arrayContaining(["iconbtn", "iconbtn--sm", "iconbtn--star"]));
		expect(w.attributes("aria-pressed")).toBe("false");
		expect(w.find("i").classes()).toContain("ri-star-line");
		await w.trigger("click");
		expect(w.emitted("update:pressed")?.[0]).toEqual([true]);
		await w.setProps({ pressed: true });
		expect(w.attributes("aria-pressed")).toBe("true");
		expect(w.classes()).toContain("is-on");
		expect(w.attributes("aria-label")).toBe("Remove star");
		expect(w.find("i").classes()).toContain("ri-star-fill");
	});
});

describe("EcoSplitButton", () => {
	it("emits click and menu from its two halves", async () => {
		const w = mount(EcoSplitButton, { props: { label: "Send", icon: "send-plane-line", menuLabel: "Schedule send" } });
		const [main, caret] = w.findAll("button");
		await main.trigger("click");
		await caret.trigger("click");
		expect(w.emitted("click")).toHaveLength(1);
		expect(w.emitted("menu")).toHaveLength(1);
		expect(caret.attributes("aria-label")).toBe("Schedule send");
		expect(caret.attributes("aria-expanded")).toBe("true");
	});
});

describe("EcoMeter", () => {
	it("renders a bar with its width and figure", () => {
		const w = mount(EcoMeter, { props: { value: 61, state: "warn" } });
		expect(w.find(".bar").classes()).toContain("bar--warn");
		expect(w.find(".bar > span").attributes("style")).toContain("width: 61%");
		expect(w.find(".num").text()).toBe("61%");
	});

	it("clamps and renders a ring", () => {
		const w = mount(EcoMeter, { props: { value: 140, form: "ring", state: "ok" } });
		expect(w.classes()).toEqual(["ring", "ring--ok"]);
		expect(w.attributes("style")).toContain("--v: 100%");
		expect(w.find("b").text()).toBe("100%");
	});
});

describe("EcoMeter accessibility", () => {
	it("exposes a bar as a named meter", () => {
		const w = mount(EcoMeter, { props: { value: 61.4 }, attrs: { "aria-label": "Profile complete", class: "x" } });
		const bar = w.get(".bar");
		expect(bar.attributes("role")).toBe("meter");
		expect(bar.attributes("aria-valuenow")).toBe("61");
		expect(bar.attributes("aria-valuemin")).toBe("0");
		expect(bar.attributes("aria-valuemax")).toBe("100");
		expect(bar.attributes("aria-valuetext")).toBe("61%");
		expect(bar.attributes("aria-label")).toBe("Profile complete");
		// The wrapper keeps class and other attributes, never the ARIA name.
		expect(w.classes()).toContain("x");
		expect(w.attributes("aria-label")).toBeUndefined();
	});

	it("exposes a bar without its figure as a meter", () => {
		const w = mount(EcoMeter, { props: { value: 140, showValue: false }, attrs: { "aria-labelledby": "row-3" } });
		expect(w.attributes("role")).toBe("meter");
		expect(w.attributes("aria-valuenow")).toBe("100");
		expect(w.attributes("aria-labelledby")).toBe("row-3");
	});

	it("names a ring by its label", () => {
		const w = mount(EcoMeter, { props: { value: 42, form: "ring", label: "Attendance" } });
		const ring = w.get(".ring");
		expect(ring.attributes("role")).toBe("meter");
		expect(ring.attributes("aria-valuenow")).toBe("42");
		const id = ring.attributes("aria-labelledby");
		expect(id).toBeTruthy();
		expect(w.get(`#${id}`).text()).toBe("Attendance");
	});

	it("exposes a ring without a label as a meter", () => {
		const w = mount(EcoMeter, { props: { value: 7, form: "ring" }, attrs: { "aria-label": "Done" } });
		expect(w.attributes("role")).toBe("meter");
		expect(w.attributes("aria-valuenow")).toBe("7");
		expect(w.attributes("aria-label")).toBe("Done");
	});
});

describe("EcoKeyValue", () => {
	it("renders facts and a muted dash for an empty value", () => {
		const w = mount(EcoKeyValue, {
			props: { grid: true, items: [{ term: "Fragile", value: true }, { term: "Supplier", value: null }] },
		});
		expect(w.find("dl").classes()).toEqual(["kv", "kv--grid"]);
		expect(w.findAll("dd")[0].text()).toBe("Yes");
		expect(w.find(".kv__empty .sr").text()).toBe("Not recorded");
	});
});

describe("EcoSkeleton", () => {
	it("wraps labelled shapes in a status region", () => {
		const w = mount(EcoSkeleton, { props: { shape: "row", count: 3, label: "Loading invoices…", heading: true } });
		const root = w.find(".loading");
		expect(root.attributes("role")).toBe("status");
		expect(root.attributes("aria-label")).toBe("Loading invoices…");
		expect(w.findAll(".skelrow")).toHaveLength(3);
		expect(w.find(".sr").text()).toBe("Loading invoices…");
	});
});
