/* A field never shows one value while its parent holds another. Every field is driven by real DOM
 * events in the four ways an app binds it: v-model, a parent that refuses, one that takes the value
 * later (after a question), and no binding at all. */
import { afterEach, describe, expect, it } from "vitest";
import { mount, type DOMWrapper, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, ref, type Component } from "vue";
import { EcoDatePicker, EcoNumberField, EcoOtpField, EcoTimePicker } from "../src/lib/components/forms";

const mounted: VueWrapper[] = [];
afterEach(() => {
	while (mounted.length) mounted.pop()!.unmount();
	document.body.innerHTML = "";
});

type Take = "at once" | "never" | "later";

/** A parent that holds the value: `take` says what it does with what the field offers. */
function bound(field: Component, initial: unknown, take: Take, props: Record<string, unknown> = {}) {
	const value = ref(initial);
	const offers: unknown[] = [];
	const Parent = defineComponent(
		() => () =>
			h(field, {
				...props,
				modelValue: value.value,
				"onUpdate:modelValue": (v: unknown) => {
					offers.push(v);
					if (take === "at once") value.value = v;
				},
			}),
	);
	const w = mount(Parent, { attachTo: document.body });
	mounted.push(w);
	const input = w.get("input") as DOMWrapper<HTMLInputElement>;
	return { w, input, value, offers, shown: () => input.element.value };
}

/** The field on its own: no listener, so it keeps its own value. */
function alone(field: Component, props: Record<string, unknown> = {}) {
	const w = mount(field, { props, attachTo: document.body });
	mounted.push(w);
	const input = w.get("input") as DOMWrapper<HTMLInputElement>;
	return { w, input, offers: () => w.emitted("update:modelValue")?.map((e) => e[0]), shown: () => input.element.value };
}

/** Until everything an event set off is done and on screen: what a person sees next. */
const settled = () => new Promise((done) => setTimeout(done));

/** Put text in the box: an `input` event and no `change` (`setValue` would send both). */
async function put(input: DOMWrapper<HTMLInputElement>, text: string) {
	input.element.value = text;
	await input.trigger("input");
}

/** Type and leave the field, as a browser reports it: input, then change, then the focus goes. */
async function type(input: DOMWrapper<HTMLInputElement>, text: string) {
	input.element.focus();
	await put(input, text);
	await input.trigger("change");
	input.element.blur();
	await settled();
}

