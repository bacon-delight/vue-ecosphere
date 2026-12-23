/* The press that opens a dialog, drawer or menu does not also answer it. A browser sends `keypress`,
 * and the repeats of a held key, to whatever has the focus by then. jsdom has no default action for
 * keys, so `Press` does what Chromium does: Enter clicks a button on `keypress`, Space on `keyup`. */
import { afterEach, describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, ref, type Component } from "vue";
import {
	EcoAppShell,
	EcoComposeModal,
	EcoConfirmHost,
	EcoDatePicker,
	EcoDialog,
	EcoDrawer,
	EcoFilterChips,
	EcoMenu,
	EcoSelect,
	EcoSelectButton,
	EcoTimePicker,
	useConfirm,
} from "../src/lib";

const mounted: VueWrapper[] = [];
afterEach(() => {
	while (mounted.length) mounted.pop()!.unmount();
	document.body.innerHTML = "";
});
const show = (render: () => unknown) => {
	const w = mount(
		defineComponent(() => render as never),
		{ attachTo: document.body },
	);
	mounted.push(w);
	return w;
};

const settled = () => new Promise((done) => setTimeout(done, 40));

/** One press of a key, from down to up, with its repeats. Vue's ticks run between the events. */
class Press {
	private armed: Element | null = null;
	constructor(private key: "Enter" | " ") {}
	private send(type: string, repeat = false) {
		const e = new KeyboardEvent(type, { key: this.key, repeat, bubbles: true, cancelable: true, composed: true });
		document.activeElement!.dispatchEvent(e);
		return !e.defaultPrevented;
	}
	async down(repeat = false) {
		const goesOn = this.send("keydown", repeat);
		await Promise.resolve();
		await settledTicks();
		if (!goesOn) return;
		if (this.key === " " && document.activeElement instanceof HTMLButtonElement) this.armed ??= document.activeElement;
		const target = document.activeElement;
		if (this.send("keypress", repeat) && this.key === "Enter") {
			if (target instanceof HTMLButtonElement) target.click();
			else if (target instanceof HTMLInputElement) target.form?.requestSubmit();
		}
		await settled();
	}
	async up() {
		const target = document.activeElement;
		if (this.send("keyup") && this.key === " " && this.armed === target) (target as HTMLButtonElement).click();
		await settled();
	}
	static async once(key: "Enter" | " " = "Enter") {
		const p = new Press(key);
		await p.down();
		await p.up();
	}
	static async held(key: "Enter" | " " = "Enter") {
		const p = new Press(key);
		await p.down();
		for (let i = 0; i < 4; i++) await p.down(true);
		await p.up();
	}
}
/** The microtasks a browser runs between two events. */
async function settledTicks() {
	for (let i = 0; i < 10; i++) await Promise.resolve();
}

describe("a confirm dialog opened by a key", () => {
	const ask = () => {
		const answers: boolean[] = [];
		const open = () => void useConfirm()({ title: "Leave?", confirmLabel: "Leave", cancelLabel: "Stay" }).then((v) => answers.push(v));
		return { answers, open };
	};
	const type = (text: string) => {
		const input = document.querySelector("input")!;
		input.focus();
		input.value = text;
		input.dispatchEvent(new Event("input", { bubbles: true }));
	};

	for (const how of ["once", "held"] as const) {
		it.each([
			["EcoDatePicker", EcoDatePicker as Component, "2026-12-22", "05/01/2026"],
			["EcoTimePicker", EcoTimePicker as Component, "09:30", "2pm"],
		])(`${how}: Enter in %s asks, and the next press answers`, async (_n, field, held, text) => {
			const { answers, open } = ask();
			show(() => [h(field, { modelValue: held, "onUpdate:modelValue": open }), h(EcoConfirmHost)]);
			type(text);
			await Press[how]();
			expect(document.activeElement!.textContent).toContain("Stay");
			expect(answers).toEqual([]);
			await Press.once();
			expect(answers).toEqual([false]);
		});

		it.each(["Enter", " "] as const)(`${how}: "%s" on a button asks, and the next press answers`, async (key) => {
			const { answers, open } = ask();
			show(() => [h("button", { onClick: open }, "Go"), h(EcoConfirmHost)]);
			document.querySelector("button")!.focus();
			await Press[how](key);
			expect(document.activeElement!.textContent).toContain("Stay");
			expect(answers).toEqual([]);
			await Press.once(key);
			expect(answers).toEqual([false]);
		});

		it(`${how}: Space that opens it on keydown does not answer it on keyup`, async () => {
			const { answers, open } = ask();
			show(() => [h("div", { tabindex: 0, onKeydown: (e: KeyboardEvent) => e.key === " " && !e.repeat && open() }), h(EcoConfirmHost)]);
			(document.querySelector("[tabindex]") as HTMLElement).focus();
			await Press[how](" ");
			expect(document.activeElement!.textContent).toContain("Stay");
			expect(answers).toEqual([]);
			await Press.once(" ");
			expect(answers).toEqual([false]);
		});
	}

	it("opened from a listener on the window, before the event goes down", async () => {
		const { answers, open } = ask();
		const hotkey = (e: KeyboardEvent) => e.key === "Enter" && !e.repeat && !answers.length && !document.querySelector(".dlg") && open();
		window.addEventListener("keydown", hotkey, true);
		show(() => [h("input"), h(EcoConfirmHost)]);
		type("x");
		await Press.held();
		window.removeEventListener("keydown", hotkey, true);
		expect(document.activeElement!.textContent).toContain("Stay");
		expect(answers).toEqual([]);
	});

	it("another key pressed while the first is still held does count", async () => {
		const { answers, open } = ask();
		show(() => [h("button", { onClick: open }, "Go"), h(EcoConfirmHost)]);
		document.querySelector("button")!.focus();
		const enter = new Press("Enter");
		await enter.down();
		await Press.once(" ");
		expect(answers).toEqual([false]);
	});
});

