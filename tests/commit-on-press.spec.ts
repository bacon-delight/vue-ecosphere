/* Safari may keep the focus in a field when a button is tapped, so typed text cannot wait for the
 * field to lose it: a press outside commits it, before the click arrives. The buttons here keep the
 * focus in the field the same way, by preventing the default of `mousedown` or `pointerdown`. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, KeepAlive, ref, type Component } from "vue";
import { EcoDatePicker, EcoNumberField, EcoTimePicker } from "../src/lib/components/forms";

const mounted: VueWrapper[] = [];
afterEach(() => {
	while (mounted.length) mounted.pop()!.unmount();
	document.body.innerHTML = "";
	vi.restoreAllMocks();
});

const settled = () => new Promise((done) => setTimeout(done));
const send = (el: Element, type: string) =>
	el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, composed: true }));

/** A press as a browser reports it: the focus moves unless the default is prevented. */
async function press(el: Element) {
	const mouse = send(el, "pointerdown");
	if (mouse && send(el, "mousedown")) (document.activeElement as HTMLElement).blur();
	await settled();
	if (mouse) send(el, "mouseup");
	send(el, "click");
	await settled();
}

type Keep = "mousedown" | "pointerdown" | "nothing";
interface Setup {
	props?: Record<string, unknown>;
	take?: boolean;
	keep?: Keep;
}

/** A field and a Save button; `saved` is what each Save found the parent holding. */
function form(field: Component, initial: unknown, { props = {}, take = true, keep = "mousedown" }: Setup = {}) {
	const value = ref(initial);
	const unusable = ref(false);
	const shown = ref(true);
	const offers: unknown[] = [];
	const saved: unknown[] = [];
	const hold = (type: Keep) => (e: Event) => keep === type && e.preventDefault();
	const w = mount(
		defineComponent(() => () => [
			shown.value &&
				h(field, {
					label: "Field",
					...props,
					modelValue: value.value,
					"onUpdate:modelValue": (v: unknown) => {
						offers.push(v);
						if (take) value.value = v;
					},
					"onUpdate:unusable": (v: boolean) => (unusable.value = v),
				}),
			h("button", {
				id: "save",
				onPointerdown: hold("pointerdown"),
				onMousedown: hold("mousedown"),
				onClick: () => saved.push(unusable.value ? "blocked" : value.value),
			}),
		]),
		{ attachTo: document.body },
	);
	mounted.push(w);
	const input = w.get("input").element as HTMLInputElement;
	const save = w.get("#save").element;
	async function put(text: string) {
		input.focus();
		input.value = text;
		input.dispatchEvent(new Event("input", { bubbles: true }));
		await settled();
	}
	return { w, input, save, value, shown, offers, saved, put };
}

const CASES: [string, Component, unknown, string, unknown, Record<string, unknown>][] = [
	["EcoDatePicker", EcoDatePicker, "2026-12-22", "05/01/2026", "2026-01-05", {}],
	["EcoTimePicker", EcoTimePicker, "09:30", "2pm", "14:00", {}],
	["EcoNumberField with clamp", EcoNumberField, 10, "400", 40, { max: 40, clamp: true }],
];

describe.each(CASES)("%s commits typed text on a press outside", (name, field, start, typed, taken, props) => {
	const clamps = name.includes("clamp");

	it.each(["mousedown", "pointerdown"] as const)("a Save that keeps the focus (%s) finds the new value", async (keep) => {
		const { input, save, offers, saved, put } = form(field, start, { props, keep });
		await put(typed);
		offers.length = 0;
		await press(save);
		expect(document.activeElement).toBe(input);
		expect(saved).toEqual([taken]);
		expect(offers).toEqual([taken]);
		// Leaving the field afterwards has nothing left to commit.
		input.blur();
		await settled();
		expect(offers).toEqual([taken]);
	});

	it("offers once when the press moves the focus, taken or not", async () => {
		for (const take of [true, false]) {
			// A figure is taken as it is typed, so the parent that refuses holds one outside the limit.
			const { save, offers, put } = form(field, clamps && !take ? 400 : start, { props, take, keep: "nothing" });
			await put(typed);
			offers.length = 0;
			await press(save);
			expect(offers, String(take)).toEqual([taken]);
		}
	});

	it("a press inside the field, or one that turns into a scroll, commits nothing", async () => {
		const { input, save, offers, put } = form(field, start, { props });
		await put(typed);
		offers.length = 0;
		send(input, "pointerdown");
		send(input, "mousedown");
		send(save, "pointerdown");
		send(save, "pointercancel");
		(save as HTMLElement).click(); // a script, not the person
		await settled();
		expect(offers).toEqual([]);
		expect(input.value).toBe(typed);
	});

	it("listens only while the field has the focus, and not after it is removed", async () => {
		const on = vi.spyOn(window, "addEventListener");
		const off = vi.spyOn(window, "removeEventListener");
		const count = (spy: { mock: { calls: unknown[][] } }) => spy.mock.calls.filter(([t]) => t === "mousedown").length;
		const { input, shown } = form(field, start, { props });
		expect(count(on)).toBe(0);
		input.focus();
		expect(count(on)).toBe(1);
		input.blur();
		expect(count(off)).toBe(1);
		input.focus();
		shown.value = false;
		await settled();
		expect(count(on)).toBe(2);
		expect(count(off)).toBeGreaterThanOrEqual(2);
	});
});