describe("EcoDatePicker shows the date its parent holds", () => {
	const start = "2026-12-22";
	const props = { label: "Date", today: "2026-12-22" };
	const day = (w: VueWrapper, n: string) => w.findAll(".cal__d:not(.is-out)").find((b) => b.text() === n)!;

	it("v-model: a typed date is taken and shown", async () => {
		const { input, value, offers, shown } = bound(EcoDatePicker, start, "at once", props);
		await type(input, "5/1/2026");
		expect(value.value).toBe("2026-01-05");
		expect(shown()).toBe("05/01/2026");
		expect(offers).toEqual(["2026-01-05"]);
	});

	it("a refused date is asked about once, and the field shows the old one again", async () => {
		const { input, offers, shown } = bound(EcoDatePicker, start, "never", props);
		await type(input, "05/01/2026");
		expect(offers).toEqual(["2026-01-05"]);
		expect(shown()).toBe("22/12/2026");
		expect(input.attributes("aria-invalid")).toBeUndefined();
		// The same date can be offered again.
		await type(input, "05/01/2026");
		expect(offers).toEqual(["2026-01-05", "2026-01-05"]);
		expect(shown()).toBe("22/12/2026");
	});

	it("asks once when a script takes the focus, with change and focusout in one go", async () => {
		for (const take of ["never", "at once"] as const) {
			const { input, offers } = bound(EcoDatePicker, start, take, props);
			input.element.focus();
			await put(input, "05/01/2026");
			input.element.dispatchEvent(new Event("change", { bubbles: true }));
			input.element.blur();
			await settled();
			expect(offers, take).toEqual(["2026-01-05"]);
		}
	});

	it("a date taken later: the old one meanwhile, the new one after", async () => {
		const { input, value, shown } = bound(EcoDatePicker, start, "later", props);
		await type(input, "05/01/2026");
		expect(shown()).toBe("22/12/2026");
		value.value = "2026-01-05";
		await settled();
		expect(shown()).toBe("05/01/2026");
	});

	it("a parent that takes another date than the one offered: that one is shown", async () => {
		const value = ref(start);
		const w = mount(
			defineComponent(() => () => h(EcoDatePicker, { modelValue: value.value, "onUpdate:modelValue": () => (value.value = "2026-01-01") })),
		);
		mounted.push(w);
		const input = w.get("input") as DOMWrapper<HTMLInputElement>;
		await type(input, "05/01/2026");
		expect(input.element.value).toBe("01/01/2026");
	});

	it("Enter: a refused date goes back too", async () => {
		const { w, input, offers, shown } = bound(EcoDatePicker, start, "never", props);
		await input.trigger("click");
		await put(input, "05/01/2026");
		await input.trigger("keydown", { key: "Enter" });
		await settled();
		expect(offers).toEqual(["2026-01-05"]);
		expect(shown()).toBe("22/12/2026");
		expect(w.find(".cal").exists()).toBe(false);
	});

	it("emptying the field follows the same rule", async () => {
		const refused = bound(EcoDatePicker, start, "never", props);
		await type(refused.input, "");
		expect(refused.offers).toEqual([""]);
		expect(refused.shown()).toBe("22/12/2026");

		const later = bound(EcoDatePicker, start, "later", props);
		await type(later.input, "");
		expect(later.shown()).toBe("22/12/2026");
		later.value.value = "";
		await settled();
		expect(later.shown()).toBe("");

		const taken = bound(EcoDatePicker, start, "at once", props);
		await type(taken.input, "");
		expect(taken.value.value).toBe("");
		expect(taken.shown()).toBe("");
	});

	it("Apply follows the same rule, over text left in the field", async () => {
		const { w, input, value, offers, shown } = bound(EcoDatePicker, start, "never", props);
		await input.trigger("click");
		await put(input, "05/01/2026");
		await w.get(".cal__foot .btn--primary").trigger("click");
		await settled();
		expect(offers).toEqual(["2026-01-05"]);
		expect(shown()).toBe("22/12/2026");
		value.value = "2026-01-05";
		await settled();
		expect(shown()).toBe("05/01/2026");
	});

	it("Apply on the date the parent already holds replaces a bad text", async () => {
		const { w, input, shown } = bound(EcoDatePicker, start, "at once", props);
		await input.trigger("click");
		await put(input, "31/02/2026");
		await input.trigger("change");
		expect(input.attributes("aria-invalid")).toBe("true");
		await day(w, "22").trigger("click");
		await w.get(".cal__foot .btn--primary").trigger("click");
		await settled();
		expect(shown()).toBe("22/12/2026");
		expect(input.attributes("aria-invalid")).toBeUndefined();
	});

	it("uncontrolled: the field keeps what is typed, emptied or applied", async () => {
		for (const initial of [{}, { modelValue: start }]) {
			const { w, input, offers, shown } = alone(EcoDatePicker, { ...props, ...initial });
			await type(input, "05/01/2026");
			expect(shown()).toBe("05/01/2026");
			await input.trigger("click");
			await day(w, "9").trigger("click");
			await w.get(".cal__foot .btn--primary").trigger("click");
			await settled();
			expect(shown()).toBe("09/01/2026");
			await type(input, "");
			expect(shown()).toBe("");
			expect(offers()).toEqual(["2026-01-05", "2026-01-09", ""]);
		}
	});
});

describe("EcoTimePicker shows the time its parent holds", () => {
	const props = { label: "Send at" };
	const option = (w: VueWrapper, text: string) => w.findAll(".timeopt").find((b) => b.text() === text)!;

	it("v-model: a typed time is taken and shown", async () => {
		const { input, value, offers, shown } = bound(EcoTimePicker, "09:30", "at once", props);
		await type(input, "2pm");
		expect(value.value).toBe("14:00");
		expect(offers).toEqual(["14:00"]);
		expect(shown()).toBe("02:00 PM");
	});

	it("a refused time, typed, entered, emptied or chosen, gives way to the parent's", async () => {
		const { w, input, offers, shown } = bound(EcoTimePicker, "09:30", "never", props);
		await type(input, "2pm");
		expect(shown()).toBe("09:30 AM");
		expect(input.attributes("aria-invalid")).toBeUndefined();
		await put(input, "3pm");
		await input.trigger("keydown", { key: "Enter" });
		await settled();
		expect(shown()).toBe("09:30 AM");
		await type(input, "");
		expect(shown()).toBe("09:30 AM");
		await put(input, "4pm");
		await option(w, "10:00 AM").trigger("click");
		await settled();
		expect(shown()).toBe("09:30 AM");
		expect(offers).toEqual(["14:00", "15:00", "", "10:00"]);
	});

	it("a time taken later: the old one meanwhile, the new one after", async () => {
		const { input, value, shown } = bound(EcoTimePicker, "09:30", "later", props);
		await type(input, "2pm");
		expect(shown()).toBe("09:30 AM");
		value.value = "14:00";
		await settled();
		expect(shown()).toBe("02:00 PM");
	});

	it("choosing the time the parent already holds replaces a bad text", async () => {
		const { w, input, shown } = bound(EcoTimePicker, "09:30", "at once", props);
		await type(input, "25:00");
		expect(input.attributes("aria-invalid")).toBe("true");
		await option(w, "09:30 AM").trigger("click");
		await settled();
		expect(shown()).toBe("09:30 AM");
		expect(input.attributes("aria-invalid")).toBeUndefined();
	});

	it("uncontrolled: the field keeps what is typed, chosen or emptied", async () => {
		const { w, input, offers, shown } = alone(EcoTimePicker, { ...props, modelValue: "09:30" });
		await type(input, "2pm");
		expect(shown()).toBe("02:00 PM");
		await option(w, "10:00 AM").trigger("click");
		await settled();
		expect(shown()).toBe("10:00 AM");
		await type(input, "");
		expect(shown()).toBe("");
		expect(offers()).toEqual(["14:00", "10:00", ""]);
	});
});

