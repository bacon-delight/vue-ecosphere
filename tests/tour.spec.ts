import { afterEach, describe, expect, it, vi } from "vitest";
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
const frames = async (n = 3) => {
	for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r));
	await nextTick();
};
const q = (sel: string) => document.querySelector<HTMLElement>(sel);

function place(el: HTMLElement, r: { top: number; left: number; width: number; height: number }) {
	const rect = { ...r, right: r.left + r.width, bottom: r.top + r.height, x: r.left, y: r.top, toJSON: () => r };
	el.getBoundingClientRect = () => rect as DOMRect;
	el.getClientRects = () => [rect] as unknown as DOMRectList;
	el.scrollIntoView = () => {};
}
/* Appended, never `body.innerHTML =`: a mounted tour keeps its Teleport anchors in the body. */
function page() {
	const nav = document.body.appendChild(document.createElement("div"));
	nav.id = "nav";
	nav.textContent = "nav";
	place(nav, { top: 100, left: 200, width: 200, height: 40 });
}
const TARGETED: EcoTourStep[] = [
	{ title: "Navigation", text: "Listed here.", target: "#nav" },
	{ title: "Missing", text: "Not on this page.", target: "#nope" },
	{ title: "Centre", text: "No target." },
];

describe("EcoTour", () => {
	afterEach(() => {
		document.body.innerHTML = "";
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});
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

	it("spotlights a target that is on the page", async () => {
		page(); openTour({ steps: TARGETED }); await flush();
		const hole = q(".tour__hole")!;
		expect(hole.style.top).toBe("94px");
		expect(hole.style.left).toBe("194px");
		expect(hole.style.width).toBe("212px");
		expect(hole.style.height).toBe("52px");
		expect(hole.getAttribute("aria-hidden")).toBe("true");
		expect(q(".tour__scrim")!.classList.contains("tour__scrim--full")).toBe(false);
		expect(q(".tour")!.classList.contains("tour--center")).toBe(false);
	});

	it("shows a step centred when it has no target or the target is not found", async () => {
		page(); openTour({ steps: TARGETED, step: 2 }); await flush();
		expect(q(".tour__hole")).toBeNull();
		expect(q(".tour__scrim")!.classList.contains("tour__scrim--full")).toBe(true);
		expect(q(".tour")!.classList.contains("tour--center")).toBe(true);

		openTour({ steps: TARGETED, step: 1, targetTimeout: 0 }); await flush();
		expect(q(".tour__hole")).toBeNull();
	});

	it("moves to a target that appears within the timeout", async () => {
		vi.useFakeTimers();
		document.body.innerHTML = "";
		openTour({ steps: TARGETED, targetTimeout: 1000 }); await vi.advanceTimersByTimeAsync(50);
		expect(q(".tour__hole")).toBeNull();
		page(); await vi.advanceTimersByTimeAsync(200);
		expect(q(".tour__hole")).not.toBeNull();
		vi.useRealTimers();
	});

	it("falls back to the centre when the target is removed", async () => {
		page(); openTour({ steps: TARGETED }); await flush();
		document.getElementById("nav")!.remove();
		window.dispatchEvent(new Event("resize")); await flush();
		expect(q(".tour__hole")).toBeNull();
		expect(q(".tour")!.classList.contains("tour--center")).toBe(true);
	});

	it("awaits beforeStep before looking for the target", async () => {
		document.body.innerHTML = "";
		const beforeStep = vi.fn(async () => { page(); });
		openTour({ steps: TARGETED, beforeStep }); await flush();
		expect(beforeStep).toHaveBeenCalledWith(0, TARGETED[0]);
		expect(q(".tour__hole")).not.toBeNull();
	});

	it("shows the step even if beforeStep rejects", async () => {
		page(); openTour({ steps: TARGETED, beforeStep: () => Promise.reject(new Error("no route")) }); await flush();
		expect(q(".tour__t")!.textContent).toBe("Navigation");
	});

	it("ignores a beforeStep that resolves after the tour closed", async () => {
		let release!: () => void;
		const w = openTour({ steps: TARGETED, beforeStep: () => new Promise<void>((r) => { release = r; }) });
		await flush();
		await w.setProps({ open: false }); await flush();
		release(); await flush();
		expect(q(".tour__hole")).toBeNull();
	});

	it("accepts an element or a function as the target", async () => {
		page(); const el = document.getElementById("nav")!;
		openTour({ steps: [{ title: "A", text: "a", target: el }] }); await flush();
		expect(q(".tour__hole")).not.toBeNull();
		document.body.querySelectorAll(".tour, .tour__hole, .tour__scrim").forEach((n) => n.remove());
		openTour({ steps: [{ title: "B", text: "b", target: () => el }] }); await flush();
		expect(q(".tour__hole")).not.toBeNull();
	});

	const press = (key: string) => document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
	/* A `beforeStep` that stays pending for the named step until released. */
	function held(at: number) {
		let release = () => {};
		const beforeStep = vi.fn((i: number) => (i === at ? new Promise<void>((r) => (release = r)) : undefined));
		return { beforeStep, release: () => release() };
	}

	it("keeps the card while a later step is pending: one update per Next, Back idle, Skip working", async () => {
		page();
		const { beforeStep } = held(2);
		const update = vi.fn((v: number) => w.setProps({ step: v }));
		const w = openTour({ steps: TARGETED, step: 1, beforeStep, "onUpdate:step": update }); await flush();
		q(".tour__next")!.click(); await flush();
		q(".tour__next")!.click(); q(".tour__back")!.click(); await flush();
		expect(update.mock.calls).toEqual([[2]]);
		expect(q(".tour__t")!.textContent).toBe("Missing");
		expect(q(".tour__n")!.textContent).toBe("Step 2 of 3");
		q(".tour__skip")!.click(); await flush();
		expect(w.emitted("skip")).toEqual([[1]]);
		expect(w.props("open")).toBe(false);
	});

	it("still answers Escape while a later step is pending", async () => {
		page();
		const { beforeStep } = held(1);
		const w = openTour({ steps: TARGETED, beforeStep }); await flush();
		q(".tour__next")!.click(); await flush();
		press("Escape"); await flush();
		expect(w.emitted("skip")).toEqual([[0]]);
	});

	it("shows the new card once a later step's beforeStep settles", async () => {
		page();
		const { beforeStep, release } = held(2);
		openTour({ steps: TARGETED, beforeStep }); await flush();
		q(".tour__next")!.click(); await flush();
		q(".tour__next")!.click(); await flush();
		expect(q(".tour__t")!.textContent).toBe("Missing");
		release(); await flush();
		expect(q(".tour__t")!.textContent).toBe("Centre");
		expect(q(".tour__hole")).toBeNull();
	});

	it("puts nothing on screen and locks nothing until the first beforeStep settles", async () => {
		page();
		const { beforeStep, release } = held(0);
		const w = openTour({ steps: TARGETED, beforeStep }); await flush();
		expect(q(".tour")).toBeNull();
		expect(q(".tour__scrim")).toBeNull();
		expect(document.body.style.overflow).toBe("");
		press("Escape"); await flush();
		expect(w.emitted()).toEqual({});
		release(); await flush();
		expect(q(".tour__t")!.textContent).toBe("Navigation");
		expect(document.body.style.overflow).toBe("hidden");
		expect(document.activeElement).toBe(q(".tour__next"));
	});

	it("does not pull focus out of what beforeStep opened", async () => {
		page();
		const field = document.body.appendChild(document.createElement("input"));
		openTour({ steps: TARGETED, beforeStep: (i: number) => { if (i === 1) field.focus(); } }); await flush();
		q(".tour__next")!.click(); await flush();
		expect(q(".tour__t")!.textContent).toBe("Missing");
		expect(document.activeElement).toBe(field);
	});

	it("keeps the card and hole in place while fading out, and stops looking", async () => {
		vi.useFakeTimers();
		page();
		const nav = document.getElementById("nav")!;
		const found = vi.fn((): HTMLElement | null => nav);
		const missing = vi.fn((): HTMLElement | null => null);
		const steps: EcoTourStep[] = [{ title: "A", text: "a", target: found }, { title: "B", text: "b", target: missing }];
		const w = openTour({ steps }); await vi.advanceTimersByTimeAsync(50);
		const style = q(".tour__hole")!.getAttribute("style");
		const at = q(".tour")!.getAttribute("style");
		expect(at).toContain("top");
		await w.setProps({ open: false });
		window.dispatchEvent(new Event("resize")); await vi.advanceTimersByTimeAsync(50);
		expect(q(".tour__hole")!.getAttribute("style")).toBe(style);
		expect(q(".tour")!.getAttribute("style")).toBe(at);
		expect(q(".tour")!.classList.contains("tour--bottom")).toBe(true);
		expect(found).toHaveBeenCalledTimes(1);

		await w.setProps({ open: true, step: 1 }); await vi.advanceTimersByTimeAsync(250);
		const looked = missing.mock.calls.length;
		expect(looked).toBeGreaterThan(1);
		await w.setProps({ open: false }); await vi.advanceTimersByTimeAsync(3000);
		expect(missing).toHaveBeenCalledTimes(looked);
	});

	it.each([
		["closed", (w: ReturnType<typeof openTour>) => w.setProps({ open: false })],
		["unmounted", (w: ReturnType<typeof openTour>) => w.unmount()],
	])("removes its listeners and stops watching the target when %s", async (_, end) => {
		const add = vi.spyOn(window, "addEventListener");
		const remove = vi.spyOn(window, "removeEventListener");
		page();
		const nav = document.getElementById("nav")!;
		const read = vi.fn(nav.getBoundingClientRect);
		nav.getBoundingClientRect = read;
		const w = openTour({ steps: TARGETED }); await flush();
		const added = add.mock.calls.filter(([type]) => type === "resize" || type === "scroll");
		expect(added.map(([type]) => type).sort()).toEqual(["resize", "scroll"]);
		// Capture, so that a scroll in any panel of the page is heard.
		expect(added.find(([type]) => type === "scroll")![2]).toEqual({ capture: true, passive: true });
		const watched = read.mock.calls.length;
		await frames();
		expect(read.mock.calls.length).toBeGreaterThan(watched);

		await end(w);
		for (const [type, listener] of added)
			expect(remove.mock.calls.some(([t, l]) => t === type && l === listener)).toBe(true);
		const stopped = read.mock.calls.length;
		await frames();
		expect(read).toHaveBeenCalledTimes(stopped);
	});

	it("stops waiting for a target when unmounted", async () => {
		vi.useFakeTimers();
		const missing = vi.fn((): HTMLElement | null => null);
		const w = openTour({ steps: [{ title: "A", text: "a", target: missing }] });
		await vi.advanceTimersByTimeAsync(250);
		const looked = missing.mock.calls.length;
		expect(looked).toBeGreaterThan(1);
		w.unmount();
		await vi.advanceTimersByTimeAsync(3000);
		expect(missing).toHaveBeenCalledTimes(looked);
	});

	it("treats a zero-sized target as not found", async () => {
		page(); place(document.getElementById("nav")!, { top: 100, left: 200, width: 0, height: 0 });
		openTour({ steps: TARGETED }); await flush();
		expect(q(".tour__hole")).toBeNull();
		expect(q(".tour")!.classList.contains("tour--center")).toBe(true);
	});

	it("measures the card after the new step's text is in it", async () => {
		page(); place(document.getElementById("nav")!, { top: 500, left: 200, width: 200, height: 40 });
		const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight");
		Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
			configurable: true,
			get(this: HTMLElement) { return this.textContent!.includes("Short") ? 100 : 200; },
		});
		const steps: EcoTourStep[] = [
			{ title: "Short", text: "a", target: "#nav", placement: "top" },
			{ title: "Long", text: "b", target: "#nav", placement: "top" },
		];
		try {
			openTour({ steps }); await flush();
			expect(q(".tour")!.style.top).toBe("388px");
			q(".tour__next")!.click(); await flush();
			expect(q(".tour")!.style.top).toBe("288px");
		} finally {
			if (own) Object.defineProperty(HTMLElement.prototype, "offsetHeight", own);
			else delete (HTMLElement.prototype as { offsetHeight?: number }).offsetHeight;
		}
	});

	it("follows a target that moves or goes with no event to say so", async () => {
		page();
		const nav = document.getElementById("nav")!;
		openTour({ steps: TARGETED }); await flush();
		place(nav, { top: 400, left: 300, width: 200, height: 40 }); await frames();
		expect(q(".tour__hole")!.style.top).toBe("394px");
		expect(q(".tour__hole")!.style.left).toBe("294px");
		nav.remove(); await frames();
		expect(q(".tour__hole")).toBeNull();
		expect(q(".tour")!.classList.contains("tour--center")).toBe(true);
	});

	it("spotlights a lost target again when it comes back", async () => {
		page(); openTour({ steps: TARGETED }); await flush();
		document.getElementById("nav")!.remove(); await frames();
		expect(q(".tour__hole")).toBeNull();
		page(); await new Promise((r) => setTimeout(r, 150)); await frames();
		expect(q(".tour__hole")!.style.top).toBe("94px");
	});

	it("writes nothing while the target holds still", async () => {
		page(); openTour({ steps: TARGETED }); await flush();
		const changes = vi.fn();
		const seen = new MutationObserver(changes);
		seen.observe(document.body, { subtree: true, attributes: true, childList: true, characterData: true });
		const size = vi.fn(() => 0);
		Object.defineProperty(q(".tour")!, "offsetHeight", { configurable: true, get: size });
		await frames(10);
		seen.disconnect();
		expect(size).not.toHaveBeenCalled();
		expect(changes).not.toHaveBeenCalled();
	});

	it("scrolls an off-screen target into view once", async () => {
		page();
		const nav = document.getElementById("nav")!;
		place(nav, { top: 5000, left: 200, width: 200, height: 40 });
		const scroll = vi.fn(() => {
			place(nav, { top: 300, left: 200, width: 200, height: 40 });
			nav.scrollIntoView = scroll;
		});
		nav.scrollIntoView = scroll;
		openTour({ steps: TARGETED }); await flush(); await frames(10);
		expect(scroll).toHaveBeenCalledTimes(1);
		expect(scroll).toHaveBeenCalledWith({ block: "center", inline: "nearest" });
		expect(q(".tour__hole")!.style.top).toBe("294px");
	});

	it("scrolls again, once, to a target that comes to rest outside the viewport", async () => {
		page();
		const nav = document.getElementById("nav")!;
		openTour({ steps: TARGETED }); await flush();
		const scroll = vi.fn();
		const moveTo = (top: number) => {
			place(nav, { top, left: 200, width: 200, height: 40 });
			nav.scrollIntoView = scroll;
		};
		// Still on its way: no scrolling yet.
		for (let top = 2000; top < 2600; top += 100) { moveTo(top); await frames(1); }
		expect(scroll).not.toHaveBeenCalled();
		await frames(15);
		expect(scroll).toHaveBeenCalledTimes(1);
	});

	it("lets the latest of two slow steps win", async () => {
		const release: Record<number, () => void> = {};
		const beforeStep = (i: number) => (i ? new Promise<void>((r) => (release[i] = r)) : undefined);
		const w = openTour({ beforeStep }); await flush();
		await w.setProps({ step: 1 }); await w.setProps({ step: 2 }); await flush();
		release[1](); await flush();
		expect(q(".tour__t")!.textContent).toBe("Welcome to Campus");
		release[2](); await flush();
		expect(q(".tour__t")!.textContent).toBe("Help");
	});

	it("ignores the beforeStep of an earlier opening", async () => {
		const release: (() => void)[] = [];
		const w = openTour({ beforeStep: () => new Promise<void>((r) => release.push(r)) }); await flush();
		await w.setProps({ open: false }); await w.setProps({ open: true }); await flush();
		release[0](); await flush();
		expect(q(".tour")).toBeNull();
		release[1](); await flush();
		expect(q(".tour")).not.toBeNull();
	});

	it("shows no card when reopened during the fade until beforeStep settles", async () => {
		let n = 0;
		let release = () => {};
		const beforeStep = () => (n++ ? new Promise<void>((r) => (release = r)) : undefined);
		const w = openTour({ beforeStep }); await flush();
		await w.setProps({ open: false }); await flush();
		expect(q(".tour")).not.toBeNull();
		await w.setProps({ open: true }); await flush();
		expect(q(".tour")).toBeNull();
		release(); await flush();
		expect(q(".tour")).not.toBeNull();
	});

	it("does not start a new opening at the old one's place", async () => {
		page();
		const w = openTour({ steps: TARGETED }); await flush();
		expect(q(".tour")!.style.top).not.toBe("");
		await w.setProps({ open: false }); await flush();
		const before: string[] = [];
		// Read as the card is measured, before it is given its new place.
		Object.defineProperty(q(".tour")!, "offsetHeight", {
			configurable: true,
			get() { before.push((this as HTMLElement).style.top); return 0; },
		});
		await w.setProps({ open: true, step: 2 }); await flush();
		expect(before[0]).toBe("");
	});
});
