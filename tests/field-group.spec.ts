/* A form learns that text in it cannot be used without a flag per field: the three fields say what
 * is wrong, and an EcoFieldGroup around them tells the page. */
import { afterEach, describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, KeepAlive, nextTick, ref, type Component } from "vue";
import { EcoDatePicker, EcoDialog, EcoDrawer, EcoFieldGroup, EcoNumberField, EcoTimePicker } from "../src/lib";

const mounted: VueWrapper[] = [];
afterEach(() => {
	while (mounted.length) mounted.pop()!.unmount();
	document.body.innerHTML = "";
});
const show = (render: () => unknown) => {
	const w = mount(defineComponent(() => render as never), { attachTo: document.body });
	mounted.push(w);
	return w;
};
const settled = () => new Promise((done) => setTimeout(done, 40));
const box = (id: string) => document.getElementById(id) as HTMLInputElement;
/** Type and stay in the field. */
async function put(id: string, text: string) {
	box(id).focus();
	box(id).value = text;
	box(id).dispatchEvent(new Event("input", { bubbles: true }));
	await nextTick();
}
/** Type and leave it. */
async function type(id: string, text: string) {
	await put(id, text);
	box(id).blur();
	await settled();
}
const line = () => document.querySelector(".field__err")?.textContent?.trim();

const FIELDS: [string, Component, string, string, unknown][] = [
	["EcoNumberField", EcoNumberField, "12,5", "12.5", 7],
	["EcoDatePicker", EcoDatePicker, "31/02/2026", "05/01/2026", "2026-12-22"],
	["EcoTimePicker", EcoTimePicker, "25:00", "10:15", "09:30"],
];

describe("a field says itself what is wrong with its text", () => {
	it.each([
		["EcoNumberField", EcoNumberField, "12,5", {}, "Enter a number, with a point for decimals: 4.5."],
		["EcoDatePicker", EcoDatePicker, "31/02/2026", {}, "Enter a date as in 31/12/2026."],
		["EcoTimePicker", EcoTimePicker, "25:00", {}, "Enter a time as in 09:30 AM."],
		["EcoTimePicker, 24 hours", EcoTimePicker, "25:00", { hour12: false }, "Enter a time as in 09:30."],
		["EcoDatePicker, too early", EcoDatePicker, "05/01/2026", { min: "2026-02-01" }, "Enter a date on or after 01/02/2026."],
		["EcoDatePicker, too late", EcoDatePicker, "05/01/2027", { max: "2026-12-31" }, "Enter a date on or before 31/12/2026."],
		["EcoDatePicker, outside", EcoDatePicker, "05/01/2027", { min: "2026-02-01", max: "2026-12-31" }, "Enter a date from 01/02/2026 to 31/12/2026."],
	] as [string, Component, string, object, string][])("%s", async (_n, field, text, props, sentence) => {
		show(() => h(field, { id: "f", hint: "A hint", ...props }));
		expect(line()).toBeUndefined();
		await type("f", text);
		expect(line()).toBe(sentence);
		expect(document.querySelector(".field__hint")).toBeNull();
		// The sentence is read out with the box.
		expect(box("f").getAttribute("aria-describedby")).toBe(document.querySelector(".field__err")!.id);
		await type("f", "");
		expect(line()).toBeUndefined();
	});

	it.each(FIELDS)("%s: the sentence is read out with the box without a hint too", async (_n, field, bad) => {
		show(() => h(field, { id: "f" }));
		expect(box("f").getAttribute("aria-describedby")).toBeNull();
		await type("f", bad);
		expect(box("f").getAttribute("aria-describedby")).toBe(document.querySelector(".field__err")!.id);
	});

	it.each(FIELDS)("%s: its own sentence can be replaced, and the page's error wins", async (_n, field, bad) => {
		const props = ref<Record<string, unknown>>({ unusableError: "Not like this." });
		show(() => h(field, { id: "f", ...props.value }));
		await type("f", bad);
		expect(line()).toBe("Not like this.");
		props.value = { ...props.value, error: "Needed for the report." };
		await settled();
		expect(line()).toBe("Needed for the report.");
	});

	it("rangeError replaces the sentence of a date outside the range, and only that one", async () => {
		show(() => h(EcoDatePicker, { id: "f", max: "2026-12-31", rangeError: "This year only.", unusableError: "A date, please." }));
		await type("f", "05/01/2027");
		expect(line()).toBe("This year only.");
		await type("f", "31/02/2026");
		expect(line()).toBe("A date, please.");
	});

	it("names no range once there is none, while the person is still in the box", async () => {
		const max = ref<string | undefined>("2026-12-31");
		show(() => h(EcoDatePicker, { id: "f", max: max.value }));
		await put("f", "05/01/2027");
		box("f").dispatchEvent(new Event("change", { bubbles: true }));
		await settled();
		expect(line()).toBe("Enter a date on or before 31/12/2026.");
		max.value = undefined;
		await settled();
		expect(line()).toBe("Enter a date as in 31/12/2026.");
		box("f").blur();
		await settled();
		expect(line()).toBeUndefined();
	});

	it("nothing is said while the text can still become a value", async () => {
		show(() => h(EcoNumberField, { id: "f" }));
		for (const text of ["-", "1,2"]) {
			await put("f", text);
			expect(line(), text).toBeUndefined();
		}
		box("f").blur();
		await settled();
		expect(line()).toBe("Enter a number, with a point for decimals: 4.5.");
	});
});