describe("EcoNumberField shows the figure its parent holds", () => {
	const props = { label: "Marks", stepper: true };

	it("v-model: what is typed stays as typed", async () => {
		const { input, value, shown } = bound(EcoNumberField, 40, "at once", props);
		await type(input, "1,250");
		expect(value.value).toBe(1250);
		expect(shown()).toBe("1,250");
		await type(input, "");
		expect(value.value).toBeNull();
		expect(shown()).toBe("");
	});

	it("a refused figure is left alone while typing and gives way when the field is left", async () => {
		const { input, offers, shown } = bound(EcoNumberField, 40, "never", props);
		input.element.focus();
		await put(input, "4");
		await put(input, "45");
		await settled();
		expect(shown()).toBe("45");
		input.element.blur();
		await settled();
		expect(shown()).toBe("40");
		expect(offers).toEqual([4, 45]);
		await type(input, "");
		expect(shown()).toBe("40");
	});

	it("a figure taken later: the old one meanwhile, the new one after", async () => {
		const { input, value, shown } = bound(EcoNumberField, 40, "later", props);
		await type(input, "45");
		expect(shown()).toBe("40");
		value.value = 45;
		await settled();
		expect(shown()).toBe("45");
	});

	it("a parent that takes the figure a moment later never disturbs typing", async () => {
		const { input, value, shown } = bound(EcoNumberField, null, "later", props);
		input.element.focus();
		await put(input, "45");
		expect(shown()).toBe("45");
		value.value = 45;
		await settled();
		input.element.blur();
		await settled();
		expect(shown()).toBe("45");
	});

	it("a refused step or clamp gives way too", async () => {
		const steps = bound(EcoNumberField, 40, "never", props);
		await steps.w.get(".stepper__b--up").trigger("click");
		await settled();
		expect(steps.offers).toEqual([41]);
		expect(steps.shown()).toBe("40");
		await steps.input.trigger("keydown", { key: "ArrowDown" });
		await settled();
		expect(steps.offers).toEqual([41, 39]);
		expect(steps.shown()).toBe("40");

		const clamped = bound(EcoNumberField, 60, "never", { ...props, max: 50, clamp: true });
		await clamped.input.trigger("blur");
		await settled();
		expect(clamped.offers).toEqual([50]);
		expect(clamped.shown()).toBe("60");
	});

	it("text that is not a number stays, marked, when the parent keeps its figure", async () => {
		const { input, shown } = bound(EcoNumberField, 40, "never", props);
		await type(input, "4o");
		expect(shown()).toBe("4o");
		expect(input.attributes("aria-invalid")).toBe("true");
	});

	it("uncontrolled: the field keeps what is typed and stepped", async () => {
		const { w, input, offers, shown } = alone(EcoNumberField, { ...props, modelValue: 40 });
		await type(input, "45");
		expect(shown()).toBe("45");
		await w.get(".stepper__b--up").trigger("click");
		await settled();
		expect(shown()).toBe("46");
		await type(input, "");
		expect(shown()).toBe("");
		expect(offers()).toEqual([45, 46, null]);
	});
});

describe("EcoOtpField shows the code its parent holds", () => {
	it("a refused digit does not stay in its box", async () => {
		const { input, offers, shown } = bound(EcoOtpField, "", "never");
		await put(input, "4");
		await settled();
		expect(offers).toEqual(["4"]);
		expect(shown()).toBe("");
	});
});

