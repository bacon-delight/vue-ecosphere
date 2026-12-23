import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { EcoThread } from "../src/lib";
import type { ThreadMessage } from "../src/lib/components/layout/types";

/**
 * Where EcoThread puts its view. jsdom has no layout, so the pane is given one: every message has a
 * height, the scroll position is held between 0 and the end as a browser holds it, and `settle()`
 * does what a frame does (a scroll event if the position moved, then the resize observers).
 */
const PANE = 400;
let heights: Record<string, number> = {};
let pane = PANE;
let top = 0;
let told = 0;
let hidden = false;
let observers: Set<{ cb: () => void; seen: Map<Element, number> }>;

const heightOf = (el: Element): number =>
	hidden ? 0
	: el.classList.contains("th__scroll") ? pane
	: el.classList.contains("chat") ? [...el.querySelectorAll(".bubble")].reduce((sum, b) => sum + heightOf(b), 0)
	: el.classList.contains("bubble") ? (heights[el.querySelector(".bubble__t")?.textContent?.trim() ?? ""] ?? 50)
	: 0;
const list = () => document.querySelector(".th__scroll")!;
const content = () => heightOf(document.querySelector(".chat")!);
const end = () => Math.max(0, content() - pane);
const hold = () => (top = Math.min(Math.max(0, top), end()));

function settle() {
	hold();
	if (top !== told) list().dispatchEvent(new Event("scroll"));
	told = top;
	for (const o of [...observers]) {
		let changed = false;
		for (const [el, was] of o.seen) {
			const now = heightOf(el);
			if (now !== was) changed = true;
			o.seen.set(el, now);
		}
		if (changed) o.cb();
	}
}
/** The person moves the view. */
function scroll(to: number) {
	top = to;
	settle();
}
function size(message: string, height: number) {
	heights[message] = height;
	settle();
}

beforeEach(() => {
	heights = {};
	pane = PANE;
	top = told = 0;
	hidden = false;
	observers = new Set();
	vi.stubGlobal("ResizeObserver", class {
		private o: { cb: () => void; seen: Map<Element, number> };
		constructor(cb: () => void) {
			this.o = { cb, seen: new Map() };
			observers.add(this.o);
		}
		observe(el: Element) {
			this.o.seen.set(el, heightOf(el));
		}
		disconnect() {
			observers.delete(this.o);
		}
	});
	vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(function (this: Element) {
		return heightOf(this);
	});
	vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (this: Element) {
		return this.classList.contains("th__scroll") && !hidden ? Math.max(pane, content()) : heightOf(this);
	});
	vi.spyOn(Element.prototype, "scrollTop", "get").mockImplementation(() => (hidden ? 0 : hold()));
	vi.spyOn(Element.prototype, "scrollTop", "set").mockImplementation((v: number) => {
		if (hidden) return;
		top = v;
		hold();
	});
	vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
		if (!this.classList.contains("bubble")) return { top: 0 } as DOMRect;
		const all = [...document.querySelectorAll(".bubble")];
		const above = all.slice(0, all.indexOf(this)).reduce((sum, b) => sum + heightOf(b), 0);
		return { top: above - hold() } as DOMRect;
	});
});

let w: ReturnType<typeof show>;
const show = (props: { messages?: ThreadMessage[]; pending?: boolean | string } = {}) =>
	mount(EcoThread, { props: { name: "Ask Campus", pending: false, ...props }, slots: { rich: "<i />" }, attachTo: document.body });
