import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import EcoListRow from "../src/lib/components/data/EcoListRow.vue";
import EcoRowItem from "../src/lib/components/data/EcoRowItem.vue";
import EcoTable from "../src/lib/components/data/EcoTable.vue";
import EcoTreeView from "../src/lib/components/data/EcoTreeView.vue";
import EcoThread from "../src/lib/components/layout/EcoThread.vue";
import { fitToViewport } from "../src/lib/components/feedback/overlay";
import { EcoDatePicker, EcoNumberField, EcoSelect, EcoSelectButton, EcoTimePicker } from "../src/lib/components/forms";

const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
const rule = (selector: string) =>
	css.match(new RegExp("(?:^|\\})\\s*" + selector.replace(/[.:-]/g, "\\$&") + "\\{([^}]*)\\}", "m"))?.[1]?.replace(/\s+/g, " ") ?? "";

/** The text an `aria-labelledby` or `aria-describedby` list points at, in order. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const refText = (w: VueWrapper<any>, ids: string | undefined) => (ids ?? "").split(" ").filter(Boolean).map((id) => w.get(`[id="${id}"]`).text());

describe("rows: the title is the button, the row has no role", () => {
	it("EcoListRow opens from its title button, described by the rest of the row", async () => {
		const w = mount(EcoListRow, {
			props: { title: "Deploy request", subtitle: "Release 4.12", preview: "Two checks are still running.", status: "warning", statusLabel: "Pending", meta: "2:20 PM", selected: true },
		});
		const row = w.get(".listrow");
		expect(row.attributes("role")).toBeUndefined();
		expect(row.attributes("tabindex")).toBeUndefined();

		const title = w.get("button.listrow__t");
		expect(title.text()).toBe("Deploy request");
		expect(title.attributes("aria-current")).toBe("true");
		expect(refText(w, title.attributes("aria-describedby"))).toEqual(["Unread", "Release 4.12", "Pending", "2:20 PM"]);
		// No button sits inside another control.
		expect(w.findAll("button button, [role=button] button")).toHaveLength(0);

		await title.trigger("click");
		expect(w.emitted("open")).toHaveLength(1);
	});

	it("EcoListRow leaves a read row with nothing else undescribed", () => {
		const w = mount(EcoListRow, { props: { title: "Access review", read: true } });
		expect(w.get("button.listrow__t").attributes("aria-describedby")).toBeUndefined();
		expect(w.get("button.listrow__t").attributes("aria-current")).toBeUndefined();
	});

	it("EcoListRow does not point at a badge it did not render", () => {
		const w = mount(EcoListRow, { props: { title: "Backup", read: true, status: "success", statusLabel: "Done" }, slots: { badge: "<b>Custom</b>" } });
		expect(w.get("button.listrow__t").attributes("aria-describedby")).toBeUndefined();
	});

	it("EcoRowItem opens from its name button, and its actions do not open it", async () => {
		const w = mount(EcoRowItem, { props: { name: "payments-gateway", hint: "Service · owned by Platform", score: "95%", status: { label: "Healthy", tone: "success" } } });
		const row = w.get(".rowitem");
		expect(row.attributes("role")).toBeUndefined();
		expect(row.attributes("tabindex")).toBeUndefined();

		const name = w.get("button.rowitem__n");
		expect(name.text()).toBe("payments-gateway");
		expect(refText(w, name.attributes("aria-describedby"))).toEqual(["95%", "Service · owned by Platform", "Healthy"]);

		await name.trigger("click");
		expect(w.emitted("open")).toHaveLength(1);
		await w.get(".rowitem__act .btn").trigger("click");
		expect(w.emitted("action")).toHaveLength(1);
		expect(w.emitted("open")).toHaveLength(1);
	});

	it("stretches the button over the row, keeps the other controls above it, and rings the row", () => {
		expect(rule("button.rowitem__n::after")).toContain("position:absolute;inset:0");
		expect(css).toContain("button.listrow__t::after,\nbutton.rowitem__n::after{");
		expect(css).toContain(".listrow :is(a,button,input,select,label):not(.listrow__t)");
		expect(css).toContain(".listrow:has(.listrow__t:focus-visible)");
		expect(css).toContain(".rowitem:has(.rowitem__n:focus-visible)");
	});
});

describe("EcoTreeView: the treeitem is the row", () => {
	const nodes = [
		{
			id: "leeds",
			label: "Leeds branch",
			meta: "3 depots",
			badges: [{ label: "2 open" }],
			children: [{ id: "central", label: "Central depot" }],
		},
	];

	it("names an item by what its row shows, with its branch beside it", () => {
		const w = mount(EcoTreeView, { props: { nodes, selectable: true, expanded: ["leeds"] } });
		const items = w.findAll('[role="treeitem"]');
		expect(items).toHaveLength(2);
		expect(items[0].classes()).toContain("tree__item");
		expect(items[0].element.parentElement?.getAttribute("role")).toBe("none");
		// A parent item no longer contains its children, so its name cannot swallow theirs.
		expect(items[0].find('[role="treeitem"]').exists()).toBe(false);

		// Named by its own content, which is now the row alone.
		expect(items[0].attributes("aria-labelledby")).toBeUndefined();
		const name = items[0].text();
		expect(name).toContain("Leeds branch");
		expect(name).toContain("2 open");
		expect(name).toContain("3 depots");
		expect(name).not.toContain("Central depot");

		// The branch is the row's sibling; explicit levels carry the hierarchy.
		expect(items[0].attributes("aria-owns")).toBeUndefined();
		const branch = items[0].element.nextElementSibling;
		expect(branch?.getAttribute("role")).toBe("group");
		expect(branch?.querySelectorAll('[role="treeitem"]')).toHaveLength(1);
		expect(items.map((i) => i.attributes("aria-level"))).toEqual(["1", "2"]);
	});

	it("keeps plain list semantics in navigation mode", () => {
		const w = mount(EcoTreeView, { props: { nodes, label: "Hierarchy" } });
		expect(w.find('[role="treeitem"]').exists()).toBe(false);
		expect(w.get("li.tree__node").attributes("role")).toBeUndefined();
	});
});

describe("form controls: names and roles", () => {
	const airports = [{ value: "lhr", label: "London Heathrow" }];

	it("EcoSelect: the searchable trigger is named by its label and what it shows", () => {
		const w = mount(EcoSelect, { props: { label: "Hub airport", options: airports, searchable: true, placeholder: "Choose an airport" } });
		const btn = w.get("button.selbtn");
		expect(btn.attributes("role")).toBeUndefined();
		expect(refText(w, btn.attributes("aria-labelledby")).join(" ")).toBe("Hub airport Choose an airport");
	});

	it("EcoSelect: the plain combobox keeps its label as its name and its text as its value", () => {
		const w = mount(EcoSelect, { props: { label: "Hub airport", options: airports, placeholder: "Choose an airport" } });
		const btn = w.get("button.selbtn");
		expect(btn.attributes("role")).toBe("combobox");
		expect(refText(w, btn.attributes("aria-labelledby"))).toEqual(["Hub airport"]);
	});

	it("EcoSelectButton: with only an aria-label, the trigger's name still holds its value", () => {
		const w = mount(EcoSelectButton, {
			props: { ariaLabel: "Lab", options: [{ value: "c", label: "Central lab", hint: "Zone 2" }], modelValue: "c" },
		});
		const btn = w.get("button.selbtn");
		expect(btn.attributes("aria-label")).toBeUndefined();
		const name = refText(w, btn.attributes("aria-labelledby")).join(" ");
		expect(name).toBe(`Lab ${btn.text()}`);
		expect(name).toContain("Central lab");
	});

	it("date and time pickers are comboboxes, the role that may carry aria-expanded", () => {
		for (const picker of [EcoDatePicker, EcoTimePicker]) {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const input = mount(picker as any, { props: { label: "When" } }).get("input");
			expect(input.attributes("role")).toBe("combobox");
			expect(input.attributes("aria-haspopup")).toBe("dialog");
			expect(input.attributes("aria-expanded")).toBe("false");
		}
	});

	it("EcoNumberField: decrease then increase, in reading order", () => {
		const w = mount(EcoNumberField, { props: { label: "Seats", stepper: true, modelValue: 2 } });
		expect(w.findAll(".stepper__b").map((b) => b.attributes("aria-label"))).toEqual(["Decrease", "Increase"]);
	});
});

describe("scroll containers are keyboard reachable while they scroll", () => {
	const columns = [{ key: "name", label: "Request" }];
	const rows = [{ id: "a", name: "Deploy request" }];

	it("EcoTable: the wrapper is a named tab stop only while it has more than it shows", async () => {
		const still = mount(EcoTable, { props: { columns, rows, caption: "Requests" }, attachTo: document.body });
		await nextTick();
		expect(still.attributes("tabindex")).toBeUndefined();
		expect(still.attributes("role")).toBeUndefined();
		still.unmount();

		const scrollHeight = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(600);
		const clientHeight = vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(260);
		const w = mount(EcoTable, { props: { columns, rows, caption: "Requests" }, attachTo: document.body });
		await nextTick();
		expect(w.attributes("tabindex")).toBe("0");
		expect(w.attributes("role")).toBe("group");
		expect(w.attributes("aria-label")).toBe("Requests");
		w.unmount();

		const bare = mount(EcoTable, { props: { columns, rows }, attachTo: document.body });
		await nextTick();
		expect(bare.attributes("aria-label")).toBe("Table");
		bare.unmount();

		const named = mount(EcoTable, { props: { columns, rows, scrollLabel: "Open requests" }, attachTo: document.body });
		await nextTick();
		expect(named.attributes("aria-label")).toBe("Open requests");
		named.unmount();
		scrollHeight.mockRestore();
		clientHeight.mockRestore();
	});

	it("EcoThread: the message list is a named tab stop only while it scrolls", async () => {
		const messages = [{ text: "Hey", time: "9:41 AM" }];
		const still = mount(EcoThread, { props: { name: "Kiara", messages }, attachTo: document.body });
		await nextTick();
		expect(still.get(".th__scroll").attributes("tabindex")).toBeUndefined();
		expect(still.get(".th__scroll").attributes("role")).toBeUndefined();
		still.unmount();

		const scrollHeight = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(600);
		const clientHeight = vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(260);
		const w = mount(EcoThread, { props: { name: "Kiara", messages }, attachTo: document.body });
		await nextTick();
		const list = w.get(".th__scroll");
		expect(list.attributes("tabindex")).toBe("0");
		expect(list.attributes("role")).toBe("group");
		expect(list.attributes("aria-label")).toBe("Messages");
		w.unmount();
		scrollHeight.mockRestore();
		clientHeight.mockRestore();
	});

	it("EcoThread: a pending reply is a polite status with text, its dots hidden", () => {
		const w = mount(EcoThread, { props: { name: "Kiara", pending: true } });
		const live = w.get('.thread__live[role="status"][aria-live="polite"]');
		const p = live.get("div.bubble--pending");
		expect(w.findAll('[role="status"], [aria-live]')).toHaveLength(1);
		expect(p.text()).toContain("Working…");
		const dots = p.findAll(".bubble__dot");
		expect(dots).toHaveLength(3);
		for (const d of dots) expect(d.attributes("aria-hidden")).toBe("true");
		expect(css).toMatch(/@media \(prefers-reduced-motion:reduce\)\{\s*\.bubble__dot\{animation:none\}/);
	});
});

describe("open panels stay inside the viewport", () => {
	const box = (left: number, right: number) => ({ left, right, width: right - left, top: 0, bottom: 0, height: 0, x: left, y: 0, toJSON: () => ({}) });
	/** A panel whose box is `left`..`right`, in a viewport `vw` wide. */
	function panel(left: number, right: number, vw: number) {
		const el = document.createElement("div");
		document.body.appendChild(el);
		el.getBoundingClientRect = () => box(left, right);
		const width = vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(vw);
		return { el, restore: () => (width.mockRestore(), el.remove()) };
	}
	/** The horizontal nudge in px (the CSSOM may drop the `0` of `translate: Npx 0`). */
	const dx = (el: HTMLElement) => parseFloat(el.style.getPropertyValue("translate") || "0");

	it("nudges a panel that sticks out on the right back by that much, less the margin", () => {
		const { el, restore } = panel(140, 404, 320);
		fitToViewport(el);
		expect(dx(el)).toBe(-92);
		restore();
	});

	it("nudges a panel that sticks out on the left, and prefers the left edge when it cannot fit", () => {
		const left = panel(-30, 234, 320);
		fitToViewport(left.el);
		expect(dx(left.el)).toBe(38);
		left.restore();

		const wide = panel(40, 400, 320);
		fitToViewport(wide.el);
		expect(dx(wide.el)).toBe(-32);
		wide.restore();
	});

	it("in an app shell, keeps a panel in the page area, clear of the sidebar that lies over the rest", () => {
		const shell = document.createElement("div");
		shell.className = "main";
		const work = document.createElement("main");
		work.className = "work";
		work.getBoundingClientRect = () => box(256, 1100);
		shell.appendChild(work);
		document.body.appendChild(shell);
		const el = document.createElement("div");
		el.getBoundingClientRect = () => box(135, 399);
		work.appendChild(el);
		const width = vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1100);
		fitToViewport(el);
		// The page area starts at 256: the panel's left edge moves from 135 to 8px inside it.
		expect(dx(el)).toBe(129);
		width.mockRestore();
		shell.remove();
	});

	it("leaves a panel that fits alone, and clears an earlier nudge", () => {
		const { el, restore } = panel(20, 284, 320);
		el.style.setProperty("translate", "-50px 0");
		fitToViewport(el);
		expect(el.style.getPropertyValue("translate")).toBe("");
		restore();
	});

	it("fits a menu when it opens", async () => {
		const width = vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(320);
		const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(box(140, 404));
		const w = mount(EcoSelectButton, { props: { label: "Lab", options: [{ value: "c", label: "Central lab" }] }, attachTo: document.body });
		const menu = w.get(".menu").element as HTMLElement;
		expect(dx(menu)).toBe(0);
		await w.get("button.selbtn").trigger("click");
		await nextTick();
		await nextTick();
		expect(menu.classList.contains("is-open")).toBe(true);
		expect(dx(menu)).toBe(-92);
		w.unmount();
		rect.mockRestore();
		width.mockRestore();
	});
});