describe("update:unusable: the shown text cannot be used, so it is not the model's value", () => {
	type Case = { name: string; field: Component; held: unknown; bad: string; good: string; other: unknown; props?: Record<string, unknown> };
	const cases: Case[] = [
		{ name: "EcoDatePicker, no such day", field: EcoDatePicker, held: "2026-12-22", bad: "31/02/2026", good: "05/01/2026", other: "2026-03-03" },
		{ name: "EcoDatePicker, past max", field: EcoDatePicker, held: "2026-12-22", bad: "23/12/2026", good: "05/01/2026", other: "2026-03-03", props: { max: "2026-12-22" } },
		{ name: "EcoDatePicker, before min", field: EcoDatePicker, held: "2026-12-22", bad: "31/12/2025", good: "05/01/2026", other: "2026-03-03", props: { min: "2026-01-01" } },
		{ name: "EcoTimePicker", field: EcoTimePicker, held: "09:30", bad: "25:00", good: "2pm", other: "11:00" },
		{ name: "EcoNumberField, letters", field: EcoNumberField, held: 40, bad: "4o", good: "45", other: 12 },
		{ name: "EcoNumberField, a lone minus", field: EcoNumberField, held: 40, bad: "-", good: "-4", other: 12 },
	];

	for (const { name, field, held, bad, good, other, props = {} } of cases) {
		describe(name, () => {
			/** A bound field and what it told its parent. */
			const listen = (take: Take = "at once") => {
				const told: boolean[] = [];
				const p = bound(field, held, take, { ...props, "onUpdate:unusable": (v: boolean) => told.push(v) });
				return { ...p, told };
			};

			it("true while such text is shown, false once it is corrected", async () => {
				const { input, told, shown } = listen();
				await type(input, bad);
				expect(shown()).toBe(bad);
				expect(told).toEqual([true]);
				await type(input, good);
				expect(told).toEqual([true, false]);
			});

			it("is told by the time the event is over, before a Save can read it", async () => {
				const { input, told } = listen();
				input.element.value = bad;
				input.element.dispatchEvent(new Event("input", { bubbles: true }));
				input.element.dispatchEvent(new Event("change", { bubbles: true }));
				expect(told).toEqual([true]);
			});

			it("says nothing about text that can be used, taken or refused", async () => {
				for (const take of ["at once", "never", "later"] as const) {
					const { input, told } = listen(take);
					await type(input, good);
					await type(input, "");
					expect(told, take).toEqual([]);
				}
			});

			it("a parent that refuses everything is told too, and the text stays to be corrected", async () => {
				const { input, told, shown } = listen("never");
				await type(input, bad);
				expect(shown()).toBe(bad);
				expect(told).toEqual([true]);
			});

			it("resets when the model changes from outside", async () => {
				const { input, value, told, shown } = listen();
				await type(input, bad);
				value.value = other;
				await settled();
				expect(shown()).not.toBe(bad);
				expect(told).toEqual([true, false]);
			});

			it("resets when the field is unmounted, and only if there is something to reset", async () => {
				for (const [text, want] of [[bad, [true, false]], [good, []]] as const) {
					const unusable = ref(false);
					const there = ref(true);
					const told: boolean[] = [];
					const w = mount(
						defineComponent(() => () => [
							there.value &&
								h(field, {
									...props,
									modelValue: held,
									"onUpdate:unusable": (v: boolean) => {
										told.push(v);
										unusable.value = v;
									},
								}),
							h("output", String(unusable.value)),
						]),
						{ attachTo: document.body },
					);
					mounted.push(w);
					await type(w.get("input") as DOMWrapper<HTMLInputElement>, text);
					expect(w.get("output").text()).toBe(String(text === bad));
					there.value = false;
					await settled();
					expect(told).toEqual(want);
					expect(w.get("output").text()).toBe("false");
				}
			});

			it("works as v-model:unusable and uncontrolled, and leaves no attribute behind", async () => {
				const unusable = ref(false);
				const w = mount(
					defineComponent(
						() => () => h(field, { ...props, unusable: unusable.value, "onUpdate:unusable": (v: boolean) => (unusable.value = v) }),
					),
					{ attachTo: document.body },
				);
				mounted.push(w);
				const input = w.get("input") as DOMWrapper<HTMLInputElement>;
				await type(input, bad);
				expect(unusable.value).toBe(true);
				expect(w.html()).not.toContain("unusable");
				await type(input, good);
				expect(unusable.value).toBe(false);
				await type(input, bad);
				expect(unusable.value).toBe(true);
			});
		});
	}

	it("EcoNumberField: a figure outside min/max is the model's value, so it is not unusable", async () => {
		const told: boolean[] = [];
		const { input, value } = bound(EcoNumberField, 40, "at once", { max: 50, "onUpdate:unusable": (v: boolean) => told.push(v) });
		await type(input, "99");
		expect(value.value).toBe(99);
		expect(told).toEqual([]);
	});

	it("EcoDatePicker: Apply over a bad text resets it", async () => {
		const told: boolean[] = [];
		const { w, input } = bound(EcoDatePicker, "2026-12-22", "at once", { "onUpdate:unusable": (v: boolean) => told.push(v) });
		await input.trigger("click");
		await put(input, "31/02/2026");
		await input.trigger("change");
		await w.get(".cal__foot .btn--primary").trigger("click");
		await settled();
		expect(told).toEqual([true, false]);
	});

	it("EcoTimePicker: showing the model in the other clock resets it", async () => {
		const told: boolean[] = [];
		const w = mount(EcoTimePicker, { props: { modelValue: "14:00", "onUpdate:unusable": (v: boolean) => told.push(v) } });
		mounted.push(w);
		const input = w.get("input") as DOMWrapper<HTMLInputElement>;
		await type(input, "25:00");
		await w.setProps({ hour12: false });
		expect(input.element.value).toBe("14:00");
		expect(input.attributes("aria-invalid")).toBeUndefined();
		expect(told).toEqual([true, false]);
	});
});