async function set(props: { messages?: ThreadMessage[]; pending?: boolean | string }) {
	await w.setProps(props);
	await nextTick();
	settle();
}
afterEach(() => {
	w.unmount();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

const msg = (text: string, rich = false): ThreadMessage => ({ id: text, text, rich });
const history = [msg("q1"), msg("chart", true), msg("q2"), msg("plain")];

describe("a conversation opened at a plain newest message", () => {
	it.each([
		["grows", 465],
		["shrinks", 240],
	])("stays at the end when an earlier answer's chart %s once measured", async (_how, measured) => {
		w = show();
		heights = { chart: 300, plain: 250 };
		await set({ messages: history });
		expect(top).toBe(end());
		size("chart", measured);
		expect(end()).toBe(measured + 350 - PANE);
		expect(top).toBe(end());
		size("chart", 700); // and again after that
		expect(top).toBe(end());
	});

	it("stays at the end when the pane itself gets shorter or taller", async () => {
		w = show();
		heights = { chart: 700 };
		await set({ messages: history });
		for (const height of [340, 460, 400]) {
			pane = height;
			settle();
			expect(top).toBe(end());
		}
		size("chart", 800);
		expect(top).toBe(end());
	});

	it("never pulls back a person who scrolled up, also when the pending text changes or clears", async () => {
		w = show();
		heights = { chart: 700 };
		await set({ messages: history, pending: true });
		expect(top).toBe(end());
		scroll(120);
		size("chart", 900);
		size("chart", 600);
		await set({ pending: "Reading marks" });
		await set({ pending: false });
		expect(top).toBe(120);
	});

	it("does not pull back a person who scrolls up slowly, a pixel at a time", async () => {
		w = show();
		heights = { chart: 700 };
		await set({ messages: history });
		const from = top;
		for (let i = 1; i <= 25; i++) scroll(from - i);
		size("chart", 800);
		expect(top).toBe(from - 25);
	});

	it("leaves the browser's own scroll anchoring on, except while it follows", async () => {
		w = show();
		heights = { chart: 700 };
		await set({ messages: history });
		const style = (list() as HTMLElement).style;
		expect(style.overflowAnchor).toBe("none");
		scroll(120);
		expect(style.overflowAnchor).toBeFalsy();
	});

	it("is where it was after the pane was hidden and shown", async () => {
		w = show();
		heights = { chart: 700 };
		await set({ messages: history });
		hidden = true;
		settle();
		hidden = false;
		top = told = 0; // the browser forgot the position
		settle();
		expect(top).toBe(end());
	});
});

describe("a rich newest message", () => {
	const answer = [msg("q1"), msg("chart", true), msg("q2"), msg("answer", true)];
	const start = () => heightOf(document.querySelectorAll(".bubble")[1]!) + 100;

	it("opens at its first line when it is taller than the pane, and stays there while anything changes size", async () => {
		w = show();
		heights = { chart: 300, answer: 900 };
		await set({ messages: answer });
		expect(top).toBe(400);
		size("chart", 465); // an earlier chart grows
		expect(top).toBe(565);
		size("chart", 240); // or shrinks
		expect(top).toBe(340);
		size("answer", 1200);
		expect(top).toBe(start());
	});

	it("is followed to its last line while it fits, then held at its first line", async () => {
		w = show();
		await set({ messages: [msg("q1", false), msg("q2", false)] });
		heights = { q1: 500, answer: 100 };
		await set({ messages: [msg("q1"), msg("q2"), msg("answer", true)] });
		expect(top).toBe(end());
		size("answer", 350);
		expect(top).toBe(end());
		size("answer", 800);
		expect(top).toBe(550);
		size("answer", 900);
		expect(top).toBe(550);
	});

	it("keeps following when it shrinks, and the browser had to move the view", async () => {
		w = show();
		heights = { chart: 300, answer: 390 };
		await set({ messages: answer });
		size("answer", 200);
		expect(top).toBe(end());
		size("answer", 330);
		expect(top).toBe(end());
	});

	it("does not take a person at its end back to its start when something shrinks", async () => {
		w = show();
		heights = { chart: 300, answer: 900 };
		await set({ messages: answer });
		scroll(end());
		size("chart", 240);
		expect(top).toBe(end());
	});

	it("does not take a person who scrolls down slowly back to its first line", async () => {
		w = show();
		heights = { chart: 300, answer: 900 };
		await set({ messages: answer });
		for (let i = 1; i <= 25; i++) scroll(400 + i);
		size("answer", 1000);
		expect(top).toBe(425);
	});

	it("a send that failed leaves the person at the end, where their words are", async () => {
		w = show();
		heights = { chart: 300, answer: 900 };
		await set({ messages: answer });
		scroll(end());
		await set({ pending: true });
		expect(top).toBe(end());
		await set({ pending: false });
		expect(top).toBe(end());
		size("answer", 950);
		expect(top).toBe(end());
	});

	it("so does one whose question was shown and taken back", async () => {
		w = show();
		heights = { chart: 300, answer: 900 };
		await set({ messages: answer });
		scroll(end());
		await set({ messages: [...answer, msg("q3")], pending: true });
		await set({ messages: answer, pending: false });
		expect(top).toBe(end());
	});

	it("and it leaves a person who scrolled up meanwhile where they are", async () => {
		w = show();
		heights = { chart: 300, answer: 900 };
		await set({ messages: answer });
		await set({ messages: [...answer, msg("q3")], pending: true });
		scroll(200);
		await set({ messages: answer, pending: false });
		expect(top).toBe(200);
	});

	it("opens another, shorter conversation at its own newest message, also without ids", async () => {
		const plain = (text: string, rich = false): ThreadMessage => ({ text, rich });
		w = show();
		heights = { chart: 300, answer: 900, other: 700 };
		await set({ messages: [plain("q1"), plain("chart", true), plain("q2"), plain("answer", true)] });
		scroll(90);
		await set({ messages: [plain("q9"), plain("other", true)] });
		expect(top).toBe(50);
	});

	it("and one in a thread that was mounted with its messages", async () => {
		heights = { chart: 300, answer: 900 };
		w = show({ messages: answer });
		expect(top).toBe(0);
		scroll(end());
		await set({ pending: true });
		await set({ pending: false });
		expect(top).toBe(end());
	});

	it("shows a pending reply after it, then the reply from its first line", async () => {
		w = show();
		heights = { chart: 300, answer: 900, next: 700 };
		await set({ messages: answer });
		await set({ pending: true });
		expect(top).toBe(end());
		size("answer", 980);
		expect(top).toBe(end());
		// The reply comes before `pending` clears.
		await set({ messages: [...answer, msg("next", true)] });
		expect(top).toBe(end());
		await set({ pending: false });
		expect(top).toBe(end() - 300);
	});

	it("is followed when a message placed as plain text turns rich", async () => {
		w = show();
		heights = { q1: 500 };
		await set({ messages: [msg("q1"), msg("answer")] });
		await set({ messages: [msg("q1"), msg("answer", true)] });
		size("answer", 300);
		expect(top).toBe(end());
	});

	it("is shown from its start again when the conversation is closed and opened", async () => {
		w = show();
		heights = { chart: 300, answer: 900 };
		await set({ messages: answer });
		await set({ messages: [] });
		await set({ messages: answer });
		expect(top).toBe(400);
	});
});

describe("a thread with no rich message", () => {
	it("goes to the end on a new message or a change of the pending text, and does nothing in between", async () => {
		w = show();
		heights = { long: 900 };
		await set({ messages: [msg("q1"), msg("long")] });
		expect(top).toBe(end());
		const was = top;
		size("long", 1000);
		expect(top).toBe(was);
		scroll(100);
		await set({ pending: true });
		expect(top).toBe(end());
		scroll(100);
		await set({ pending: false });
		expect(top).toBe(end());
		expect((list() as HTMLElement).style.overflowAnchor).toBeFalsy();
	});
});