describe("the sentence comes and goes only once a press is over, so nothing moves away under it", () => {
	const send = (el: Element, type: string) => el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, composed: true }));

	it.each(FIELDS)("%s", async (_n, field, bad, good) => {
		show(() => [h(field, { id: "f" }), h("button", { id: "save" })]);
		const save = document.getElementById("save")!;
		const down = async () => (send(save, "mousedown"), box("f").blur(), await settled());
		const up = async () => (send(save, "mouseup"), send(save, "click"), await settled());
		await put("f", bad);
		await down();
		// Marked at once, explained a moment later.
		expect(box("f").getAttribute("aria-invalid")).toBe("true");
		expect(line()).toBeUndefined();
		// The page is drawn again between `mouseup` and `click`: still nothing moves.
		send(save, "mouseup");
		await nextTick();
		expect(line()).toBeUndefined();
		await up();
		const said = line();
		expect(said).toBeTruthy();
		// A number is right as it is typed; a date and a time once the field is left.
		await put("f", good);
		expect(line()).toBe(field === EcoNumberField ? undefined : said);
		await down();
		expect(box("f").getAttribute("aria-invalid")).toBeNull();
		expect(line()).toBe(field === EcoNumberField ? undefined : said);
		await up();
		expect(line()).toBeUndefined();
	});

	it.each(["dragend", "keydown"])("a press whose end is never heard is over with the next %s", async (type) => {
		show(() => [h(EcoNumberField, { id: "f" }), h("button", { id: "save" })]);
		await put("f", "4,");
		send(document.getElementById("save")!, "mousedown");
		box("f").blur();
		await settled();
		expect(line()).toBeUndefined();
		send(document.body, type);
		await settled();
		expect(line()).toBeTruthy();
	});

	it("the page's own error is shown and taken away at once", async () => {
		const error = ref<string>();
		show(() => [h(EcoNumberField, { id: "f", error: error.value }), h("button", { id: "save" })]);
		await put("f", "4,");
		send(document.getElementById("save")!, "mousedown");
		error.value = "Too much.";
		await settled();
		expect(line()).toBe("Too much.");
	});
});