describe("bad text does not outlive what it was typed for", () => {
	const cases = [
		{ name: "EcoDatePicker", field: EcoDatePicker as Component, held: "2026-12-22", holds: "22/12/2026", none: "", bad: "31/02/2026" },
		{ name: "EcoTimePicker", field: EcoTimePicker as Component, held: "09:30", holds: "09:30 AM", none: "", bad: "25:00" },
		{ name: "EcoNumberField", field: EcoNumberField as Component, held: 40, holds: "40", none: null, bad: "4o" },
	];

	/** A parent that can disable the field and reach its `reset()`. */
	function screen(field: Component, initial: unknown, take: Take) {
		const value = ref(initial);
		const disabled = ref(false);
		const told: boolean[] = [];
		const offers: unknown[] = [];
		const inner = ref<{ reset: () => void } | null>(null);
		const w = mount(
			defineComponent(
				() => () =>
					h(field, {
						ref: inner,
						modelValue: value.value,
						disabled: disabled.value,
						"onUpdate:unusable": (v: boolean) => told.push(v),
						"onUpdate:modelValue": (v: unknown) => {
							offers.push(v);
							if (take === "at once") value.value = v;
						},
					}),
			),
			{ attachTo: document.body },
		);
		mounted.push(w);
		const input = w.get("input") as DOMWrapper<HTMLInputElement>;
		return { value, disabled, told, offers, input, shown: () => input.element.value, reset: () => inner.value!.reset() };
	}

	describe.each(cases)("$name", ({ field, held, holds, none, bad }) => {
		it.each([
			["a value", held, holds],
			["nothing", none, ""],
		])("disabled while the parent holds %s: shows that and is no longer unusable", async (_n, value, text) => {
			const s = screen(field, value, "never");
			await type(s.input, bad);
			expect(s.told).toEqual([true]);
			s.disabled.value = true;
			await settled();
			expect(s.shown()).toBe(text);
			expect(s.told).toEqual([true, false]);
			expect(s.input.attributes("aria-invalid")).toBeUndefined();
		});

		it("reset() shows the model, even when it has not changed", async () => {
			for (const [value, text] of [[held, holds], [none, ""]] as const) {
				const s = screen(field, value, "never");
				await type(s.input, bad);
				const offered = s.offers.length;
				s.reset();
				expect(s.told).toEqual([true, false]);
				await settled();
				expect(s.shown()).toBe(text);
				expect(s.input.attributes("aria-invalid")).toBeUndefined();
				expect(s.offers).toHaveLength(offered);
			}
		});

		it("reset() in the same breath as a new value ends on the new value", async () => {
			const s = screen(field, held, "never");
			await type(s.input, bad);
			s.value.value = none;
			s.reset();
			await settled();
			expect(s.shown()).toBe("");
			expect(s.told).toEqual([true, false]);
		});

		it("a parent that did not take the bad text's value and then empties the field empties it", async () => {
			const s = screen(field, held, "never");
			await type(s.input, bad);
			s.value.value = none;
			await settled();
			expect(s.shown()).toBe("");
			expect(s.told).toEqual([true, false]);
		});

		it("enabling again changes nothing", async () => {
			const s = screen(field, held, "at once");
			s.disabled.value = true;
			await settled();
			s.disabled.value = false;
			await settled();
			await type(s.input, bad);
			expect(s.shown()).toBe(bad);
			expect(s.told).toEqual([true]);
		});
	});

	it("EcoNumberField: a figure being disabled (a form while it saves) keeps its thousands signs", async () => {
		const s = screen(EcoNumberField, null, "at once");
		await type(s.input, "1,250");
		s.disabled.value = true;
		await settled();
		expect(s.shown()).toBe("1,250");
	});

	it("EcoNumberField: disabled while the focus is in it, it is judged as left", async () => {
		const w = mount(EcoNumberField, { props: { modelValue: 5, min: 10 }, attachTo: document.body });
		mounted.push(w);
		(w.get("input").element as HTMLInputElement).focus();
		await settled();
		expect(w.get("input").attributes("aria-invalid")).toBeUndefined();
		await w.setProps({ disabled: true });
		expect(w.get("input").attributes("aria-invalid")).toBe("true");
	});

	it("EcoNumberField: a parent that takes the empty value late does not disturb typing", async () => {
		const s = screen(EcoNumberField, 40, "later");
		s.input.element.focus();
		await put(s.input, "-");
		await settled();
		s.value.value = null;
		await settled();
		expect(s.shown()).toBe("-");
	});
});

