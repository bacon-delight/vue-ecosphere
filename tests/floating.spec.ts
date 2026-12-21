import { afterEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { floatPanel } from "../src/lib/components/feedback/overlay";
import { scrollIntoList } from "../src/lib/components/forms/usePopover";
import { useFillHeight } from "../src/lib/composables/useFillHeight";
import EcoSelect from "../src/lib/components/forms/EcoSelect.vue";
import EcoDialog from "../src/lib/components/feedback/EcoDialog.vue";
import EcoDataTable from "../src/lib/components/data/EcoDataTable.vue";
import EcoCard from "../src/lib/components/layout/EcoCard.vue";

/** A DOMRect-like box from its top-left corner and size. */
const rect = (top: number, left: number, width: number, height: number) =>
	({ top, left, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

function at(el: HTMLElement, box: DOMRect) {
	el.getBoundingClientRect = () => box;
	return el;
}

const restores: (() => void)[] = [];
function viewport(width: number, height: number) {
	const w = vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(width);
	const hgt = vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(height);
	restores.push(() => (w.mockRestore(), hgt.mockRestore()));
}
afterEach(() => {
	restores.splice(0).forEach((r) => r());
	document.body.innerHTML = "";
});

/**
 * Stands in for the browser's layout: a fixed box with `inset: 0` fills the box that fixed
 * descendants are placed against, which is the viewport unless an ancestor holds them.
 */
function fixedAgainst(box: DOMRect) {
	const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
		return this.style.position === "fixed" && this.style.inset === "0px" ? box : rect(0, 0, 0, 0);
	});
	restores.push(() => spy.mockRestore());
}

/** `scroller > [container >] anchor > panel(.menu) > list(.menu__list)`, laid out by the given boxes. */
function scene(o: { anchor: DOMRect; panel: DOMRect; list?: DOMRect; container?: { box: DOMRect; style: string } }) {
	const scroller = document.createElement("div");
	scroller.style.overflow = "auto";
	let parent: HTMLElement = scroller;
	if (o.container) {
		const c = at(document.createElement("div"), o.container.box);
		c.setAttribute("style", o.container.style);
		scroller.appendChild(c);
		parent = c;
	}
	const anchor = at(document.createElement("div"), o.anchor);
	const panel = at(document.createElement("div"), o.panel);
	panel.className = "menu menu--select is-open";
	const list = at(document.createElement("div"), o.list ?? rect(0, 0, 0, 0));
	list.className = "menu__list";
	panel.appendChild(list);
	anchor.appendChild(panel);
	parent.appendChild(anchor);
	document.body.appendChild(scroller);
	return { panel, list };
}

describe("an open menu floats above the scroll areas that hold it", () => {
	it("is fixed under its trigger, at the width and left edge it has in place", () => {
		viewport(1200, 800);
		const { panel } = scene({ anchor: rect(300, 100, 200, 32), panel: rect(340, 100, 200, 150) });
		floatPanel(panel);
		expect(panel.style.position).toBe("fixed");
		expect(panel.style.top).toBe("340px");
		expect(panel.style.bottom).toBe("auto");
		expect(panel.style.left).toBe("100px");
		expect(panel.style.width).toBe("200px");
		// A percentage min-width (the select menu's `max(100%,180px)`) would resolve against the
		// window once fixed, so the width it had in place is pinned as its minimum too.
		expect(panel.style.minWidth).toBe("200px");
	});

	it("opens upward when it does not fit below and there is more room above", () => {
		viewport(1200, 800);
		const { panel } = scene({ anchor: rect(700, 100, 200, 32), panel: rect(740, 100, 200, 150) });
		floatPanel(panel);
		expect(panel.style.top).toBe("auto");
		// 800 - (700 - 8): the panel's bottom edge sits 8px above the trigger.
		expect(panel.style.bottom).toBe("108px");
	});

	it("shortens its list when it fits neither below nor above", () => {
		viewport(1200, 420);
		const { panel, list } = scene({
			anchor: rect(300, 100, 200, 32),
			panel: rect(340, 100, 200, 400),
			list: rect(350, 106, 188, 368),
		});
		floatPanel(panel);
		// Above has 300 - 8 - 8 = 284px, more than below's 64px; 116px too tall, so the list loses 116px.
		expect(panel.style.bottom).toBe("128px");
		expect(list.style.maxHeight).toBe("252px");
	});

	it("measures from the ancestor that holds fixed descendants (a transformed dialog)", () => {
		viewport(1200, 800);
		const { panel } = scene({
			container: { box: rect(100, 200, 600, 500), style: "transform: translate(-50%, -50%)" },
			anchor: rect(300, 260, 200, 32),
			panel: rect(340, 260, 200, 150),
		});
		fixedAgainst(rect(100, 200, 600, 500));
		floatPanel(panel);
		expect(panel.style.top).toBe("240px");
		expect(panel.style.left).toBe("60px");
	});

	it("opening upward there, measures from that ancestor's bottom edge", () => {
		viewport(1200, 800);
		const { panel } = scene({
			container: { box: rect(100, 200, 600, 680), style: "transform: translate(-50%, -50%)" },
			anchor: rect(700, 260, 200, 32),
			panel: rect(740, 260, 200, 150),
		});
		fixedAgainst(rect(100, 200, 600, 680));
		floatPanel(panel);
		expect(panel.style.top).toBe("auto");
		// The ancestor ends at 780; the panel's bottom edge sits 8px above the trigger, at 692.
		expect(panel.style.bottom).toBe("88px");
	});

	it("stays at its trigger inside a container that does not hold fixed descendants", () => {
		// A `container-type` ancestor holds fixed descendants in some browsers and not in others.
		// Here it does not: the panel is placed against the window, so the card's place on the page
		// must not be taken off the panel's.
		viewport(1440, 900);
		const { panel } = scene({
			container: { box: rect(339, 281, 1126, 260), style: "container-type: inline-size" },
			anchor: rect(459, 1289, 98, 32),
			panel: rect(499, 1123, 264, 123),
		});
		fixedAgainst(rect(0, 0, 1440, 900));
		floatPanel(panel);
		expect(panel.style.top).toBe("499px");
		expect(panel.style.left).toBe("1123px");
	});

	it("measures from a container in a browser where it does hold fixed descendants", () => {
		viewport(1440, 900);
		const { panel } = scene({
			container: { box: rect(339, 281, 1126, 260), style: "container-type: inline-size" },
			anchor: rect(459, 1289, 98, 32),
			panel: rect(499, 1123, 264, 123),
		});
		fixedAgainst(rect(339, 281, 1126, 260));
		floatPanel(panel);
		expect(panel.style.top).toBe("160px");
		expect(panel.style.left).toBe("842px");
	});

	it("measures from an ancestor that holds fixed descendants by a property the panel does not know", () => {
		viewport(1200, 800);
		const { panel } = scene({
			container: { box: rect(100, 200, 600, 500), style: "content-visibility: auto" },
			anchor: rect(300, 260, 200, 32),
			panel: rect(340, 260, 200, 150),
		});
		fixedAgainst(rect(100, 200, 600, 500));
		floatPanel(panel);
		expect(panel.style.top).toBe("240px");
		expect(panel.style.left).toBe("60px");
	});

	it("leaves nothing behind in the page after measuring", () => {
		viewport(1200, 800);
		const { panel } = scene({ anchor: rect(300, 100, 200, 32), panel: rect(340, 100, 200, 150) });
		const before = document.body.innerHTML.replace(/ style="[^"]*"/g, "");
		floatPanel(panel);
		expect(document.body.innerHTML.replace(/ style="[^"]*"/g, "")).toBe(before);
	});

	it("leaves a panel with no box alone", () => {
		viewport(1200, 800);
		const { panel } = scene({ anchor: rect(0, 0, 0, 0), panel: rect(0, 0, 0, 0) });
		floatPanel(panel);
		expect(panel.style.position).toBe("");
	});

	it("keeping the highlight in view scrolls the list only, never the page or the table", () => {
		const list = at(document.createElement("div"), rect(0, 0, 200, 100));
		list.style.overflowY = "auto";
		const group = document.createElement("div");
		const item = at(document.createElement("div"), rect(150, 0, 200, 30));
		group.appendChild(item);
		list.appendChild(group);
		document.body.appendChild(list);
		const into = vi.fn();
		item.scrollIntoView = into;
		scrollIntoList(item);
		expect(list.scrollTop).toBe(80);
		expect(into).not.toHaveBeenCalled();
	});
});

describe("Escape in an open select inside a dialog", () => {
	it("closes the select and leaves the dialog open", async () => {
		const open = ref(true);
		const w = mount(
			defineComponent(() => () =>
				h(
					EcoDialog,
					{ open: open.value, "onUpdate:open": (v: boolean) => (open.value = v), title: "Grant" },
					() => h(EcoSelect, { label: "Permission", options: [{ value: "a", label: "A" }] }),
				),
			),
			{ attachTo: document.body },
		);
		await nextTick();
		const trigger = document.querySelector<HTMLButtonElement>("button.selbtn")!;
		trigger.click();
		await nextTick();
		expect(document.querySelector(".menu--select")!.classList.contains("is-open")).toBe(true);
		trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
		await nextTick();
		expect(document.querySelector(".menu--select")!.classList.contains("is-open")).toBe(false);
		expect(open.value).toBe(true);
		w.unmount();
	});
});

describe("a table that fills the page", () => {
	/** Lay out `el` at `top`..`top + height` in a page whose content ends `trailing` px below it. */
	function page(el: HTMLElement, top: number, height: number, trailing: number) {
		at(el, rect(top, 0, 600, height));
		at(document.body, rect(0, 0, 1200, top + height + trailing));
	}

	const Probe = defineComponent({
		props: { mode: { type: String, default: "min" } },
		setup(props) {
			const el = ref<HTMLElement | null>(null);
			useFillHeight(el, () => props.mode as "min" | "height");
			return () => h("div", { ref: el, class: "probe" });
		},
	});

	it("grows to the bottom of the window, leaving the page's own bottom spacing", async () => {
		viewport(1200, 800);
		const w = mount(Probe, { attachTo: document.body });
		page(w.element as HTMLElement, 200, 100, 64);
		window.dispatchEvent(new Event("resize"));
		await nextTick();
		expect((w.element as HTMLElement).style.minHeight).toBe("536px");
		w.unmount();
	});

	it("takes exactly that height in `height` mode, so a long table scrolls inside it", async () => {
		viewport(1200, 800);
		const w = mount(Probe, { props: { mode: "height" }, attachTo: document.body });
		page(w.element as HTMLElement, 200, 900, 64);
		window.dispatchEvent(new Event("resize"));
		await nextTick();
		expect((w.element as HTMLElement).style.height).toBe("536px");
		w.unmount();
	});

	it("never shrinks below 320px", async () => {
		viewport(1200, 400);
		const w = mount(Probe, { props: { mode: "height" }, attachTo: document.body });
		page(w.element as HTMLElement, 300, 900, 64);
		window.dispatchEvent(new Event("resize"));
		await nextTick();
		expect((w.element as HTMLElement).style.height).toBe("320px");
		w.unmount();
	});

	it("is a `fill` prop on DataTable and Card", () => {
		const t = mount(EcoDataTable, { props: { title: "Quotes", fill: true, columns: [], rows: [] } });
		expect(t.get("section.dtable").classes()).toContain("dtable--fill");
		const c = mount(EcoCard, { props: { title: "Logs", fill: true } });
		expect(c.get(".card").classes()).toContain("card--fill");
	});

	/** Stands in for vue-router's RouterLink: a component that renders an anchor. */
	const LinkStub = defineComponent({
		name: "RouterLink",
		props: { to: { type: String, default: "" } },
		setup(props, { slots }) {
			return () => h("a", { href: props.to }, slots.default?.());
		},
	});

	it("works on a card whose tag is a component (tag=\"RouterLink\")", async () => {
		viewport(1200, 800);
		const plain = mount(EcoCard, {
			props: { title: "Campus", tag: "RouterLink" },
			attrs: { to: "/products/campus" },
			global: { components: { RouterLink: LinkStub } },
			attachTo: document.body,
		});
		expect(plain.get("a.card").attributes("href")).toBe("/products/campus");
		plain.unmount();

		const filled = mount(EcoCard, {
			props: { title: "Campus", tag: "RouterLink", fill: true },
			attrs: { to: "/products/campus" },
			global: { components: { RouterLink: LinkStub } },
			attachTo: document.body,
		});
		const a = filled.get("a.card").element as HTMLElement;
		page(a, 200, 100, 64);
		window.dispatchEvent(new Event("resize"));
		await nextTick();
		expect(a.style.minHeight).toBe("536px");
		filled.unmount();
	});

	it("leaves a card's own height alone unless it fills, and gives it back when fill goes off", async () => {
		viewport(1200, 800);
		const own = mount(EcoCard, { props: { title: "Plan" }, attrs: { style: "min-height: 240px; height: 50%" }, attachTo: document.body });
		await nextTick();
		expect((own.element as HTMLElement).style.minHeight).toBe("240px");
		expect((own.element as HTMLElement).style.height).toBe("50%");
		own.unmount();

		const w = mount(EcoCard, { props: { title: "Logs", fill: true }, attrs: { style: "min-height: 240px" }, attachTo: document.body });
		page(w.element as HTMLElement, 200, 100, 64);
		window.dispatchEvent(new Event("resize"));
		await nextTick();
		expect((w.element as HTMLElement).style.minHeight).toBe("536px");
		await w.setProps({ fill: false });
		await nextTick();
		expect((w.element as HTMLElement).style.minHeight).toBe("240px");
		w.unmount();
	});
});
