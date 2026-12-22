/* A field never shows one value while its parent holds another. Every field is driven by real DOM
 * events in the four ways an app binds it: v-model, a parent that refuses, one that takes the value
 * later (after a question), and no binding at all. */
import { afterEach, describe, expect, it } from "vitest";
import { mount, type DOMWrapper, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { EcoDatePicker } from "../src/lib/components/forms";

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
	await nextTick();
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
			await nextTick();
			expect(offers, take).toEqual(["2026-01-05"]);
		}
	});

	it("a date taken later: the old one meanwhile, the new one after", async () => {
		const { input, value, shown } = bound(EcoDatePicker, start, "later", props);
		await type(input, "05/01/2026");
		expect(shown()).toBe("22/12/2026");
		value.value = "2026-01-05";
		await nextTick();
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
		await nextTick();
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
		await nextTick();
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
		await nextTick();
		expect(offers).toEqual(["2026-01-05"]);
		expect(shown()).toBe("22/12/2026");
		value.value = "2026-01-05";
		await nextTick();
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
		await nextTick();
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
			await nextTick();
			expect(shown()).toBe("09/01/2026");
			await type(input, "");
			expect(shown()).toBe("");
			expect(offers()).toEqual(["2026-01-05", "2026-01-09", ""]);
		}
	});
});
