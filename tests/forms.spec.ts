import { describe, it, expect, afterEach } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import {
	EcoTextField,
	EcoCheckboxGroup,
	EcoCheckbox,
	EcoOtpField,
	EcoSelect,
	EcoSelectButton,
	EcoDatePicker,
	EcoTextarea,
	EcoSearchField,
	EcoNumberField,
	EcoSwitch,
	EcoPhoneField,
} from "../src/lib/components/forms";

const mounted: VueWrapper[] = [];
function track<T extends VueWrapper>(w: T): T {
	mounted.push(w);
	return w;
}
/** Mount with a working v-model: updates are fed back as props. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function withModel(
	component: any,
	props: Record<string, unknown>,
	opts: Record<string, unknown> = {},
): VueWrapper<any> {
	// eslint-disable-next-line prefer-const, @typescript-eslint/no-explicit-any
	let w: VueWrapper<any>;
	w = track(
		mount(component, {
			...opts,
			props: {
				...props,
				"onUpdate:modelValue": (v: unknown) =>
					w.setProps({ modelValue: v }),
			},
		}),
	);
	return w;
}

afterEach(() => {
	while (mounted.length) mounted.pop()!.unmount();
	document.body.innerHTML = "";
});

describe("EcoTextField", () => {
	it("binds v-model both ways and wires label/for", async () => {
		const w = track(
			mount(EcoTextField, {
				props: {
					label: "Name",
					modelValue: "Kiara",
					"onUpdate:modelValue": (v: string) =>
						w.setProps({ modelValue: v }),
				},
			}),
		);
		const input = w.get("input.input");
		expect((input.element as HTMLInputElement).value).toBe("Kiara");
		expect(w.get("label.field__l").attributes("for")).toBe(
			input.attributes("id"),
		);
		await input.setValue("Kiara Casmer");
		expect(w.emitted("update:modelValue")?.at(-1)).toEqual([
			"Kiara Casmer",
		]);
		await w.setProps({ modelValue: "Priya Nair" });
		expect((input.element as HTMLInputElement).value).toBe("Priya Nair");
	});

	it("shows the hint, and the error replaces it", async () => {
		const w = track(
			mount(EcoTextField, {
				props: { label: "Email", hint: "Work address only." },
			}),
		);
		expect(w.find(".field__hint").text()).toBe("Work address only.");
		expect(w.find(".field__err").exists()).toBe(false);
		await w.setProps({
			error: "That address is missing a domain, like .com.",
		});
		expect(w.find(".field__hint").exists()).toBe(false);
		const err = w.get(".field__err");
		expect(err.text()).toContain("missing a domain");
		const input = w.get("input");
		expect(input.attributes("aria-invalid")).toBe("true");
		expect(input.attributes("aria-describedby")).toBe(err.attributes("id"));
	});

	it("renders the required mark and an icon box", () => {
		const w = track(
			mount(EcoTextField, {
				props: { label: "Email", required: true, icon: "mail-line" },
			}),
		);
		expect(w.find("i.req").exists()).toBe(true);
		expect(w.find(".ifield .ifield__ico.ri-mail-line").exists()).toBe(true);
	});

	it("reveals a password with a pressed toggle that takes the end over iconEnd", async () => {
		const w = track(
			mount(EcoTextField, {
				props: {
					label: "Password",
					type: "password",
					reveal: true,
					iconEnd: "lock-line",
					hideLabel: "Hide it",
				},
				attrs: { autocomplete: "current-password", class: "login" },
			}),
		);
		const input = w.get("input.input");
		expect(input.attributes("type")).toBe("password");
		expect(input.attributes("autocomplete")).toBe("current-password");
		expect(w.classes()).toContain("login");
		expect(w.find(".ri-lock-line").exists()).toBe(false);
		expect(w.get(".ifield").classes()).toContain("ifield--reveal");
		expect(w.get(".ifield").classes()).not.toContain("ifield--end");
		const btn = w.get("button.ifield__btn");
		expect(btn.attributes("type")).toBe("button");
		expect(btn.attributes("aria-pressed")).toBe("false");
		expect(btn.attributes("aria-label")).toBe("Show password");
		expect(btn.attributes("aria-controls")).toBe(input.attributes("id"));
		expect(btn.find(".ri-eye-line").exists()).toBe(true);

		await btn.trigger("click");
		expect(input.attributes("type")).toBe("text");
		expect(btn.attributes("aria-pressed")).toBe("true");
		expect(btn.attributes("aria-label")).toBe("Hide it");
		expect(btn.find(".ri-eye-off-line").exists()).toBe(true);

		await btn.trigger("click");
		expect(input.attributes("type")).toBe("password");
	});

	it("ignores reveal on other types and keeps a leading icon beside it", async () => {
		const w = track(
			mount(EcoTextField, {
				props: { label: "Email", type: "email", reveal: true, iconEnd: "mail-line" },
			}),
		);
		expect(w.find(".ifield__btn").exists()).toBe(false);
		expect(w.get(".ifield").classes()).toContain("ifield--end");
		await w.setProps({ type: "password", icon: "lock-line", disabled: true });
		expect(w.find(".ifield__ico.ri-lock-line").exists()).toBe(true);
		expect(w.get(".ifield__btn").attributes("disabled")).toBeDefined();
	});
});

describe("EcoSwitch", () => {
	it("is a native checkbox with role=switch whose label toggles it", async () => {
		const w = withModel(EcoSwitch, {
			label: "Email me when a request is assigned",
			name: "assign_mail",
			modelValue: false,
		}, { attachTo: document.body });
		expect(w.element.tagName).toBe("LABEL");
		expect(w.classes()).toContain("switch");
		const input = w.get("input");
		const el = input.element as HTMLInputElement;
		expect(el.type).toBe("checkbox");
		expect(input.attributes("role")).toBe("switch");
		expect(input.attributes("name")).toBe("assign_mail");
		expect(input.attributes("aria-checked")).toBe("false");
		expect(w.get(".switch__b").text()).toBe("Email me when a request is assigned");

		await w.get(".switch__b").trigger("click");
		expect(w.props("modelValue")).toBe(true);
		expect(el.checked).toBe(true);
		expect(input.attributes("aria-checked")).toBe("true");
		expect(w.get(".switch__track").attributes("aria-hidden")).toBe("true");
	});

	it("toggles from the keyboard: focusable, and Space's click flips it", async () => {
		const w = withModel(EcoSwitch, { label: "Dark mode", modelValue: true }, { attachTo: document.body });
		const el = w.get("input").element as HTMLInputElement;
		el.focus();
		expect(document.activeElement).toBe(el);
		expect(el.tabIndex).toBe(0);
		// A browser turns Space on a focused checkbox into a click on it.
		el.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
		el.click();
		await nextTick();
		expect(w.props("modelValue")).toBe(false);
		expect(w.get("input").attributes("aria-checked")).toBe("false");
	});

	it("is busy and ignores input while loading, and wires the hint", async () => {
		const w = withModel(EcoSwitch, {
			label: "Auto-renew",
			hint: "Renews on the 1st of each month.",
			loading: true,
			modelValue: false,
			size: "sm",
		}, { attachTo: document.body });
		expect(w.classes()).toEqual(expect.arrayContaining(["switch--sm", "is-busy"]));
		const input = w.get("input");
		const el = input.element as HTMLInputElement;
		expect(input.attributes("aria-busy")).toBe("true");
		expect(input.attributes("disabled")).toBeUndefined();
		el.click();
		await w.get(".switch__b").trigger("click");
		expect(el.checked).toBe(false);
		expect(w.emitted("update:modelValue")).toBeUndefined();
		expect(input.attributes("aria-describedby")).toBe(w.get(".switch__h").attributes("id"));

		await w.setProps({ loading: false });
		expect(input.attributes("aria-busy")).toBeUndefined();
		el.click();
		await nextTick();
		expect(w.props("modelValue")).toBe(true);
	});

	it("passes attributes to the input and honours disabled and id", async () => {
		const w = track(
			mount(EcoSwitch, {
				props: { id: "sw-x", disabled: true },
				attrs: { "aria-label": "Notifications", class: "row-switch" },
			}),
		);
		expect(w.classes()).toEqual(expect.arrayContaining(["row-switch", "is-disabled"]));
		expect(w.attributes("aria-label")).toBeUndefined();
		const input = w.get("input");
		expect(input.attributes("aria-label")).toBe("Notifications");
		expect(input.attributes("id")).toBe("sw-x");
		expect(input.attributes("disabled")).toBeDefined();
		expect(w.find(".switch__b").exists()).toBe(false);
	});
});

describe("EcoTextarea", () => {
	it("counts characters and turns is-over past the limit", async () => {
		const w = track(
			mount(EcoTextarea, {
				props: { label: "Reason", maxlength: 5, modelValue: "abc" },
			}),
		);
		expect(w.get(".charcount").text()).toBe("3/5");
		await w.setProps({ modelValue: "abcdefg" });
		expect(w.get(".charcount").classes()).toContain("is-over");
	});
});

describe("EcoCheckbox / EcoCheckboxGroup", () => {
	// The body is a flex column (label over hint). Slot content placed straight in it made every
	// inline child a row of its own: "I agree to the / Terms / and / Privacy Policy".
	it.each([
		["EcoCheckbox", EcoCheckbox, ".checkbox__b"],
		["EcoSwitch", EcoSwitch, ".switch__b"],
	])("%s keeps a label with inline links in one flow", (_name, component, body) => {
		const w = track(
			mount(component as typeof EcoCheckbox, {
				slots: { default: 'I agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>' },
			}),
		);
		const b = w.get(body).element;
		expect(b.children).toHaveLength(1);
		expect(b.children[0].tagName).toBe("SPAN");
		expect(b.children[0].querySelectorAll("a")).toHaveLength(2);
		expect(b.textContent).toBe("I agree to the Terms and Privacy Policy");
	});

	it("sets indeterminate as a property", async () => {
		const w = track(
			mount(EcoCheckbox, {
				props: { label: "All rows", indeterminate: true },
			}),
		);
		await nextTick();
		expect((w.get("input").element as HTMLInputElement).indeterminate).toBe(
			true,
		);
	});

	it("keeps an array model", async () => {
		const options = [
			{ label: "Request", value: "request" },
			{ label: "Owner", value: "owner" },
			{ label: "Status history", value: "history" },
		];
		const w = withModel(EcoCheckboxGroup, {
			label: "Columns to export",
			options,
			modelValue: ["request"],
		});
		const boxes = w.findAll("input.cbox");
		expect((boxes[0].element as HTMLInputElement).checked).toBe(true);
		await boxes[2].setValue(true);
		expect(w.props("modelValue")).toEqual(["request", "history"]);
		await boxes[0].setValue(false);
		expect(w.props("modelValue")).toEqual(["history"]);
	});

	it("shows one error for the group and marks every box invalid", () => {
		const w = track(
			mount(EcoCheckboxGroup, {
				props: {
					label: "Notify by",
					row: true,
					error: "Choose at least one way to be notified.",
					options: [
						{ label: "Email", value: "email" },
						{ label: "SMS", value: "sms" },
					],
				},
			}),
		);
		expect(w.classes()).toContain("checkgroup--row");
		expect(w.findAll(".field__err")).toHaveLength(1);
		expect(w.findAll('input[aria-invalid="true"]')).toHaveLength(2);
	});
});

describe("EcoOtpField", () => {
	it("fills every box from a paste and emits complete", async () => {
		const w = withModel(
			EcoOtpField,
			{ length: 6, modelValue: "" },
			{ attachTo: document.body },
		);
		const boxes = w.findAll("input.otp__d");
		await boxes[0].trigger("paste", {
			clipboardData: { getData: () => "428 913" },
		});
		await nextTick();
		expect(w.props("modelValue")).toBe("428913");
		expect(w.emitted("complete")?.[0]).toEqual(["428913"]);
		expect(w.findAll(".otp__d.is-filled")).toHaveLength(6);
	});

	it("advances on input and goes back on Backspace", async () => {
		const w = withModel(
			EcoOtpField,
			{ length: 4, modelValue: "" },
			{ attachTo: document.body },
		);
		const boxes = () => w.findAll("input.otp__d");
		await boxes()[0].setValue("4");
		await nextTick();
		expect(w.props("modelValue")).toBe("4");
		expect(document.activeElement).toBe(boxes()[1].element);
		await boxes()[1].setValue("2");
		await nextTick();
		expect(document.activeElement).toBe(boxes()[2].element);
		await boxes()[2].trigger("keydown", { key: "Backspace" });
		await nextTick();
		expect(w.props("modelValue")).toBe("4");
		expect(document.activeElement).toBe(boxes()[1].element);
	});

	it("ignores non-digits", async () => {
		const w = track(
			mount(EcoOtpField, { props: { length: 4, modelValue: "" } }),
		);
		await w.findAll("input.otp__d")[0].setValue("a");
		expect(w.emitted("update:modelValue")).toBeUndefined();
	});
});

describe("EcoSelect", () => {
	const options = [
		{ label: "Amsterdam · 6 bays", value: "ams" },
		{ label: "Dublin · 3 bays", value: "dub" },
		{ label: "Leeds · 5 bays", value: "lds" },
		{
			label: "Lyon",
			value: "lyo",
			disabled: true,
			hint: "Closed for refit",
		},
		{ label: "Rotterdam · 8 bays", value: "rtm" },
	];

	function mountSelect(modelValue: string | null = null) {
		const w = withModel(
			EcoSelect,
			{
				label: "Site",
				options,
				modelValue,
				placeholder: "Choose a site",
			},
			{ attachTo: document.body },
		);
		return w;
	}

	it("opens with ArrowDown, skips disabled options and selects with Enter", async () => {
		const w = mountSelect();
		const btn = w.get("button.selbtn");
		expect(btn.attributes("data-placeholder")).toBe("");
		await btn.trigger("keydown", { key: "ArrowDown" });
		expect(btn.attributes("aria-expanded")).toBe("true");
		expect(w.get(".menu--select").classes()).toContain("is-open");
		// first option highlighted
		expect(w.findAll(".menu__opt")[0].classes()).toContain("is-hi");
		await btn.trigger("keydown", { key: "ArrowDown" });
		await btn.trigger("keydown", { key: "ArrowDown" });
		await btn.trigger("keydown", { key: "ArrowDown" }); // skips Lyon (disabled)
		const hi = w.get(".menu__opt.is-hi");
		expect(hi.text()).toContain("Rotterdam");
		expect(btn.attributes("aria-activedescendant")).toBe(
			hi.attributes("id"),
		);
		await btn.trigger("keydown", { key: "Enter" });
		expect(w.props("modelValue")).toBe("rtm");
		expect(btn.attributes("aria-expanded")).toBe("false");
		expect(w.get(".selbtn__v").text()).toBe("Rotterdam · 8 bays");
		expect(btn.attributes("data-placeholder")).toBeUndefined();
	});

	it("type-ahead jumps, Escape closes and returns focus", async () => {
		const w = mountSelect("ams");
		const btn = w.get("button.selbtn");
		await btn.trigger("click");
		await btn.trigger("keydown", { key: "l" });
		expect(w.get(".menu__opt.is-hi").text()).toContain("Leeds");
		await btn.trigger("keydown", { key: "Escape" });
		await nextTick();
		expect(btn.attributes("aria-expanded")).toBe("false");
		expect(w.props("modelValue")).toBe("ams");
		expect(document.activeElement).toBe(btn.element);
	});

	it("closes on an outside click", async () => {
		const w = mountSelect();
		const btn = w.get("button.selbtn");
		await btn.trigger("click");
		expect(btn.attributes("aria-expanded")).toBe("true");
		document.body.dispatchEvent(
			new MouseEvent("mousedown", { bubbles: true }),
		);
		await nextTick();
		expect(btn.attributes("aria-expanded")).toBe("false");
	});

	function mountSearch(props: Record<string, unknown> = {}) {
		return withModel(
			EcoSelect,
			{
				label: "Site",
				options,
				modelValue: null,
				searchable: true,
				...props,
			},
			{ attachTo: document.body },
		);
	}
	const shown = (w: VueWrapper) =>
		w.findAll(".menu__opt").map((o) => o.find(".lbl").text());

	it("searchable: the search box is the combobox, takes focus and filters on label and hint", async () => {
		const w = mountSearch();
		const btn = w.get("button.selbtn");
		const find = w.get(".menu__find input");
		const list = w.get("[role='listbox']");
		// The trigger stays a plain button that opens a listbox.
		expect(btn.attributes("role")).toBeUndefined();
		expect(btn.attributes("aria-haspopup")).toBe("listbox");
		expect(find.attributes("role")).toBe("combobox");
		expect(find.attributes("aria-autocomplete")).toBe("list");
		expect(find.attributes("aria-controls")).toBe(list.attributes("id"));
		expect(find.attributes("aria-labelledby")).toBe(
			list.attributes("aria-labelledby"),
		);
		expect(find.attributes("aria-expanded")).toBe("false");
		expect(find.attributes("placeholder")).toBe("Search");

		await btn.trigger("click");
		await nextTick();
		expect(document.activeElement).toBe(find.element);
		expect(find.attributes("aria-expanded")).toBe("true");
		expect(btn.attributes("aria-activedescendant")).toBeUndefined();

		await find.setValue("AM");
		expect(shown(w)).toEqual(["Amsterdam · 6 bays", "Rotterdam · 8 bays"]);
		await find.setValue("refit"); // matches Lyon's hint
		expect(shown(w)).toEqual(["Lyon"]);
		await find.setValue("  ");
		expect(shown(w)).toHaveLength(options.length);
	});

	it("searchable: arrows, Home and End move the highlight from the search box; Enter chooses", async () => {
		const w = mountSearch();
		await w.get("button.selbtn").trigger("click");
		const find = w.get(".menu__find input");
		await find.setValue("bays"); // every site but Lyon
		const hi = () => w.get(".menu__opt.is-hi");
		expect(hi().text()).toContain("Amsterdam");
		expect(find.attributes("aria-activedescendant")).toBe(
			hi().attributes("id"),
		);
		await find.trigger("keydown", { key: "End" });
		expect(hi().text()).toContain("Rotterdam");
		await find.trigger("keydown", { key: "ArrowUp" });
		expect(hi().text()).toContain("Leeds");
		await find.trigger("keydown", { key: "Home" });
		expect(hi().text()).toContain("Amsterdam");
		await find.trigger("keydown", { key: "ArrowDown" });
		expect(hi().text()).toContain("Dublin");
		expect(find.attributes("aria-activedescendant")).toBe(
			hi().attributes("id"),
		);
		await find.trigger("keydown", { key: "Enter" });
		expect(w.props("modelValue")).toBe("dub");
		await nextTick();
		expect(w.get("button.selbtn").attributes("aria-expanded")).toBe(
			"false",
		);
		expect(document.activeElement).toBe(w.get("button.selbtn").element);
		// The query resets once the list closes.
		expect((find.element as HTMLInputElement).value).toBe("");
		expect(shown(w)).toHaveLength(options.length);
	});

	it("searchable: Escape closes and returns focus to the trigger, Tab closes", async () => {
		const w = mountSearch();
		const btn = w.get("button.selbtn");
		await btn.trigger("click");
		const find = w.get(".menu__find input");
		await find.setValue("dub");
		await find.trigger("keydown", { key: "Escape" });
		await nextTick();
		expect(btn.attributes("aria-expanded")).toBe("false");
		expect(document.activeElement).toBe(btn.element);
		expect(w.props("modelValue")).toBeNull();

		await btn.trigger("click");
		await find.trigger("keydown", { key: "Tab" });
		expect(btn.attributes("aria-expanded")).toBe("false");
	});

	it("searchable: typing on the closed trigger opens the list with the character in the box", async () => {
		const w = mountSearch();
		const btn = w.get("button.selbtn");
		await btn.trigger("keydown", { key: "r" });
		await nextTick();
		const find = w.get(".menu__find input");
		expect(btn.attributes("aria-expanded")).toBe("true");
		expect((find.element as HTMLInputElement).value).toBe("r");
		expect(document.activeElement).toBe(find.element);
		expect(w.get(".menu__opt.is-hi").text()).toContain("Amsterdam");
	});

	it("filter accepts a function", async () => {
		const w = mountSearch({
			filter: (o: { label: string }, q: string) => o.label.startsWith(q),
		});
		await w.get("button.selbtn").trigger("click");
		await w.get(".menu__find input").setValue("L");
		expect(shown(w)).toEqual(["Leeds · 5 bays", "Lyon"]);
	});

	it("filter=false leaves options to the parent and emits search as the query changes", async () => {
		const w = mountSearch({ filter: false, modelValue: "ams" });
		const btn = w.get("button.selbtn");
		await btn.trigger("click");
		const find = w.get(".menu__find input");
		await find.setValue("dub");
		expect(w.emitted("search")).toEqual([["dub"]]);
		expect(shown(w)).toHaveLength(options.length); // not filtered locally

		// The parent loads, then answers with results that leave out the chosen option.
		await w.setProps({ loading: true });
		expect(w.get("[role='status']").text()).toBe("Loading options…");
		await w.setProps({ loading: false, options: [options[1]] });
		expect(shown(w)).toEqual(["Dublin · 3 bays"]);
		expect(w.get(".menu__opt.is-hi").text()).toContain("Dublin");
		// The trigger keeps the chosen label.
		expect(w.get(".selbtn__v").text()).toBe("Amsterdam · 6 bays");

		await find.trigger("keydown", { key: "Escape" });
		expect(w.emitted("search")).toEqual([["dub"], [""]]);
	});

	it("loading shows a status row instead of the options and marks the listbox busy", async () => {
		const w = mountSearch({ loading: true, loadingText: "Finding sites…" });
		const list = w.get("[role='listbox']");
		expect(list.attributes("aria-busy")).toBe("true");
		await w.get("button.selbtn").trigger("click");
		const status = w.get("[role='status']");
		expect(status.text()).toBe("Finding sites…");
		expect(status.classes()).toContain("menu__empty");
		expect(w.findAll(".menu__opt")).toHaveLength(0);
		await w.get(".menu__find input").trigger("keydown", { key: "Enter" });
		expect(w.props("modelValue")).toBeNull();
	});

	it("empty: says No options, No matches, or emptyText", async () => {
		const w = mountSearch({ options: [] });
		await w.get("button.selbtn").trigger("click");
		expect(w.get(".menu__empty").text()).toBe("No options");
		await w.setProps({ options });
		expect(w.find(".menu__empty").exists()).toBe(false);
		expect(w.get("[role='status']").text()).toBe("");
		await w.get(".menu__find input").setValue("zzz");
		expect(w.get(".menu__empty").text()).toBe("No matches");
		await w.setProps({ emptyText: "No site by that name" });
		expect(w.get(".menu__empty").text()).toBe("No site by that name");
	});

	it("clearable: the × clears without opening and returns focus to the trigger", async () => {
		const w = withModel(
			EcoSelect,
			{
				label: "Site",
				options,
				modelValue: "dub",
				clearable: true,
				clearLabel: "Clear site",
			},
			{ attachTo: document.body },
		);
		const btn = w.get("button.selbtn");
		const x = w.get("button.select__x");
		expect(x.attributes("aria-label")).toBe("Clear site");
		expect(x.element.parentElement).toBe(btn.element.parentElement);
		expect(w.get(".select").classes()).toContain("has-clear");
		await x.trigger("click");
		expect(w.props("modelValue")).toBeNull();
		expect(w.emitted("clear")).toHaveLength(1);
		expect(btn.attributes("aria-expanded")).toBe("false");
		expect(document.activeElement).toBe(btn.element);
		expect(w.find("button.select__x").exists()).toBe(false);
		expect(btn.attributes("data-placeholder")).toBe("");
	});

	it("clearable: Delete and Backspace on the closed trigger clear; not when disabled", async () => {
		const w = withModel(
			EcoSelect,
			{ label: "Site", options, modelValue: "dub", clearable: true },
			{ attachTo: document.body },
		);
		const btn = w.get("button.selbtn");
		await btn.trigger("keydown", { key: "Delete" });
		expect(w.props("modelValue")).toBeNull();
		await w.setProps({ modelValue: "lds" });
		await btn.trigger("keydown", { key: "Backspace" });
		expect(w.props("modelValue")).toBeNull();
		expect(w.emitted("clear")).toHaveLength(2);
		expect(btn.attributes("aria-expanded")).toBe("false");

		await w.setProps({ modelValue: "lds", disabled: true });
		expect(w.find("button.select__x").exists()).toBe(false);
		await btn.trigger("keydown", { key: "Delete" });
		expect(w.props("modelValue")).toBe("lds");

		// Without clearable, Delete does nothing.
		await w.setProps({ disabled: false, clearable: false });
		await btn.trigger("keydown", { key: "Delete" });
		expect(w.props("modelValue")).toBe("lds");
	});
});

describe("EcoSelect keeps its element when a hint or an error comes and goes", () => {
	const options = [
		{ value: "a", label: "Alpha" },
		{ value: "b", label: "Beta" },
	];

	it("without a label, the trigger keeps the keyboard focus", async () => {
		const w = track(mount(EcoSelect, { attachTo: document.body, props: { options, labelledby: "x" } }));
		const root = w.element;
		const trigger = w.get("button.selbtn").element as HTMLButtonElement;
		trigger.focus();
		for (const line of [{ error: "Choose a team." }, { error: undefined }, { hint: "One only." }, { hint: undefined }]) {
			await w.setProps(line);
			expect(w.get("button.selbtn").element).toBe(trigger);
			expect(document.activeElement).toBe(trigger);
			expect(w.element).toBe(root);
		}
	});

	it("the search box of an open list keeps the focus and the query", async () => {
		const w = track(mount(EcoSelect, { attachTo: document.body, props: { options, searchable: true } }));
		await w.get("button.selbtn").trigger("click");
		await nextTick();
		const find = w.get(".menu__find input");
		await find.setValue("be");
		await w.setProps({ error: "Choose a team." });
		expect(document.activeElement).toBe(find.element);
		expect((find.element as HTMLInputElement).value).toBe("be");
		expect(w.findAll(".menu__opt")).toHaveLength(1);
	});

	it("is a plain div on its own, and a field with its line once there is one", async () => {
		const w = track(mount(EcoSelect, { props: { options, first: true, class: "mine" } }));
		expect(w.element.outerHTML).toMatch(/^<div class="mine">/);
		expect(w.findAll(".field, .field__l, .field__err, .field__hint")).toHaveLength(0);
		await w.setProps({ error: "Choose a team." });
		expect(w.classes().sort()).toEqual(["field", "field--first", "mine"]);
		const by = w.get("button.selbtn").attributes("aria-describedby")!;
		expect(w.get(`#${by}`).text()).toBe("Choose a team.");
		await w.setProps({ error: undefined, class: undefined });
		expect(w.element.hasAttribute("class")).toBe(false);
	});
});

describe("EcoSelectButton keeps its element when a hint or an error comes and goes", () => {
	const options = [{ value: "a", label: "Alpha" }];

	it.each([{}, { ariaLabel: "Team" }])("without a label, the trigger keeps the keyboard focus (%o)", async (named) => {
		const w = track(mount(EcoSelectButton, { attachTo: document.body, props: { options, ...named } }));
		const root = w.element;
		expect(root.hasAttribute("class")).toBe(false);
		const trigger = w.get("button.selbtn").element as HTMLButtonElement;
		trigger.focus();
		for (const line of [{ error: "Choose a team." }, { error: undefined }, { hint: "One only." }, { hint: undefined }]) {
			await w.setProps(line);
			expect(document.activeElement).toBe(trigger);
			expect(w.element).toBe(root);
			expect(w.classes()).toEqual(Object.values(line)[0] ? ["field"] : []);
		}
	});
});

describe("EcoDatePicker", () => {
	it("emits the chosen day as an ISO date", async () => {
		const w = track(
			mount(EcoDatePicker, {
				attachTo: document.body,
				props: {
					label: "Start date",
					modelValue: "2026-08-08",
					today: "2026-08-03",
				},
			}),
		);
		const input = w.get("input.input");
		expect((input.element as HTMLInputElement).value).toBe("08/08/2026");
		await input.trigger("click");
		await nextTick();
		expect(w.get(".cal__m").text()).toBe("August 2026");
		expect(w.findAll(".cal__d")).toHaveLength(42);
		expect(w.get(".cal__d.is-sel").text()).toBe("8");
		expect(w.get(".cal__d.is-today").text()).toBe("3");
		expect(w.findAll(".cal__d.is-out")).toHaveLength(11);

		const day20 = w
			.findAll(".cal__d:not(.is-out)")
			.find((b) => b.text() === "20")!;
		await day20.trigger("click");
		await w.get(".cal__foot .btn--primary").trigger("click");
		expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["2026-08-20"]);
	});

	it("moves by keyboard across months and respects max", async () => {
		const w = track(
			mount(EcoDatePicker, {
				attachTo: document.body,
				props: {
					modelValue: "2026-08-31",
					max: "2026-09-02",
					today: "2026-08-03",
				},
			}),
		);
		await w.get("input").trigger("keydown", { key: "ArrowDown" });
		await nextTick();
		await w.get(".cal__grid").trigger("keydown", { key: "ArrowRight" });
		await nextTick();
		expect(w.get(".cal__m").text()).toBe("September 2026");
		expect(w.get('.cal__d[tabindex="0"]').text()).toBe("1");
		await w.get(".cal__grid").trigger("keydown", { key: "ArrowDown" }); // clamps to max
		await nextTick();
		const f = w.get('.cal__d[tabindex="0"]');
		expect(f.text()).toBe("2");
		await f.trigger("click");
		await w.get(".cal__foot .btn--primary").trigger("click");
		expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["2026-09-02"]);
	});

	it("accepts a typed date", async () => {
		const w = track(mount(EcoDatePicker, { props: { modelValue: "" } }));
		const input = w.get("input");
		await input.setValue("31/08/2026");
		await input.trigger("change");
		expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["2026-08-31"]);
	});

	describe("typing with the calendar open", () => {
		const open = async (props = {}) => {
			const w = track(
				mount(EcoDatePicker, {
					attachTo: document.body,
					props: { modelValue: "2026-06-01", today: "2026-08-03", ...props },
				}),
			);
			const input = w.get("input");
			(input.element as HTMLInputElement).focus();
			await input.trigger("click");
			await nextTick();
			return { w, input };
		};

		it("a click stays in the field and selects its date; ArrowDown moves into the calendar", async () => {
			const { w, input } = await open();
			expect(w.find(".cal").exists()).toBe(true);
			expect(document.activeElement).toBe(input.element);
			const { selectionStart, selectionEnd } = input.element as HTMLInputElement;
			expect([selectionStart, selectionEnd]).toEqual([0, 10]);
			await input.trigger("keydown", { key: "ArrowDown" });
			await nextTick();
			expect(document.activeElement).toBe(w.get('.cal__d[tabindex="0"]').element);
		});

		it("the calendar follows a complete typed date, and Apply keeps it", async () => {
			const { w, input } = await open();
			await input.setValue("05/04/20");
			expect(w.get(".cal__m").text()).toBe("June 2026");
			await input.setValue("05/04/2026");
			expect(w.get(".cal__m").text()).toBe("April 2026");
			expect(w.get(".cal__d.is-sel").text()).toBe("5");
			await w.get(".cal__foot .btn--primary").trigger("click");
			expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["2026-04-05"]);
		});

		it("Enter keeps the date and closes; a bad date stays open and marked", async () => {
			const { w, input } = await open({ max: "2026-12-31" });
			await input.setValue("01/01/2027");
			await input.trigger("keydown", { key: "Enter" });
			expect(w.find(".cal").exists()).toBe(true);
			expect(input.attributes("aria-invalid")).toBe("true");
			expect(w.emitted("update:modelValue")).toBeUndefined();
			await input.setValue("05/04/2026");
			await input.trigger("keydown", { key: "Enter" });
			expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["2026-04-05"]);
			expect(w.find(".cal").exists()).toBe(false);
		});

		it("leaving the field keeps the date even when no change event came", async () => {
			const { w, input } = await open();
			await input.setValue("05/04/2026");
			(input.element as HTMLInputElement).blur();
			expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["2026-04-05"]);
		});
	});
});

describe("EcoSearchField / EcoNumberField", () => {
	it("emits search on Enter and clears", async () => {
		const w = track(
			mount(EcoSearchField, {
				props: { modelValue: "north", variant: "finder" },
			}),
		);
		expect(w.classes()).toContain("finder");
		expect(w.classes()).toContain("has-value");
		await w.get("input").trigger("keydown", { key: "Enter" });
		expect(w.emitted("search")?.[0]).toEqual(["north"]);
		await w.get(".finder__x").trigger("click");
		expect(w.emitted("update:modelValue")?.at(-1)).toEqual([""]);
	});

	it("passes attributes and listeners to the input, class to the wrapper", async () => {
		const seen: string[] = [];
		const w = track(
			mount(EcoSearchField, {
				props: { modelValue: "ann", label: "Search people" },
				attrs: {
					id: "people-q",
					class: "toolbar__q",
					role: "combobox",
					"aria-controls": "people-list",
					"aria-expanded": "true",
					"aria-activedescendant": "people-opt-0",
					"aria-autocomplete": "list",
					onKeydown: (e: KeyboardEvent) => seen.push(e.key),
				},
			}),
		);
		expect(w.classes()).toContain("toolbar__q");
		expect(w.attributes("id")).toBeUndefined();
		expect(w.attributes("role")).toBeUndefined();
		const input = w.get("input");
		expect(input.attributes("id")).toBe("people-q");
		expect(input.attributes("role")).toBe("combobox");
		expect(input.attributes("aria-controls")).toBe("people-list");
		expect(input.attributes("aria-expanded")).toBe("true");
		expect(input.attributes("aria-activedescendant")).toBe("people-opt-0");
		expect(input.attributes("aria-autocomplete")).toBe("list");
		expect(input.classes()).not.toContain("toolbar__q");
		// Both handlers run: the parent's and the field's own Enter.
		await input.trigger("keydown", { key: "Enter" });
		expect(seen).toEqual(["Enter"]);
		expect(w.emitted("search")?.[0]).toEqual(["ann"]);
	});

	it("leaves Enter and Escape to a parent handler that prevents the default", async () => {
		const w = track(
			mount(EcoSearchField, {
				props: { modelValue: "ann" },
				attrs: { onKeydown: (e: KeyboardEvent) => e.preventDefault() },
			}),
		);
		await w.get("input").trigger("keydown", { key: "Enter" });
		await w.get("input").trigger("keydown", { key: "Escape" });
		expect(w.emitted("search")).toBeUndefined();
		expect(w.emitted("clear")).toBeUndefined();
	});

	it("clears the model and marks the input invalid for text that is not a number", async () => {
		const w = withModel(EcoNumberField, { modelValue: 12, label: "Price" });
		const input = w.get("input");
		await input.setValue("12a");
		expect(w.props("modelValue")).toBeNull();
		expect(input.element.value).toBe("12a");
		expect(input.attributes("aria-invalid")).toBe("true");
		await input.setValue("1,250");
		expect(w.props("modelValue")).toBe(1250);
		expect(input.attributes("aria-invalid")).toBeUndefined();
		// On the way to a number: empty model, but not flagged while typing.
		await input.trigger("focus");
		await input.setValue("-");
		expect(w.props("modelValue")).toBeNull();
		expect(input.attributes("aria-invalid")).toBeUndefined();
		await input.setValue("12.");
		expect(w.props("modelValue")).toBe(12);
	});

	it("uses a decimal keypad for fractional steps and keeps a passed inputmode", () => {
		const whole = track(mount(EcoNumberField, { props: { modelValue: 3 } }));
		expect(whole.get("input").attributes("inputmode")).toBe("numeric");
		const frac = track(mount(EcoNumberField, { props: { modelValue: 2.5, step: 0.5, stepper: true } }));
		expect(frac.get("input").attributes("inputmode")).toBe("decimal");
		const passed = track(mount(EcoNumberField, { props: { modelValue: 18 }, attrs: { inputmode: "decimal" } }));
		expect(passed.get("input").attributes("inputmode")).toBe("decimal");
	});

	it("steps within bounds and disables at the end", async () => {
		const w = withModel(EcoNumberField, {
			modelValue: 299,
			min: 5,
			max: 300,
			stepper: true,
			unit: "sec",
		});
		await w.get(".stepper__b--up").trigger("click");
		expect(w.props("modelValue")).toBe(300);
		expect(w.get(".stepper__b--up").attributes("disabled")).toBeDefined();
		expect(w.get(".input__unit").text()).toBe("sec");
	});

	it("offers the decimal keypad only for a fractional step", async () => {
		const whole = track(mount(EcoNumberField, { props: { label: "Seats" } }));
		expect(whole.get("input").attributes("inputmode")).toBe("numeric");
		const half = withModel(EcoNumberField, { modelValue: 2, step: 0.5, stepper: true });
		expect(half.get("input").attributes("inputmode")).toBe("decimal");
		await half.get(".stepper__b--up").trigger("click");
		expect(half.props("modelValue")).toBe(2.5);
	});

	it("with clamp, pulls a typed figure back into min/max when the field is left", async () => {
		const blurs: FocusEvent[] = [];
		const w = withModel(
			EcoNumberField,
			{ modelValue: 10, min: 1, max: 40, clamp: true },
			{ attrs: { onBlur: (e: FocusEvent) => blurs.push(e) } },
		);
		const input = w.get("input");
		const el = input.element as HTMLInputElement;

		await input.setValue("400");
		expect(w.props("modelValue")).toBe(400); // not while typing
		await input.trigger("blur");
		expect(w.props("modelValue")).toBe(40);
		expect(el.value).toBe("40");

		await input.setValue("0");
		await input.trigger("blur");
		expect(w.props("modelValue")).toBe(1);
		expect(el.value).toBe("1");

		await input.setValue("25");
		await input.trigger("blur");
		expect(w.props("modelValue")).toBe(25);

		await input.setValue("");
		await input.trigger("blur");
		expect(w.props("modelValue")).toBeNull();
		expect(el.value).toBe("");

		// The app's own blur listener still runs.
		expect(blurs).toHaveLength(4);
	});

	it("flags a figure outside min/max instead of changing it", async () => {
		const w = withModel(EcoNumberField, { modelValue: 10, min: 0, max: 50, label: "Marks", hint: "0–50" });
		const input = w.get("input");
		const el = input.element as HTMLInputElement;

		// Above a non-negative max is wrong at once: more digits never bring it back.
		await input.trigger("focus");
		await input.setValue("55");
		expect(w.props("modelValue")).toBe(55);
		expect(input.attributes("aria-invalid")).toBe("true");
		expect(w.text()).toContain("Enter a number from 0 to 50.");

		await input.trigger("blur");
		expect(w.props("modelValue")).toBe(55); // never silently becomes 50
		expect(el.value).toBe("55");
		expect(input.attributes("aria-invalid")).toBe("true");
		const described = input.attributes("aria-describedby")!;
		expect(w.get(`#${described.split(" ")[0]}`).text()).toBe("Enter a number from 0 to 50.");

		await input.trigger("focus");
		await input.setValue("42");
		await input.trigger("blur");
		expect(input.attributes("aria-invalid")).toBeUndefined();
		expect(w.text()).toContain("0–50");
	});

	it("judges below min only once the field is left, and takes a custom range error", async () => {
		const w = withModel(EcoNumberField, { modelValue: null, min: 10, rangeError: "At least 10 seats." });
		const input = w.get("input");
		await input.trigger("focus");
		await input.setValue("1"); // on the way to "12"
		expect(input.attributes("aria-invalid")).toBeUndefined();
		await input.trigger("blur");
		expect(input.attributes("aria-invalid")).toBe("true");
		expect(w.text()).toContain("At least 10 seats.");
	});

	it("lets the caller's own error win over the range error", async () => {
		const w = withModel(EcoNumberField, { modelValue: 99, max: 50, error: "Marks are locked." });
		expect(w.text()).toContain("Marks are locked.");
		expect(w.text()).not.toContain("Enter 50 or less.");
	});

	it("leaves a typed figure alone on blur without bounds", async () => {
		const w = withModel(EcoNumberField, { modelValue: 3 });
		const input = w.get("input");
		await input.setValue("-900");
		await input.trigger("blur");
		expect(w.props("modelValue")).toBe(-900);
	});
});

describe("aria-describedby passed to a field", () => {
	it("keeps the caller's ids on the control when the field has no hint or error", () => {
		for (const comp of [EcoTextField, EcoNumberField, EcoTextarea]) {
			const w = track(mount(comp, { props: { label: "Age" }, attrs: { "aria-describedby": "age-note" } }));
			const control = w.get("input, textarea");
			expect(control.attributes("aria-describedby")).toBe("age-note");
			// Not leaked onto the field wrapper.
			expect(w.find(".field").attributes("aria-describedby")).toBeUndefined();
		}
		const sw = track(mount(EcoSwitch, { props: { label: "Email me" }, attrs: { "aria-describedby": "sw-note" } }));
		expect(sw.get("input").attributes("aria-describedby")).toBe("sw-note");
	});

	it("merges the caller's ids after the field's own hint or error", async () => {
		const w = track(
			mount(EcoTextField, {
				props: { label: "Age", hint: "In years." },
				attrs: { "aria-describedby": "age-note" },
			}),
		);
		const hintId = w.get(".field__hint").attributes("id");
		expect(w.get("input").attributes("aria-describedby")).toBe(`${hintId} age-note`);
		await w.setProps({ error: "Enter your age in years." });
		const errId = w.get(".field__err").attributes("id");
		expect(w.get("input").attributes("aria-describedby")).toBe(`${errId} age-note`);

		const n = track(
			mount(EcoNumberField, {
				props: { label: "Age", unit: "years", hint: "18 to 70." },
				attrs: { "aria-describedby": "age-note" },
			}),
		);
		expect(n.get("input").attributes("aria-describedby")).toBe(`${n.get(".field__hint").attributes("id")} age-note`);
	});
});

describe("EcoPhoneField", () => {
	const codes = [
		{ code: "+91", label: "India" },
		{ code: "+44", label: "United Kingdom" },
	];

	it("shows a fixed dial code as text, out of the tab order, describing the number", () => {
		const w = track(
			mount(EcoPhoneField, { props: { modelValue: "98765 43210", code: "+91", label: "Mobile", hint: "For alerts." } }),
		);
		expect(w.find("button").exists()).toBe(false);
		expect(w.find("[aria-haspopup]").exists()).toBe(false);
		expect(w.find('[role="menu"]').exists()).toBe(false);
		const cc = w.get(".phonefield__cc");
		expect(cc.element.tagName).toBe("SPAN");
		expect(cc.text()).toBe("+91");
		expect(cc.attributes("tabindex")).toBeUndefined();
		const ids = w.get("input").attributes("aria-describedby")!.split(" ");
		expect(ids).toContain(cc.attributes("id"));
		expect(ids).toHaveLength(2);
	});

	it("keeps the dial-code menu trigger when there are codes to choose from", async () => {
		const w = withModel(EcoPhoneField, { modelValue: "", code: "+91", codes, label: "Mobile" }, { attachTo: document.body });
		const trigger = w.get("button.phonefield__cc");
		expect(trigger.attributes("aria-haspopup")).toBe("menu");
		expect(trigger.attributes("aria-label")).toBe("Dial code, currently +91");
		expect(w.get("input").attributes("aria-describedby")).toBeUndefined();
		await trigger.trigger("click");
		await w.findAll(".menu__opt")[1].trigger("click");
		expect(w.emitted("update:code")?.at(-1)).toEqual(["+44"]);
	});
});

describe("forms fixes (1.2.1)", () => {
	it("EcoDatePicker opened through v-model:open shows the chosen month and moves between months", async () => {
		const w = track(
			mount(EcoDatePicker, {
				props: {
					modelValue: "2026-03-14",
					open: true,
					"onUpdate:open": (v: boolean) => w.setProps({ open: v }),
				},
				attachTo: document.body,
			}),
		);
		await nextTick();
		await nextTick();
		const title = () => w.get(".cal__head").text();
		expect(title()).toMatch(/March 2026/);
		const next = w.get('[aria-label="Next month"]');
		await next.trigger("click");
		expect(title()).toMatch(/April 2026/);
	});

	it("EcoSearchField: the filter button's tooltip follows filterLabel", () => {
		const w = track(mount(EcoSearchField, { props: { variant: "finder", filterLabel: "Filtrer" } }));
		const btn = w.get(".filb button");
		expect(btn.attributes("data-tip")).toBe("Filtrer");
		expect(btn.attributes("aria-label")).toBe("Filtrer");
	});

	it("EcoTimePicker: grouped options, one tab stop, aria-selected false on the rest", async () => {
		const { EcoTimePicker } = await import("../src/lib/components/forms");
		const w = track(mount(EcoTimePicker, { props: { modelValue: "13:00", start: "11:00", end: "14:00", step: 60, open: true } }));
		await nextTick();
		const listbox = w.get('[role="listbox"]');
		for (const child of listbox.element.children) expect(["group", "option"]).toContain(child.getAttribute("role"));
		const groups = listbox.findAll('[role="group"]');
		expect(groups.map((g) => document.getElementById(g.attributes("aria-labelledby")!)?.textContent ?? g.find(`#${g.attributes("aria-labelledby")}`).text())).toEqual([
			"Morning",
			"Afternoon",
		]);
		const opts = listbox.findAll('[role="option"]');
		expect(opts.map((o) => o.attributes("aria-selected"))).toEqual(["false", "false", "true", "false"]);
		expect(opts.map((o) => o.attributes("tabindex"))).toEqual(["-1", "-1", "0", "-1"]);
	});

	it("EcoSelectButton without a label names its menu", async () => {
		const options = [{ value: "a", label: "Alpha" }];
		const named = track(mount(EcoSelectButton, { props: { options, ariaLabel: "Sort by" } }));
		expect(named.get('[role="menu"]').attributes("aria-label")).toBe("Sort by");
		const bare = track(mount(EcoSelectButton, { props: { options, modelValue: "a" } }));
		const by = bare.get('[role="menu"]').attributes("aria-labelledby")!;
		expect(bare.get("button.selbtn").attributes("id")).toBe(by);
		const slotted = track(mount(EcoSelectButton, { props: { options }, slots: { label: "Sort" } }));
		const id = slotted.get('[role="menu"]').attributes("aria-labelledby")!;
		expect(slotted.get(`#${id}`).text()).toBe("Sort");
	});

	it("EcoSelect with a #label slot renders the field and labels the list by it", async () => {
		const options = [{ value: "a", label: "Alpha" }];
		const w = track(mount(EcoSelect, { props: { options }, slots: { label: "Team" }, attachTo: document.body }));
		expect(w.find(".field").exists()).toBe(true);
		const label = w.get(".field__l, label");
		expect(label.text()).toBe("Team");
		const list = w.get('[role="listbox"]');
		expect(list.attributes("aria-labelledby")).toBe(label.attributes("id"));
	});

	it("EcoTextField type=number reports the text as a string", async () => {
		const w = withModel(EcoTextField, { modelValue: "", type: "number", label: "Seats" });
		await w.get("input").setValue("12.50");
		expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["12.50"]);
		expect(typeof w.props("modelValue")).toBe("string");
	});
});
