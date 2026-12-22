import { afterEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { enableAutoUnmount, mount } from "@vue/test-utils";
import { EcoTour, type EcoTourStep } from "../src/lib";

const flush = async () => {
	await nextTick();
	await new Promise((r) => setTimeout(r, 20));
	await nextTick();
};

const STEPS: EcoTourStep[] = [
	{ title: "Welcome to Campus", text: "A quick look round.", intro: true, nextLabel: "Start tour", skipLabel: "Not now" },
	{ title: "Navigation", text: "Everything you can use is listed here." },
	{ title: "Help", text: "Find every tour again here." },
];

function openTour(props: Record<string, unknown> = {}) {
	const w = mount(EcoTour, {
		props: {
			open: true, steps: STEPS, step: 0,
			"onUpdate:open": (v: boolean) => w.setProps({ open: v }),
			"onUpdate:step": (v: number) => w.setProps({ step: v }),
			...props,
		},
		attachTo: document.body,
	});
	return w;
}
const q = (sel: string) => document.querySelector<HTMLElement>(sel);

describe("EcoTour", () => {
	afterEach(() => { document.body.innerHTML = ""; });
	// Runs before the line above (after hooks run last-first): a tour left mounted keeps the page locked.
	enableAutoUnmount(afterEach);

	it("shows the opening card with its own labels and no progress", async () => {
		openTour(); await flush();
		expect(q(".tour")!.getAttribute("role")).toBe("dialog");
		expect(q(".tour")!.getAttribute("aria-modal")).toBe("true");
		expect(q(".tour__t")!.textContent).toBe("Welcome to Campus");
		expect(q(".tour__b")!.textContent).toBe("A quick look round.");
		expect(q(".tour__next")!.textContent!.trim()).toBe("Start tour");
		expect(q(".tour__skip")!.textContent!.trim()).toBe("Not now");
		expect(q(".tour__n")).toBeNull();
		expect(q(".tour__back")).toBeNull();
	});

	it("counts only the real steps", async () => {
		openTour({ step: 1 }); await flush();
		expect(q(".tour__n")!.textContent).toBe("Step 1 of 2");
		expect(q(".tour__next")!.textContent!.trim()).toBe("Next");
		expect(q(".tour__back")).not.toBeNull();
	});

	it("moves with Next and Back", async () => {
		const w = openTour(); await flush();
		q(".tour__next")!.click(); await flush();
		expect(w.props("step")).toBe(1);
		q(".tour__back")!.focus(); q(".tour__back")!.click(); await flush();
		expect(w.props("step")).toBe(0);
		expect(document.activeElement).toBe(q(".tour__next")); // Back is gone on the first step
	});

	it("finishes from the last step, once", async () => {
		const w = openTour({ step: 2 }); await flush();
		expect(q(".tour__next")!.textContent!.trim()).toBe("Done");
		q(".tour__next")!.click(); q(".tour__next")!.click(); await flush();
		expect(w.emitted("finish")).toHaveLength(1);
		expect(w.emitted("skip")).toBeUndefined();
		expect(w.props("open")).toBe(false);
	});

	it("skips with the button and with Escape, naming the step", async () => {
		const w = openTour({ step: 1 }); await flush();
		q(".tour__skip")!.click(); await flush();
		expect(w.emitted("skip")).toEqual([[1]]);
		expect(w.props("open")).toBe(false);

		const w2 = openTour({ step: 2 }); await flush();
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await flush();
		expect(w2.emitted("skip")).toEqual([[2]]);
	});

	it("emits nothing when the host closes it", async () => {
		const w = openTour({ step: 1 }); await flush();
		await w.setProps({ open: false }); await flush();
		expect(w.emitted("skip")).toBeUndefined();
		expect(w.emitted("finish")).toBeUndefined();
	});

	it("puts focus on the Next button and names the dialog by its title", async () => {
		openTour({ step: 1 }); await flush();
		expect(document.activeElement).toBe(q(".tour__next"));
		expect(q(".tour")!.getAttribute("aria-labelledby")).toBe(q(".tour__t")!.id);
		expect(q(".tour")!.getAttribute("aria-describedby")).toBe(`${q(".tour__b")!.id} ${q(".tour__n")!.id}`);
		const said = q(".tour__said")!;
		expect(said.getAttribute("aria-live")).toBe("polite");
		expect(said.getAttribute("aria-atomic")).toBe("true");
		expect([...said.children].map((el) => el.textContent)).toEqual([
			"Navigation",
			"Everything you can use is listed here.",
			"Step 1 of 2",
		]);
		expect(q(".tour__b")!.hasAttribute("aria-live")).toBe(false);
	});

	it("describes the dialog by its text alone when there is no progress", async () => {
		openTour(); await flush();
		expect(q(".tour")!.getAttribute("aria-describedby")).toBe(q(".tour__b")!.id);
		expect(q(".tour__said")!.contains(q(".tour__b"))).toBe(true);
	});

	it("renders nothing for an empty or out-of-range tour", async () => {
		const w = openTour({ steps: [] }); await flush();
		expect(q(".tour")).toBeNull();
		const w2 = openTour({ step: 9 }); await flush();
		expect(q(".tour")).toBeNull();
		expect(w.emitted()).toEqual({});
		expect(w2.emitted()).toEqual({});
		expect(document.body.style.overflow).toBe("");
	});

	it("has no sound switch when no step has a clip", async () => {
		openTour({ step: 1 }); await flush();
		expect(q(".tour__snd")).toBeNull();
	});

	it("keeps its last step while it fades out, whatever the host changes meanwhile", async () => {
		const w = openTour({ step: 1 }); await flush();
		await w.setProps({ open: false });
		await w.setProps({ step: 2 });
		expect(q(".tour__t")!.textContent).toBe("Navigation");
		await w.setProps({ steps: [] }); await flush();
		expect(q(".tour__t")!.textContent).toBe("Navigation");
		expect(q(".tour__n")!.textContent).toBe("Step 1 of 2");
		q(".tour__next")!.click(); q(".tour__skip")!.click(); await flush();
		expect(w.emitted("finish")).toBeUndefined();
		expect(w.emitted("skip")).toBeUndefined();
	});
});
