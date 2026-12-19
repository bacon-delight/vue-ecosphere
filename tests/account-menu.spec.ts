import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { EcoAccountMenu } from "../src/lib/components/layout";

const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\\-]/g, "\\$&");
const rule = (selector: string) => css.match(new RegExp("(?:^|\\})\\s*" + escape(selector) + "\\{([^}]*)\\}", "m"))?.[1] ?? "";

describe("sidebar scrolling", () => {
	it("scrolls only the nav; the brand and the foot stay pinned", () => {
		expect(rule(".sidebar__brand")).toContain("flex-shrink:0");
		expect(rule(".sidebar__foot")).toContain("flex-shrink:0");
		const nav = rule(".sidebar > .sidebar__nav");
		expect(nav).toContain("flex:0 1 auto");
		expect(nav).toContain("min-height:0");
		expect(nav).toContain("overflow-y:auto");
		expect(nav).toContain("overscroll-behavior:contain");
		// Padding, undone by the margin, so focus rings are not clipped by the scroll box.
		expect(nav).toMatch(/padding:3px/);
		expect(nav).toMatch(/margin:-3px/);
		// The spacer still pushes the foot down when there is room.
		expect(rule(".sidebar__spacer")).toContain("flex:1");
	});

	it("keeps the rail's hover labels inside the scrolling nav", () => {
		const rail = rule("body[data-rail] .sidebar > .sidebar__nav");
		expect(rail).toContain("padding-right:163px");
		expect(rail).toContain("margin-right:-163px");
		expect(rail).toContain("pointer-events:none");
		expect(rule("body[data-rail] .sidebar > .sidebar__nav > *")).toContain("pointer-events:auto");
	});

	it("uses the same sidebar in the narrow drawer (it only slides)", () => {
		expect(rule(".sidebar.is-open")).toContain("transform:none");
		expect(css).not.toMatch(/\.sidebar\{[^}]*overflow/);
	});
});

describe("EcoAccountMenu", () => {
	const items = [{ label: "Profile", value: "profile" }, { type: "separator" as const }, { label: "Sign out", value: "signout", danger: true }];
	const make = (props: Record<string, unknown> = {}, slots = {}) =>
		mount(EcoAccountMenu, { props: { name: "Alex Jordan", detail: "Owner", items, ...props }, slots, attachTo: document.body });

	it("renders the name and detail in one trigger button with a decorative chevron", () => {
		const w = make();
		const btn = w.get("button.acct");
		expect(btn.get(".acct__name").text()).toBe("Alex Jordan");
		expect(btn.get(".acct__detail").text()).toBe("Owner");
		expect(btn.find(".avatar.avatar--sm").exists()).toBe(true);
		expect(btn.get("i.ri-expand-up-down-line").attributes("aria-hidden")).toBe("true");
		w.unmount();
	});

	it("takes initials from the first two words of the name, unless given", () => {
		const w = make({ name: "alex jordan smith" });
		expect(w.get(".avatar").text()).toBe("AJ");
		const own = make({ initials: "XY" });
		expect(own.get(".avatar").text()).toBe("XY");
		const photo = make({ src: "/a.png" });
		expect(photo.get(".avatar img").attributes("src")).toBe("/a.png");
		[w, own, photo].forEach((x) => x.unmount());
	});

	it("names the button `Account, <name>` unless given a label", () => {
		const w = make();
		expect(w.get("button.acct").attributes("aria-label")).toBe("Account, Alex Jordan");
		const own = make({ label: "Your account" });
		expect(own.get("button.acct").attributes("aria-label")).toBe("Your account");
		[w, own].forEach((x) => x.unmount());
	});

	it("opens a menu of the items and emits select with the chosen value", async () => {
		const w = make();
		expect(w.get('[role="menu"]').classes()).not.toContain("is-open");
		await w.get("button.acct").trigger("click");
		await nextTick();
		expect(w.get('[role="menu"]').classes()).toContain("is-open");
		expect(w.findAll('[role="menuitem"]').map((b) => b.text())).toEqual(["Profile", "Sign out"]);
		await w.findAll('[role="menuitem"]')[1].trigger("click");
		expect(w.emitted("select")).toEqual([["signout"]]);
		w.unmount();
	});

	it("shows the name and detail as the menu header, or the #head slot", () => {
		const w = make();
		expect(w.get(".menu .acct__head .acct__name").text()).toBe("Alex Jordan");
		const custom = make({}, { head: '<p class="mine">Signed in</p>' });
		expect(custom.find(".acct__head").exists()).toBe(false);
		expect(custom.get(".menu .mine").text()).toBe("Signed in");
		[w, custom].forEach((x) => x.unmount());
	});

	it("shows only the avatar in the rail, and opens upward in the sidebar foot", () => {
		const hidden = rule("body[data-rail] .acct__who,body[data-rail] .acct__chev");
		expect(hidden).toContain("display:none");
		expect(rule("body[data-rail] .acct")).toContain("justify-content:center");
		expect(rule(".sidebar__me .menu")).toMatch(/bottom:calc\(100% \+ 8px\)/);
		expect(rule(".acct")).toMatch(/height:44px/);
		expect(rule(".acct")).toMatch(/border-radius:var\(--r-sm\)/);
		expect(rule(".acct:hover,.acct[aria-expanded=\"true\"]")).toContain("background:var(--surface-sunken)");
	});
});