describe("Enter in a field", () => {
	it("still submits its form, and the dialog that opens is not answered", async () => {
		const seen: string[] = [];
		const open = ref(false);
		show(() => [
			h("form", { onSubmit: (e: Event) => (e.preventDefault(), seen.push("submit"), (open.value = true)) }, [h("input")]),
			h(EcoDialog, { open: open.value, title: "Sure?", confirmLabel: "OK", "onUpdate:open": (v: boolean) => ((open.value = v), seen.push("closed")) }),
		]);
		document.querySelector("input")!.focus();
		await Press.held();
		expect(seen).toEqual(["submit"]);
		expect(open.value).toBe(true);
	});

	it("submits the form around an EcoDatePicker, and a form inside a dialog", async () => {
		const seen: string[] = [];
		const submit = (e: Event) => (e.preventDefault(), seen.push("submit"));
		show(() => h("form", { onSubmit: submit }, h(EcoDatePicker, { modelValue: "2026-12-22" })));
		document.querySelector("input")!.focus();
		await Press.once();
		expect(seen).toEqual(["submit"]);
		mounted.pop()!.unmount();

		show(() => h(EcoDialog, { open: true, title: "Edit" }, () => h("form", { onSubmit: submit }, h("input", { class: "in" }))));
		await settled();
		(document.querySelector(".in") as HTMLElement).focus();
		await Press.once();
		expect(seen).toEqual(["submit", "submit"]);
	});
});

describe("the other panels that take the focus", () => {
	it.each([
		["EcoDrawer", EcoDrawer as Component],
		["EcoComposeModal", EcoComposeModal as Component],
	])("%s: a held key presses nothing in it, nor reaches its handlers", async (_n, panel) => {
		const open = ref(false);
		const heard: string[] = [];
		const listen = (e: Event) => heard.push(e.type);
		const inside = () => h("button", { class: "in", autofocus: true, onClick: listen, onKeydown: listen, onKeyup: listen }, "In");
		show(() => [
			h("button", { id: "go", onClick: () => (open.value = true) }, "Go"),
			h(panel, { open: open.value, title: "Panel", "onUpdate:open": (v: boolean) => (open.value = v) }, { default: inside, to: inside }),
		]);
		(document.querySelector("#go") as HTMLElement).focus();
		await Press.held();
		expect(document.activeElement!.className).toBe("in");
		expect(heard).toEqual([]);
		await Press.once();
		expect(heard).toEqual(["keydown", "click", "keyup"]);
	});

	it("EcoAppShell: a held key on the burger follows no link in the drawer; the next press does", async () => {
		const followed: string[] = [];
		show(() =>
			h(EcoAppShell, null, {
				nav: () => h("button", { id: "nav", onClick: () => followed.push("nav") }, "Home"),
			}),
		);
		(document.querySelector(".topbar__burger") as HTMLElement).focus();
		await Press.held();
		expect(document.activeElement!.id).toBe("nav");
		expect(followed).toEqual([]);
		await Press.once();
		expect(followed).toEqual(["nav"]);
	});

	it("EcoMenu: a held key opens it and chooses nothing; the next press chooses", async () => {
		const chosen: string[] = [];
		show(() =>
			h(
				EcoMenu,
				{ items: [{ label: "Delete" }, { label: "Edit" }], onSelect: (i: { label?: string }) => chosen.push(i.label!) },
				{ trigger: ({ attrs }: { attrs: object }) => h("button", { ...attrs }, "More") },
			),
		);
		(document.querySelector("[aria-haspopup]") as HTMLElement).focus();
		await Press.held();
		expect(chosen).toEqual([]);
		expect(document.activeElement!.textContent).toBe("Delete");
		await Press.once();
		expect(chosen).toEqual(["Delete"]);
	});

	it("EcoMenu shown by an Enter in a field: that press chooses nothing", async () => {
		const chosen: string[] = [];
		const menu = ref<{ show: () => void } | null>(null);
		show(() => [
			h("input", { onKeydown: (e: KeyboardEvent) => e.key === "Enter" && menu.value!.show() }),
			h(EcoMenu, { ref: menu, items: [{ label: "Delete" }], onSelect: (i: { label?: string }) => chosen.push(i.label!) }),
		]);
		document.querySelector("input")!.focus();
		await Press.once();
		expect(document.activeElement!.textContent).toBe("Delete");
		expect(chosen).toEqual([]);
	});

	const options = [
		{ value: "a", label: "Alpha" },
		{ value: "b", label: "Beta" },
	];
	it.each([
		["EcoSelect", EcoSelect as Component, {}],
		["EcoSelect, searchable", EcoSelect as Component, { searchable: true }],
		["EcoSelectButton", EcoSelectButton as Component, {}],
	])("%s: a held Enter opens it and chooses nothing; the next press chooses", async (_n, field, props) => {
		const chosen: unknown[] = [];
		show(() => h(field, { options, ...props, "onUpdate:modelValue": (v: unknown) => chosen.push(v) }));
		(document.querySelector(".selbtn") as HTMLElement).focus();
		await Press.held();
		expect(document.querySelector(".menu.is-open")).not.toBeNull();
		expect(chosen).toEqual([]);
		await Press.once();
		expect(chosen).toEqual(["a"]);
	});

	it("EcoFilterChips: a held Enter opens the chip's menu and stays there", async () => {
		show(() => h(EcoFilterChips, { filters: [{ key: "s", label: "Status", options }] } as never));
		const chip = document.querySelector("button")!;
		chip.focus();
		await Press.held();
		expect(document.querySelector(".menu.is-open")).not.toBeNull();
		expect(document.querySelector(".menu__opt.on")).toBeNull();
	});
});