describe("EcoDatePicker judges a bad date again when min or max changes", () => {
	/** The From/To pair of the docs: each end bounds the other. */
	function range(take: Take = "at once") {
		const from = ref("2026-08-01");
		const to = ref("2026-08-31");
		const offers: string[] = [];
		const bad = ref(false);
		const w = mount(
			defineComponent(() => () => [
				h(EcoDatePicker, {
					min: "2026-01-01",
					modelValue: from.value,
					max: to.value,
					"onUpdate:unusable": (v: boolean) => (bad.value = v),
					"onUpdate:modelValue": (v: string) => {
						offers.push(v);
						if (take === "at once") from.value = v;
					},
				}),
				h(EcoDatePicker, { modelValue: to.value, "onUpdate:modelValue": (v: string) => (to.value = v), min: from.value }),
			]),
			{ attachTo: document.body },
		);
		mounted.push(w);
		const [a, b] = w.findAll("input") as DOMWrapper<HTMLInputElement>[];
		return { from, to, offers, bad, a, b };
	}

	it("a date that is allowed now is offered, as if typed", async () => {
		const r = range();
		await type(r.a, "05/09/2026");
		expect([r.bad.value, r.from.value, r.offers]).toEqual([true, "2026-08-01", []]);
		await type(r.b, "30/09/2026");
		await settled();
		expect([r.bad.value, r.from.value, r.offers]).toEqual([false, "2026-09-05", ["2026-09-05"]]);
		expect(r.a.element.value).toBe("05/09/2026");
		expect(r.a.attributes("aria-invalid")).toBeUndefined();
	});

	it("offered and refused: the parent's date comes back", async () => {
		const r = range("never");
		await type(r.a, "05/09/2026");
		await type(r.b, "30/09/2026");
		await settled();
		expect(r.offers).toEqual(["2026-09-05"]);
		expect(r.a.element.value).toBe("01/08/2026");
		expect(r.bad.value).toBe(false);
	});

	it("one that is still not allowed, or no date at all, stays unusable", async () => {
		for (const text of ["05/12/2026", "31/02/2026"]) {
			const r = range();
			await type(r.a, text);
			await type(r.b, "30/09/2026");
			await settled();
			expect([r.bad.value, r.a.element.value, r.offers]).toEqual([true, text, []]);
		}
	});

	it("the model's own date is left alone when it falls outside", async () => {
		const r = range();
		r.to.value = "2026-07-01";
		await settled();
		expect([r.bad.value, r.a.element.value, r.offers]).toEqual([false, "01/08/2026", []]);
		expect(r.a.attributes("aria-invalid")).toBeUndefined();
	});

	it("a new value arriving with the new limits wins over the bad text", async () => {
		const r = range();
		await type(r.a, "05/09/2026");
		r.to.value = "2026-09-30";
		r.from.value = "2026-09-01";
		await settled();
		expect([r.bad.value, r.a.element.value, r.offers]).toEqual([false, "01/09/2026", []]);
	});

	it("disabled together with new limits: nothing is offered", async () => {
		const offers: string[] = [];
		const w = mount(EcoDatePicker, {
			attachTo: document.body,
			props: { modelValue: "2026-08-01", max: "2026-08-31", "onUpdate:modelValue": (v: string) => offers.push(v) },
		});
		mounted.push(w);
		const input = w.get("input") as DOMWrapper<HTMLInputElement>;
		await type(input, "05/09/2026");
		await w.setProps({ max: "2026-09-30", disabled: true });
		await settled();
		expect(offers).toEqual([]);
		expect(input.element.value).toBe("01/08/2026");
	});
});