describe("EcoFieldGroup", () => {
	/** A group with `inside` in it, and what it told the page. */
	const group = (inside: () => unknown) => {
		const bad = ref(false);
		const told: boolean[] = [];
		const w = show(() => h("form", h(EcoFieldGroup, { unusable: bad.value, "onUpdate:unusable": (v: boolean) => (told.push(v), (bad.value = v)) }, inside)));
		return { w, bad, told };
	};

	it("adds no element of its own", () => {
		const { w } = group(() => [h("i"), h("b")]);
		expect(w.html().replace(/\s/g, "")).toBe("<form><i></i><b></b></form>");
	});

	it.each(FIELDS)("%s: knows of unusable text, until it is corrected", async (_n, field, bad, good) => {
		const { told } = group(() => h("div", h("section", h(field, { id: "f" }))));
		await type("f", good);
		expect(told).toEqual([]);
		await type("f", bad);
		expect(told).toEqual([true]);
		await type("f", good);
		expect(told).toEqual([true, false]);
	});

	it("knows it inside the event, so a Save that follows at once does too", () => {
		const { bad } = group(() => h(EcoDatePicker, { id: "f" }));
		box("f").focus();
		box("f").value = "31/02/2026";
		box("f").dispatchEvent(new Event("input", { bubbles: true }));
		box("f").dispatchEvent(new Event("change", { bubbles: true }));
		expect(bad.value).toBe(true);
	});

	it("stays true until the last of several is right", async () => {
		const { told } = group(() => [h(EcoNumberField, { id: "a" }), h(EcoTimePicker, { id: "b" })]);
		await type("a", "4o");
		await type("b", "25:00");
		await type("a", "40");
		expect(told).toEqual([true]);
		await type("b", "10:15");
		expect(told).toEqual([true, false]);
	});

	it("the field still tells its own parent as well", async () => {
		const own: boolean[] = [];
		const { told } = group(() => h(EcoNumberField, { id: "f", "onUpdate:unusable": (v: boolean) => own.push(v) }));
		await type("f", "4o");
		expect([own, told]).toEqual([[true], [true]]);
	});

	it.each(FIELDS)("%s: one that is removed, disabled, or given another value no longer counts", async (_n, field, bad, _g, other) => {
		const on = ref(true);
		const props = ref<Record<string, unknown>>({ modelValue: field === EcoNumberField ? null : "" });
		const { bad: flag } = group(() => on.value && h(field, { id: "f", "onUpdate:modelValue": () => {}, ...props.value }));
		const start = props.value;
		for (const change of [
			() => (on.value = false),
			() => (props.value = { ...start, disabled: true }),
			() => (props.value = { modelValue: other }),
		]) {
			on.value = true;
			props.value = start;
			await settled();
			await type("f", bad);
			expect(flag.value).toBe(true);
			change();
			await settled();
			expect(flag.value).toBe(false);
		}
	});

	it("reset() clears it", async () => {
		const field = ref<{ reset: () => void } | null>(null);
		const { bad } = group(() => h(EcoNumberField, { id: "f", ref: field }));
		await type("f", "4o");
		field.value!.reset();
		expect(bad.value).toBe(false);
	});

	it.each([
		["EcoDialog", EcoDialog as Component],
		["EcoDrawer", EcoDrawer as Component],
	])("a field in an %s counts, although it is elsewhere in the page, and goes with it", async (_n, panel) => {
		const open = ref(true);
		const { w, bad } = group(() => h(panel, { open: open.value, title: "Edit" }, () => h(EcoNumberField, { id: "f" })));
		await settled();
		expect(w.element.contains(box("f"))).toBe(false);
		await type("f", "4o");
		expect(bad.value).toBe(true);
		open.value = false;
		await new Promise((done) => setTimeout(done, 420));
		expect(box("f")).toBeNull();
		expect(bad.value).toBe(false);
	});

	it("groups nest: the inner field counts for both, the outer one only outside", async () => {
		const inner = ref(false);
		const on = ref(true);
		const { bad: outer } = group(() => [
			h(EcoNumberField, { id: "out" }),
			on.value && h(EcoFieldGroup, { unusable: inner.value, "onUpdate:unusable": (v: boolean) => (inner.value = v) }, () => h(EcoNumberField, { id: "in" })),
		]);
		await type("out", "4o");
		expect([outer.value, inner.value]).toEqual([true, false]);
		await type("out", "4");
		await type("in", "4o");
		expect([outer.value, inner.value]).toEqual([true, true]);
		on.value = false;
		await settled();
		expect([outer.value, inner.value]).toEqual([false, false]);
	});

	it("text kept in a closed tab (KeepAlive) still counts: it is still there when the tab opens", async () => {
		const tab = ref(1);
		const field = h(EcoNumberField, { id: "f" });
		const { bad } = group(() => h(KeepAlive, () => (tab.value === 1 ? field : h("i"))));
		await type("f", "4o");
		tab.value = 2;
		await settled();
		expect(box("f")).toBeNull();
		expect(bad.value).toBe(true);
	});

	it("a group that is removed takes its word back", async () => {
		const on = ref(true);
		const told: boolean[] = [];
		show(() => on.value && h(EcoFieldGroup, { "onUpdate:unusable": (v: boolean) => told.push(v) }, () => h(EcoNumberField, { id: "f" })));
		await type("f", "4o");
		on.value = false;
		await settled();
		expect(told).toEqual([true, false]);
	});
});