describe("the rules for typed text hold on a press outside", () => {
	it("text that cannot be used is flagged before the click", async () => {
		for (const [field, start, text] of [
			[EcoDatePicker, "2026-12-22", "31/02/2026"],
			[EcoTimePicker, "09:30", "25:00"],
		] as const) {
			const { input, save, offers, saved, put } = form(field, start);
			await put(text);
			await press(save);
			expect(saved).toEqual(["blocked"]);
			expect(offers).toEqual([]);
			expect(input.value).toBe(text);
			expect(input.getAttribute("aria-invalid")).toBe("true");
		}
	});

	it("a date the parent refuses gives way to the parent's, with the focus still in the field", async () => {
		const { input, save, offers, put } = form(EcoDatePicker, "2026-12-22", { take: false });
		await put("05/01/2026");
		await press(save);
		expect(offers).toEqual(["2026-01-05"]);
		expect(input.value).toBe("22/12/2026");
	});

	it("the field's own calendar and list are not outside", async () => {
		const date = form(EcoDatePicker, "2026-12-22", { props: { open: true } });
		await settled(); // opening it puts the focus in the panel
		await date.put("05/01/2026");
		send(date.w.get("[aria-label='Next month']").element, "mousedown");
		expect(date.offers).toEqual([]);
		const time = form(EcoTimePicker, "09:30", { props: { open: true } });
		await settled(); // opening it puts the focus in the panel
		await time.put("2pm");
		send(time.w.get(".timeopt").element, "mousedown");
		expect(time.offers).toEqual([]);
	});

	it("a number is judged as if left, and as being typed again on the next key", async () => {
		const { input, save, put, offers } = form(EcoNumberField, 20, { props: { min: 10 } });
		await put("1");
		expect(input.getAttribute("aria-invalid")).toBeNull();
		await press(save);
		expect(input.getAttribute("aria-invalid")).toBe("true");
		await put("2");
		expect(input.getAttribute("aria-invalid")).toBeNull();
		await put("24");
		expect(offers).toEqual([1, 2, 24]);
	});

	it("a clamp the parent refused is offered once per press and leaving, and again after new typing", async () => {
		const { input, save, offers, put } = form(EcoNumberField, 400, { props: { max: 40, clamp: true }, take: false });
		const leave = async () => (input.blur(), await settled());
		await put("500");
		offers.length = 0;
		await press(save);
		await leave();
		expect(offers).toEqual([40]);
		// Coming back and leaving asks again, as it always did.
		input.focus();
		await leave();
		expect(offers).toEqual([40, 40]);
		await put("500");
		await press(save);
		await put("600");
		offers.length = 0;
		await leave();
		expect(offers).toEqual([40]);
	});

	it("a figure the parent sets after a press, with the focus still there, is judged on leaving", async () => {
		const { input, save, value, offers, put } = form(EcoNumberField, 20, { props: { max: 40, clamp: true } });
		await put("30");
		await press(save);
		value.value = 400;
		await settled();
		offers.length = 0;
		input.blur();
		await settled();
		expect(offers).toEqual([40]);
	});

	it("a number filled in without the focus is judged at once", async () => {
		const { input } = form(EcoNumberField, 20, { props: { min: 10 } });
		input.value = "1";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		await settled();
		expect(input.getAttribute("aria-invalid")).toBe("true");
	});

	it("a field taken off the page with text in it (KeepAlive) no longer listens", async () => {
		const on = ref(true);
		const offers: unknown[] = [];
		const field = h(EcoDatePicker, { modelValue: "2026-12-22", "onUpdate:modelValue": (v: unknown) => offers.push(v) });
		const w = mount(defineComponent(() => () => [h(KeepAlive, () => (on.value ? field : h("i"))), h("button", { id: "save" })]), { attachTo: document.body });
		mounted.push(w);
		const input = w.get("input").element as HTMLInputElement;
		input.focus();
		input.value = "05/01/2026";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		on.value = false;
		await settled();
		offers.length = 0;
		await press(w.get("#save").element);
		expect(offers).toEqual([]);
	});
});