/** What software that types for a person sends: any of these, and often no key name on the keydown. */
function send(type: string, key: string, el: Element = document.activeElement!) {
	const e = new KeyboardEvent(type, { key, bubbles: true, cancelable: true, composed: true });
	el.dispatchEvent(e);
	return !e.defaultPrevented;
}
describe("text expanders, on-screen keyboards, scanners", () => {
	const dialog = async () => {
		const open = ref(false);
		show(() => [
			h("button", { id: "go", onClick: () => (open.value = true) }, "Go"),
			h(EcoDialog, { open: open.value, title: "Note", "onUpdate:open": (v: boolean) => (open.value = v) }, () => h("textarea", { autofocus: true })),
		]);
		const go = document.querySelector("#go") as HTMLElement;
		go.focus();
		return { open, go };
	};
	const inText = () => expect(document.activeElement!.tagName).toBe("TEXTAREA");

	it.each(["Unidentified", "Process"])('a keydown named "%s", then a keypress: nothing is lost', async (name) => {
		const { go } = await dialog();
		go.click();
		await settled();
		inText();
		for (const key of [" ", "Enter", "a", " "]) {
			expect(send("keydown", name)).toBe(true);
			expect(send("keypress", key), key).toBe(true);
			expect(send("keyup", name)).toBe(true);
		}
	});

	it("a keypress with no keydown at all gets through in a panel opened by mouse", async () => {
		const { go } = await dialog();
		go.click();
		await settled();
		inText();
		expect([send("keypress", " "), send("keypress", "Enter")]).toEqual([true, true]);
	});

	it("and in one opened by a key, once that key is up, but not before", async () => {
		await dialog();
		const enter = new Press("Enter");
		await enter.down();
		inText();
		expect(send("keypress", " ")).toBe(true);
		expect(send("keypress", "Enter")).toBe(false);
		await enter.up();
		expect(send("keypress", "Enter")).toBe(true);
	});

	it.each([
		["an unnamed keydown", () => send("keydown", "Unidentified")],
		["the window losing the focus", () => window.dispatchEvent(new Event("blur"))],
		["the release of Cmd, which hides the other keyups on a Mac", () => send("keyup", "Meta")],
	])("an opening key whose keyup never came is forgotten on %s", async (_n, happens) => {
		await dialog();
		await new Press("Enter").down();
		expect(send("keypress", "Enter")).toBe(false);
		happens();
		expect(send("keypress", "Enter")).toBe(true);
		send("keyup", "Enter");
	});
});

describe("a panel opened a second time", () => {
	// One that stays mounted; `EcoConfirmHost` mounts a new dialog for each question.
	it.each(["Enter", " "] as const)('"%s" does not answer it, though that key was pressed in it before', async (key) => {
		const open = ref(false);
		const answers: string[] = [];
		show(() => [
			h("button", { id: "go", onClick: () => (open.value = true) }, "Go"),
			h(EcoDialog, { open: open.value, title: "Sure?", "onUpdate:open": (v: boolean) => (open.value = v) }, () =>
				h("button", { autofocus: true, onClick: () => (answers.push("in"), (open.value = false)) }, "In"),
			),
		]);
		(document.querySelector("#go") as HTMLElement).focus();
		for (const round of [1, 2, 3]) {
			await Press.held(key);
			expect(document.activeElement!.textContent, `${round}`).toBe("In");
			expect(answers.length).toBe(round - 1);
			await Press.once(key);
			expect(answers.length).toBe(round);
			expect(document.activeElement!.id).toBe("go");
		}
	});
});