describe("EcoNumberField reads a comma only as a thousands sign in its place", () => {
	it.each([
		["1,250", 1250],
		["12,345", 12345],
		["123,456", 123456],
		["1,234,567", 1234567],
		["12,34,567", 1234567],
		["1,50,000", 150000],
		["1,23,45,678", 12345678],
		["-1,250", -1250],
		["1,250.5", 1250.5],
		["12,34,567.25", 1234567.25],
		["1,250.", 1250],
		[" 1,250 ", 1250],
		["4.5", 4.5],
		["1250", 1250],
		["1234567", 1234567],
	])("%s is %d", async (text, figure) => {
		const told: boolean[] = [];
		const { input, value, shown } = bound(EcoNumberField, null, "at once", { "onUpdate:unusable": (v: boolean) => told.push(v) });
		await type(input, text);
		expect(value.value).toBe(figure);
		expect(shown()).toBe(text);
		expect(told).toEqual([]);
	});

	it.each(["4,5", "1.250,50", "0,250", "0,5", ",5", "5,", "1250,5", "1,2500", "1234,567", "1,,250", "12,34", "123,45,678", "1,234,56,789", "1.5,000", "1 250"])(
		"%s is unusable, never guessed",
		async (text) => {
			const told: boolean[] = [];
			const { input, value, shown } = bound(EcoNumberField, 40, "at once", { "onUpdate:unusable": (v: boolean) => told.push(v) });
			await type(input, text);
			expect(value.value).toBeNull();
			expect(shown()).toBe(text);
			expect(told).toEqual([true]);
			expect(input.attributes("aria-invalid")).toBe("true");
		},
	);

	it("is not marked on the way to a thousand, though it cannot be used yet", async () => {
		const told: boolean[] = [];
		const { input } = bound(EcoNumberField, null, "at once", { "onUpdate:unusable": (v: boolean) => told.push(v) });
		input.element.focus();
		for (const text of ["1", "1,", "1,2", "1,25", "1,250", "1,250,", "1,250,0", "12,34", "12,34,5", "-1,2"]) {
			await put(input, text);
			expect(input.attributes("aria-invalid"), text).toBeUndefined();
		}
		// More digits cannot bring these right.
		for (const text of ["1250,", "0,2", "1.5,", "1,2500"]) {
			await put(input, text);
			expect(input.attributes("aria-invalid"), text).toBe("true");
		}
	});

	it("a lone minus or point is marked once the field is left", async () => {
		for (const text of ["-", ".", "-."]) {
			const { input } = bound(EcoNumberField, null, "at once");
			input.element.focus();
			await put(input, text);
			expect(input.attributes("aria-invalid")).toBeUndefined();
			input.element.blur();
			await settled();
			expect(input.attributes("aria-invalid")).toBe("true");
		}
	});
});

describe("the order in which a parent hears", () => {
	it.each([
		["EcoDatePicker", EcoDatePicker as Component, "31/02/2026", "05/01/2026", "2026-01-05"],
		["EcoTimePicker", EcoTimePicker as Component, "25:00", "2pm", "14:00"],
		["EcoNumberField", EcoNumberField as Component, "4o", "45", 45],
	])("%s: bad first; a figure before the all-clear, a date or time after it, once the field is left", async (_n, field, bad, good, value) => {
		const heard: unknown[] = [];
		const w = mount(field, {
			attachTo: document.body,
			props: {
				modelValue: field === EcoNumberField ? 40 : field === EcoDatePicker ? "2026-12-22" : "09:30",
				"onUpdate:unusable": (v: boolean) => heard.push(v),
				"onUpdate:modelValue": (v: unknown) => {
					heard.push(v);
					return w.setProps({ modelValue: v } as never);
				},
			} as never,
		});
		mounted.push(w);
		const input = w.get("input") as DOMWrapper<HTMLInputElement>;
		await type(input, bad);
		expect(heard[0]).toBe(true);
		heard.length = 0;
		await type(input, good);
		expect(heard).toEqual(field === EcoNumberField ? [value, false] : [false, value]);
		await type(input, bad);
		heard.length = 0;
		await type(input, "");
		expect(heard).toEqual(field === EcoNumberField ? [false] : [false, ""]);
	});
});

describe("EcoTimePicker takes a typed time when the field loses the focus", () => {
	it("even when no change event came", async () => {
		const { input, offers, shown } = bound(EcoTimePicker, "09:30", "at once");
		input.element.focus();
		await put(input, "2pm");
		input.element.blur();
		await settled();
		expect(offers).toEqual(["14:00"]);
		expect(shown()).toBe("02:00 PM");
	});

	it("and offers nothing when nothing was typed, whatever the parent holds", async () => {
		for (const held of ["09:30", "9:30", "", "later today"]) {
			const { w, input, offers } = bound(EcoTimePicker, held, "at once", { hour12: false });
			input.element.focus();
			await input.trigger("click");
			await settled();
			expect(document.activeElement).not.toBe(input.element);
			await w.get(".timelist").trigger("keydown", { key: "Escape" });
			input.element.blur();
			await settled();
			expect(offers, held).toEqual([]);
		}
	});
});