/** Every style rule of the sheet, with the at-rule it sits in ("" at the top level). */
function styleRules(sheet: string) {
	const out: { at: string; selectors: string[]; decls: string }[] = [];
	const src = sheet.replace(/\/\*[\s\S]*?\*\//g, "");
	const at: string[] = [];
	let head = "";
	for (let i = 0; i < src.length; i++) {
		const ch = src[i];
		if (ch === "{") {
			const h = head.trim();
			head = "";
			if (h.startsWith("@")) at.push(h);
			else {
				const end = src.indexOf("}", i);
				out.push({ at: at.join(" "), selectors: h.split(",").map((x) => x.trim()), decls: src.slice(i + 1, end).replace(/\s+/g, " ") });
				i = end;
			}
		} else if (ch === "}") {
			at.pop();
			head = "";
		} else if (ch === ";") head = "";
		else head += ch;
	}
	return out;
}

describe("touch hit areas (below 1024px)", () => {
	it("places each control's 44px hit area against the control itself", () => {
		// The area is an absolutely positioned ::before as wide as its containing block. On a control
		// that is not a positioning container it lands on an ancestor instead and covers the control's
		// neighbours: every page button of a pager then activates the last one.
		const all = styleRules(css);
		const areas = all.filter((r) => r.selectors.every((x) => x.endsWith("::before")) && /position:absolute/.test(r.decls) && /height:44px/.test(r.decls));
		expect(areas.length).toBeGreaterThan(0);
		const loose: string[] = [];
		for (const area of areas) {
			for (const selector of area.selectors) {
				const control = selector.replace(/::before$/, "");
				const anchored = all.some(
					(r) => (r.at === "" || r.at === area.at) && r.selectors.includes(control) && /(?:^|;)\s*position:(?:relative|absolute|fixed|sticky)/.test(r.decls),
				);
				if (!anchored) loose.push(control);
			}
		}
		expect(loose).toEqual([]);
	});
});

describe("target sizes (WCAG 2.5.8)", () => {
	const px = (decls: string, prop: string) => Number(decls.match(new RegExp(`(?:^|;)\\s*${prop}:(\\d+)px`))?.[1] ?? 0);

	it("gives the number field steppers and the chip clear button 24px or more each way", () => {
		for (const selector of [".stepper__b", ".chip__x"]) {
			const decls = rule(selector);
			expect(px(decls, "width"), `${selector} width`).toBeGreaterThanOrEqual(24);
			expect(px(decls, "height"), `${selector} height`).toBeGreaterThanOrEqual(24);
		}
	});

	it("gives a bare checkbox a hit area of 24px each way", () => {
		// A checkbox in a table's select column has no label to widen its target. The 16px box keeps
		// its size and carries an invisible ::before that reaches 24px; the tick is its ::after.
		const box = rule(".cbox");
		const area = rule(".cbox::before");
		const border = Number(box.match(/(?:^|;)\s*border:(\d+)px/)?.[1] ?? 0);
		const reach = Number(area.match(/(?:^|;)\s*inset:-(\d+)px/)?.[1] ?? 0);
		expect(area).toMatch(/position:absolute/);
		expect(px(box, "width") - 2 * border + 2 * reach, "width").toBeGreaterThanOrEqual(24);
		expect(px(box, "height") - 2 * border + 2 * reach, "height").toBeGreaterThanOrEqual(24);
	});
});

describe("EcoThread: files", () => {
	it("announces a failed file once, names its remove button and nests no buttons", () => {
		const w = mount(EcoThread, { props: { name: "A", draft: "Hi", attachments: [{ id: "c", name: "c.png", state: "failed", error: "Too large." }] } });
		const alerts = w.findAll('[role="alert"]');
		expect(alerts.map((a) => a.text())).toEqual(["c.png: Too large."]);
		expect(w.get(".filechip__x").attributes("aria-label")).toBe("Remove c.png");
		expect(w.findAll("button button")).toHaveLength(0);
	});

	it("leaves the tray room for a focus ring and the 44px hit area inside what it clips", () => {
		// The ring reaches 4px outside a chip, the remove button's hit area 5px above and below it.
		expect(rule(".chatbox__files")).toMatch(/margin:-5px;padding:5px/);
	});

	it("caps the tray high enough for three files, one of them failed", () => {
		// Measured in a browser at 320px: see the number beside the rule. A short window gets less.
		expect(rule(".chatbox__files")).toMatch(/max-height:min\(180px,30vh\)/);
	});

	it("opens the message box's tooltips upwards and to the right, where the pane does not cut them", () => {
		expect(css).toMatch(/\.chatbox>\.iconbtn\[data-tip\]::after\{right:auto;left:0;top:auto;bottom:calc\(100% \+ 7px\)\}/);
	});
});