describe("small rules of the three fields", () => {
	/** All in one go, as a script does it: no tick between the events. */
	const now = (input: DOMWrapper<HTMLInputElement>, text: string, last: Event) => {
		input.element.value = text;
		input.element.dispatchEvent(new Event("input", { bubbles: true }));
		input.element.dispatchEvent(last);
	};

	it("two different values in one tick are both offered", async () => {
		const { input, offers, shown } = bound(EcoDatePicker, "2026-12-22", "at once");
		now(input, "05/01/2026", new Event("change", { bubbles: true }));
		now(input, "06/01/2026", new Event("change", { bubbles: true }));
		await settled();
		expect(offers).toEqual(["2026-01-05", "2026-01-06"]);
		expect(shown()).toBe("06/01/2026");
	});

	it("EcoDatePicker: a date still being typed is not judged when the range changes", async () => {
		const offers: string[] = [];
		const w = mount(EcoDatePicker, {
			attachTo: document.body,
			props: { modelValue: "2026-08-01", max: "2026-08-31", "onUpdate:modelValue": (v: string) => offers.push(v) },
		});
		mounted.push(w);
		const input = w.get("input") as DOMWrapper<HTMLInputElement>;
		input.element.focus();
		await put(input, "05/0");
		await w.setProps({ max: "2026-09-30" });
		expect(input.element.value).toBe("05/0");
		expect(input.attributes("aria-invalid")).toBeUndefined();
		expect(offers).toEqual([]);
	});

	it("EcoDatePicker: a bad date being replaced is not judged when the range changes, only on leaving", async () => {
		const offers: string[] = [];
		const w = mount(EcoDatePicker, {
			attachTo: document.body,
			props: { modelValue: "2026-08-01", max: "2026-08-31", "onUpdate:modelValue": (v: string) => offers.push(v) },
		});
		mounted.push(w);
		const input = w.get("input") as DOMWrapper<HTMLInputElement>;
		await type(input, "05/09/2026");
		input.element.focus();
		await put(input, "");
		await w.setProps({ max: "2026-09-30" });
		await settled();
		expect(offers).toEqual([]);
		// A whole date in the box waits for the focus to go as well.
		await put(input, "06/09/2026");
		await w.setProps({ max: "2026-10-31" });
		await settled();
		expect(offers).toEqual([]);
		input.element.blur();
		await settled();
		expect(offers).toEqual(["2026-09-06"]);
	});

	it("EcoDatePicker: a box emptied without the focus is not an answer to a new range", async () => {
		const { w, input, offers } = alone(EcoDatePicker, { modelValue: "2026-08-01", max: "2026-08-31" });
		await type(input, "05/09/2026");
		await put(input, "");
		await w.setProps({ max: "2026-09-30" } as never);
		await settled();
		expect(offers()).toBeUndefined();
	});

	it("EcoDatePicker: leaving the field offers the date even when no change event came", async () => {
		const { input, offers, shown } = bound(EcoDatePicker, "2026-12-22", "at once");
		input.element.focus();
		await put(input, "5/1/2026");
		input.element.blur();
		await settled();
		expect(offers).toEqual(["2026-01-05"]);
		expect(shown()).toBe("05/01/2026");
	});

	it("EcoNumberField: a step over bad text sends the figure before the all-clear", async () => {
		const heard: unknown[] = [];
		const w = mount(EcoNumberField, {
			attachTo: document.body,
			props: {
				modelValue: null,
				stepper: true,
				min: 5,
				"onUpdate:unusable": (v: boolean) => heard.push(v),
				"onUpdate:modelValue": (v: number | null) => heard.push(v),
			},
		});
		mounted.push(w);
		await type(w.get("input") as DOMWrapper<HTMLInputElement>, "4o");
		expect(heard).toEqual([true]);
		await w.get(".stepper__b--up").trigger("click");
		expect(heard).toEqual([true, 6, false]);
	});

	it("EcoDatePicker: a new min counts as well as a new max", async () => {
		const { w, input, offers } = alone(EcoDatePicker, { modelValue: "2026-08-10", min: "2026-08-05" });
		await type(input, "01/08/2026");
		expect(input.attributes("aria-invalid")).toBe("true");
		await w.setProps({ min: "2026-08-01" } as never);
		await settled();
		expect(offers()).toEqual(["2026-08-01"]);
	});

	it.each([
		["EcoDatePicker", EcoDatePicker as Component, "2026-12-22", "31/02/2026", "22/12/2026"],
		["EcoTimePicker", EcoTimePicker as Component, "09:30", "25:00", "09:30 AM"],
	])("%s: typing the parent's own value over a bad text clears the mark", async (_n, field, held, bad, own) => {
		const told: boolean[] = [];
		const { input, offers } = bound(field, held, "never", { "onUpdate:unusable": (v: boolean) => told.push(v) });
		await type(input, bad);
		await type(input, own);
		expect(told).toEqual([true, false]);
		expect(input.attributes("aria-invalid")).toBeUndefined();
		expect(offers).toEqual([]);
	});

	it("EcoTimePicker: the parent's own time typed another way is shown its way", async () => {
		const { input, offers, shown } = bound(EcoTimePicker, "09:30", "never");
		await type(input, "9.30");
		expect(shown()).toBe("09:30 AM");
		expect(offers).toEqual([]);
	});

	it("EcoNumberField: leaving in the same breath as the last key keeps the text", async () => {
		const { input, value, shown } = bound(EcoNumberField, 40, "at once");
		now(input, "1,250", new FocusEvent("blur"));
		await settled();
		expect(value.value).toBe(1250);
		expect(shown()).toBe("1,250");
	});
});
