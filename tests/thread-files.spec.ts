import { afterEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { nextTick, reactive } from "vue";
import { EcoThread } from "../src/lib";

const file = { id: "f1", name: "statement.pdf", size: 2048 };

const thread = (props: Record<string, unknown> = {}) => mount(EcoThread, { props: { name: "A", ...props }, attachTo: document.body });

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = "";
});

describe("EcoThread files under a message", () => {
	it("draws a message's files under its text and above its note, and opens them", async () => {
		const w = mount(EcoThread, { props: { name: "A", messages: [{ text: "What is this?", mine: true, note: "n", files: [file] }] } });
		const list = w.get('ul.bubble__files[aria-label="Attached files"]');
		expect(list.element.previousElementSibling?.className).toBe("bubble__t");
		expect(list.element.nextElementSibling?.className).toBe("bubble__note");
		expect(list.find(".filechip__x").exists()).toBe(false);
		await list.get("button.filechip__main").trigger("click");
		expect(w.emitted("open-file")).toEqual([[file]]);
	});

	it("draws nothing for a message without files", () => {
		for (const files of [undefined, []])
			expect(mount(EcoThread, { props: { name: "A", messages: [{ text: "Hi", files }] } }).find(".bubble__files").exists()).toBe(false);
	});

	it("draws no empty text bubble for a message that has only files", () => {
		for (const mine of [true, false])
			for (const text of ["", "  \n "]) {
				const w = mount(EcoThread, { props: { name: "A", messages: [{ text, mine, files: [file] }] } });
				expect(w.find(".bubble__t").exists()).toBe(false);
				expect(w.findAll(".bubble__files .filechip")).toHaveLength(1);
			}
	});

	it("puts a rich message's files under its rich content, with no empty text bubble", () => {
		const w = mount(EcoThread, {
			props: { name: "A", messages: [{ text: "", rich: true, files: [file] }] },
			slots: { rich: "<table></table>" },
		});
		expect(w.find(".bubble__t").exists()).toBe(false);
		expect(w.get(".bubble__rich").element.nextElementSibling?.className).toBe("bubble__files");
	});

	it("tells apart two messages without an id that differ only in their files", async () => {
		const height = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(600);
		const message = (id: string) => ({ text: "", rich: true, files: [{ ...file, id }] });
		const w = mount(EcoThread, { props: { name: "A" }, attachTo: document.body });
		await w.setProps({ messages: [message("f1")] });
		await nextTick();
		const list = w.get(".th__scroll").element;
		expect(list.scrollTop).toBe(600);
		height.mockReturnValue(900);
		await w.setProps({ messages: [message("f2")] });
		await nextTick();
		expect(list.scrollTop).toBe(900);
	});

	it("keeps the empty text bubble of a message with neither text nor files", () => {
		for (const files of [undefined, []])
			expect(mount(EcoThread, { props: { name: "A", messages: [{ text: "", files }] } }).find("p.bubble__t").exists()).toBe(true);
	});
});

describe("EcoThread files waiting in the message box", () => {
	const tray = [{ id: "a", name: "statement.pdf", size: 2048 }, { id: "b", name: "photo.jpg", state: "ready" as const }];
	/** A pane 400px high over `scrollHeight` of messages. */
	const sized = (scrollHeight: number) => {
		vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(scrollHeight);
		vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(400);
	};

	it("lists attachments inside the message box, removable, not openable", async () => {
		const w = thread({ attachments: tray });
		const list = w.get('.chatbox.chatbox--files > ul.chatbox__files[aria-label="Files to send"]');
		expect(list.findAll(".filechip")).toHaveLength(2);
		expect(list.find("button.filechip__main").exists()).toBe(false);
		await list.findAll(".filechip__x")[1].trigger("click");
		expect(w.emitted("remove")).toEqual([["b"]]);
	});

	it("has no tray for an empty list, or without attachments", () => {
		for (const props of [{}, { attachments: [] }]) {
			const w = thread(props);
			expect(w.find(".chatbox__files").exists()).toBe(false);
			expect(w.get(".chatbox").classes()).toEqual(["chatbox"]);
		}
	});

	it.each(["uploading", "failed"])("holds Send and Enter while a file is %s, keeping the draft", async (state) => {
		const w = thread({ draft: "What is this?", attachments: [tray[0], { id: "c", name: "c.png", state }] });
		expect(w.get(".chatbox__send").attributes("disabled")).toBeDefined();
		await w.get("textarea").trigger("keydown", { key: "Enter" });
		expect(w.emitted("send")).toBeUndefined();
		expect(w.get("textarea").element.value).toBe("What is this?");
		await w.setProps({ attachments: tray });
		await w.get(".chatbox__send").trigger("click");
		expect(w.emitted("send")).toEqual([["What is this?"]]);
	});

	it("needs words: files alone cannot be sent", () => {
		expect(thread({ attachments: tray }).get(".chatbox__send").attributes("disabled")).toBeDefined();
	});

	it("cannot be changed while disabled", () => {
		expect(thread({ attachments: tray, disabled: true }).find(".filechip__x").exists()).toBe(false);
	});

	it("moves focus to the message box when the focused file is removed", async () => {
		const w = thread({ attachments: tray });
		const x = w.get<HTMLButtonElement>(".filechip__x");
		x.element.focus();
		await x.trigger("click");
		await w.setProps({ attachments: [tray[1]] });
		await nextTick();
		expect(document.activeElement).toBe(w.get("textarea").element);
	});

	it("leaves focus on the remove button of a file the app keeps, and on a control the person moved to", async () => {
		const w = thread({ attachments: tray });
		const x = w.get<HTMLButtonElement>(".filechip__x");
		x.element.focus();
		await x.trigger("click");
		await w.setProps({ attachments: [...tray] });
		await nextTick();
		expect(document.activeElement).toBe(x.element);
		// The app takes it off later, after the person has gone elsewhere.
		const close = w.get<HTMLButtonElement>('[aria-label="Close conversation"]').element;
		close.focus();
		await w.setProps({ attachments: [tray[1]] });
		await nextTick();
		expect(document.activeElement).toBe(close);
	});

	it("does not take focus when the app removes a file nobody pressed", async () => {
		const w = thread({ attachments: tray });
		await w.setProps({ attachments: [] });
		await nextTick();
		expect(document.activeElement).toBe(document.body);
	});

	it("stays at the end when the tray appears and takes room from the list", async () => {
		sized(600);
		const w = thread({ attachments: [], messages: [{ text: "Hi" }] });
		const list = w.get(".th__scroll").element;
		list.scrollTop = 200; // the end
		await w.setProps({ attachments: tray });
		await nextTick();
		expect(list.scrollTop).toBe(600);
	});

	it("leaves a reader who scrolled up where they are when the tray appears", async () => {
		sized(600);
		const w = thread({ attachments: [], messages: [{ text: "Hi" }] });
		const list = w.get(".th__scroll").element;
		list.scrollTop = 50;
		await w.setProps({ attachments: tray });
		await nextTick();
		expect(list.scrollTop).toBe(50);
	});

	// Scrolling here would look like the person scrolling to the observer that follows rich content.
	it("leaves the view to the observer while it follows rich content", async () => {
		sized(600);
		vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
		const w = thread({ attachments: [] });
		await w.setProps({ messages: [{ text: "Hi", rich: true }] });
		await nextTick();
		const list = w.get(".th__scroll").element;
		list.scrollTop = 200;
		await w.setProps({ attachments: tray });
		await nextTick();
		expect(list.scrollTop).toBe(200);
	});

	it.each([
		["state", { state: "failed" as const }],
		["error", { state: "failed" as const, error: "Too large." }],
	])("stays at the end when a waiting file's %s changes the tray's height", async (_, change) => {
		sized(600);
		const before = _ === "error" ? { ...tray[0], state: "failed" as const } : tray[0];
		const w = thread({ attachments: [before], messages: [{ text: "Hi" }] });
		const list = w.get(".th__scroll").element;
		list.scrollTop = 200; // the end
		await w.setProps({ attachments: [{ ...tray[0], ...change }] });
		await nextTick();
		expect(list.scrollTop).toBe(600);
	});

	it("does not move a reader who scrolled up when a file's state changes", async () => {
		sized(600);
		const w = thread({ attachments: [tray[0]], messages: [{ text: "Hi" }] });
		const list = w.get(".th__scroll").element;
		list.scrollTop = 50;
		await w.setProps({ attachments: [{ ...tray[0], state: "failed" }] });
		await nextTick();
		expect(list.scrollTop).toBe(50);
	});

	it("leaves focus where it was after a pointer removes a file", async () => {
		const w = thread({ attachments: tray });
		await w.get(".filechip__x").trigger("click", { detail: 1 });
		await w.setProps({ attachments: [tray[1]] });
		await flushPromises();
		expect(document.activeElement).toBe(document.body);
		expect(w.get('[role="status"]').text()).toBe("Removed statement.pdf");
	});

	it("says a renamed file's new name when it is removed, and nothing for the rename", async () => {
		const attachments = reactive([{ id: "1", name: "photo.png" }]);
		const w = thread({ attachments });
		const status = w.get('[role="status"]');
		attachments[0]!.name = "photo.jpg";
		await flushPromises();
		expect(status.text()).toBe("");
		await w.get(".filechip__x").trigger("click");
		await w.setProps({ attachments: [] });
		await flushPromises();
		expect(status.text()).toBe("Removed photo.jpg");
	});

	it("says which files were added, several in one sentence", async () => {
		const w = thread({ attachments: [] });
		const status = w.get('.chatbox > span.sr[role="status"]');
		expect(status.text()).toBe("");
		await w.setProps({ attachments: tray });
		await flushPromises();
		expect(status.text()).toBe("Added statement.pdf, photo.jpg");
		// A state change is not news here, and does not wipe what was said.
		await w.setProps({ attachments: [tray[0], { ...tray[1], state: "uploading" }] });
		await flushPromises();
		expect(status.text()).toBe("Added statement.pdf, photo.jpg");
	});

	it("reports only the removals the person asked for", async () => {
		const w = thread({ attachments: tray });
		const status = w.get('[role="status"]');
		expect(status.text()).toBe("");
		await w.findAll(".filechip__x")[1].trigger("click");
		await w.setProps({ attachments: [tray[0]] });
		await flushPromises();
		expect(status.text()).toBe("Removed photo.jpg");
		await w.setProps({ attachments: [] }); // sent
		await flushPromises();
		expect(status.text()).toBe("");
	});

	it("forgets a remove the app did not act on once the message is sent", async () => {
		const w = thread({ draft: "Hi", attachments: tray });
		await w.get(".filechip__x").trigger("click");
		await w.setProps({ attachments: [...tray] }); // the delete failed: the app keeps the file
		await w.get(".chatbox__send").trigger("click");
		await w.setProps({ attachments: [] }); // sent
		await flushPromises();
		expect(w.get('[role="status"]').text()).toBe("");
	});

	// Pasted pictures all get the same name, and a live region says nothing when its text does not change.
	it("says it again for a second file with the same name", async () => {
		const w = thread({ attachments: [] });
		const status = w.get('[role="status"]').element;
		const image = (id: string) => ({ id, name: "image.png" });
		await w.setProps({ attachments: [image("1")] });
		await flushPromises();
		const seen: (string | null)[] = [];
		const watcher = new MutationObserver(() => seen.push(status.textContent));
		watcher.observe(status, { childList: true, characterData: true, subtree: true });
		await w.setProps({ attachments: [image("1"), image("2")] });
		await flushPromises();
		watcher.disconnect();
		expect(seen).toEqual(["", "Added image.png"]);
	});

	it("has no live region for files without attachments", () => {
		expect(thread().find(".chatbox [role='status']").exists()).toBe(false);
	});
});

describe("EcoThread adding files", () => {
	const pdf = new File(["%PDF"], "a.pdf", { type: "application/pdf" });
	const png = new File(["x"], "b.png", { type: "image/png" });
	const txt = new File(["x"], "c.txt", { type: "text/plain" });
	const ACCEPT = "application/pdf,image/png";

	function fire(el: Element, type: string, extra: Record<string, unknown>) {
		const e = new Event(type, { bubbles: true, cancelable: true });
		for (const [k, v] of Object.entries(extra)) Object.defineProperty(e, k, { value: v });
		el.dispatchEvent(e);
		return e;
	}
	const drag = (files: File[]) => ({ dataTransfer: { types: ["Files"], files, items: files, dropEffect: "copy" } });
	const clip = (files: File[], data: Record<string, string> = {}) => ({ clipboardData: { files, getData: (t: string) => data[t] ?? "" } });
	const on = (props: Record<string, unknown> = {}) => thread({ attachments: [], accept: ACCEPT, maxFiles: 3, ...props });
	async function pick(w: ReturnType<typeof thread>, files: File[]) {
		const input = w.get<HTMLInputElement>('input[type="file"]');
		Object.defineProperty(input.element, "files", { value: files, configurable: true });
		await input.trigger("change");
	}

	it("without attachments, attach fires with nothing and there is no picker", async () => {
		const w = thread();
		await w.get('[aria-label="Attach a file"]').trigger("click");
		expect(w.emitted("attach")).toEqual([[]]);
		expect(w.find('input[type="file"]').exists()).toBe(false);
		expect(fire(w.get(".chatbox").element, "drop", drag([pdf])).defaultPrevented).toBe(false);
		expect(fire(w.get("textarea").element, "paste", clip([png])).defaultPrevented).toBe(false);
		expect(w.emitted("attach")).toHaveLength(1);
	});

	it("the button opens a hidden picker and does not emit", async () => {
		const w = on();
		const input = w.get<HTMLInputElement>('input[type="file"]');
		const click = vi.spyOn(input.element, "click").mockImplementation(() => {});
		await w.get('[aria-label="Attach a file"]').trigger("click");
		expect(click).toHaveBeenCalledOnce();
		expect(input.attributes("hidden")).toBeDefined();
		expect(input.attributes("accept")).toBe(ACCEPT);
		expect(input.element.multiple).toBe(true);
		expect(on({ maxFiles: 1 }).get<HTMLInputElement>('input[type="file"]').element.multiple).toBe(false);
		expect(w.emitted("attach")).toBeUndefined();
	});

	it("filters by accept, then by the room left, and hands back the rest", async () => {
		const w = on({ attachments: [{ id: "1", name: "x" }, { id: "2", name: "y" }] });
		await pick(w, [txt, pdf, png]);
		expect(w.emitted("attach")).toEqual([[[pdf]]]);
		expect(w.emitted("reject")).toEqual([[[txt, png]]]);
	});

	it("a full tray rejects and does not attach", async () => {
		const w = on({ maxFiles: 1, attachments: [{ id: "1", name: "x" }] });
		await pick(w, [pdf]);
		expect(w.emitted("attach")).toBeUndefined();
		expect(w.emitted("reject")).toEqual([[[pdf]]]);
	});

	it("picking the same file again fires again", async () => {
		const w = on();
		const input = w.get<HTMLInputElement>('input[type="file"]').element;
		let value = "C:\\a.pdf";
		Object.defineProperty(input, "value", { configurable: true, get: () => value, set: (v) => (value = v) });
		await pick(w, [pdf]);
		expect(value).toBe("");
	});

	it("takes dropped files and marks the box while they hover", async () => {
		const w = on();
		const box = w.get(".chatbox");
		expect(fire(box.element, "dragenter", drag([pdf])).defaultPrevented).toBe(true);
		await nextTick();
		expect(box.classes()).toContain("is-dragover");
		expect(fire(box.element, "dragover", drag([pdf])).defaultPrevented).toBe(true);
		expect(fire(box.element, "drop", drag([pdf])).defaultPrevented).toBe(true);
		await nextTick();
		expect(box.classes()).not.toContain("is-dragover");
		expect(w.emitted("attach")).toEqual([[[pdf]]]);
	});

	it("keeps the mark while the file moves about the pane, and drops it when the drag leaves or is given up", async () => {
		const w = on({ messages: [{ text: "Hi" }] });
		const box = w.get(".chatbox");
		const message = w.get(".bubble__t").element;
		const text = w.get("textarea").element;
		const over = async (el: Element) => {
			fire(el, "dragenter", drag([pdf]));
			await nextTick();
			expect(box.classes()).toContain("is-dragover");
		};
		const leave = async (el: Element, to: Element | null) => {
			fire(el, "dragleave", { ...drag([pdf]), relatedTarget: to });
			await nextTick();
		};
		await over(message);
		await over(text);
		await leave(message, text);
		expect(box.classes()).toContain("is-dragover");
		await leave(text, document.body); // out of the pane
		expect(box.classes()).not.toContain("is-dragover");
		await over(message);
		await leave(message, null); // out of the window, or given up with Escape
		expect(box.classes()).not.toContain("is-dragover");
	});

	// A message can be redrawn under the pointer, and its leave then never reaches the pane.
	it("is not left marked when what was under the file is gone", async () => {
		const w = on({ messages: [{ id: "1", text: "Hi" }] });
		fire(w.get(".bubble__t").element, "dragenter", drag([pdf]));
		await w.setProps({ messages: [{ id: "2", text: "Again" }] });
		fire(w.get(".bubble__t").element, "dragenter", drag([pdf]));
		fire(w.get(".bubble__t").element, "dragleave", { ...drag([pdf]), relatedTarget: null });
		await nextTick();
		expect(w.get(".chatbox").classes()).not.toContain("is-dragover");
	});

	it("takes a file dropped on the messages, once", async () => {
		const w = on({ messages: [{ text: "Hi" }] });
		const message = w.get(".bubble__t").element;
		expect(fire(message, "dragenter", drag([pdf])).defaultPrevented).toBe(true);
		expect(fire(message, "dragover", drag([pdf])).defaultPrevented).toBe(true);
		await nextTick();
		expect(w.get(".chatbox").classes()).toContain("is-dragover");
		expect(fire(message, "drop", drag([pdf])).defaultPrevented).toBe(true);
		await nextTick();
		expect(w.get(".chatbox").classes()).not.toContain("is-dragover");
		expect(w.emitted("attach")).toEqual([[[pdf]]]);
	});

	it("leaves a drop that something inside the pane has taken", () => {
		const w = on({ messages: [{ text: "Hi" }] });
		const message = w.get(".bubble__t").element;
		message.addEventListener("drop", (e) => e.preventDefault());
		fire(message, "drop", drag([pdf]));
		expect(w.emitted("attach")).toBeUndefined();
	});

	it.each([{ disabled: true }, { noAttach: true }])("with %o, refuses a file anywhere on the pane without the tab opening it", async (props) => {
		const w = on({ ...props, messages: [{ text: "Hi" }] });
		const message = w.get(".bubble__t").element;
		for (const type of ["dragenter", "dragover"]) {
			const data = drag([pdf]);
			expect(fire(message, type, data).defaultPrevented).toBe(true);
			expect(data.dataTransfer.dropEffect).toBe("none");
		}
		await nextTick();
		expect(w.get(".chatbox").classes()).not.toContain("is-dragover");
		expect(fire(message, "drop", drag([pdf])).defaultPrevented).toBe(true);
		expect(w.emitted("attach")).toBeUndefined();
		expect(w.emitted("reject")).toBeUndefined();
	});

	it.each([
		["no attachments", { attachments: undefined }, {}],
		["a composer of the app's own", {}, { composer: "<p>own</p>" }],
	])("with %s, leaves a file over the pane to the browser", (_n, props, slots) => {
		const w = mount(EcoThread, { props: { name: "A", attachments: [], messages: [{ text: "Hi" }], ...props }, slots, attachTo: document.body });
		const message = w.get(".bubble__t").element;
		for (const type of ["dragenter", "dragover", "drop"]) {
			const data = drag([pdf]);
			expect(fire(message, type, data).defaultPrevented).toBe(false);
			expect(data.dataTransfer.dropEffect).toBe("copy");
		}
		expect(w.emitted("attach")).toBeUndefined();
	});

	it("does not mark a full box, and still hands the dropped file back", async () => {
		const w = on({ maxFiles: 1, attachments: [{ id: "1", name: "x" }] });
		const box = w.get(".chatbox");
		fire(box.element, "dragenter", drag([pdf]));
		await nextTick();
		expect(box.classes()).not.toContain("is-dragover");
		fire(box.element, "drop", drag([pdf]));
		expect(w.emitted("reject")).toEqual([[[pdf]]]);
	});

	it("leaves dragged text alone", () => {
		const w = on({ messages: [{ text: "Hi" }] });
		for (const el of [w.get(".bubble__t").element, w.get(".chatbox").element])
			for (const type of ["dragenter", "dragover", "drop"])
				expect(fire(el, type, { dataTransfer: { types: ["text/plain"], files: [], items: [] } }).defaultPrevented).toBe(false);
	});

	it("matches an extension and an entry written in capitals", async () => {
		const w = on({ accept: ".TXT,IMAGE/PNG" });
		await pick(w, [txt, png, pdf]);
		expect(w.emitted("attach")).toEqual([[[txt, png]]]);
		expect(w.emitted("reject")).toEqual([[[pdf]]]);
	});

	it("hands back a file pasted into a full box", () => {
		const w = on({ maxFiles: 1, attachments: [{ id: "1", name: "x" }] });
		expect(fire(w.get("textarea").element, "paste", clip([png])).defaultPrevented).toBe(true);
		expect(w.emitted("attach")).toBeUndefined();
		expect(w.emitted("reject")).toEqual([[[png]]]);
	});

	it.each([
		["took a screenshot", clip([png])],
		["copied an image from a web page", clip([png], { "text/html": "<img>" })],
		["copied a file in a file manager", clip([png], { "text/plain": "b.png" })],
	])("attaches the file when the person %s, inserting nothing", (_n, data) => {
		const w = on();
		expect(fire(w.get("textarea").element, "paste", data).defaultPrevented).toBe(true);
		expect(w.emitted("attach")).toEqual([[[png]]]);
	});

	it.each([
		["copied cells from a spreadsheet, which bring a picture", clip([png], { "text/plain": "1\t2", "text/html": "<table></table>" })],
		["copied only words", clip([], { "text/plain": "hello" })],
	])("leaves the paste to the browser when the person %s", (_n, data) => {
		const w = on();
		expect(fire(w.get("textarea").element, "paste", data).defaultPrevented).toBe(false);
		expect(w.emitted("attach")).toBeUndefined();
		expect(w.emitted("reject")).toBeUndefined();
	});

	// An image or a chart in an answer, dragged a few pixels, is a file to the browser.
	describe("a drag that starts inside the conversation", () => {
		const inside = () => {
			const w = on({ messages: [{ id: "1", text: "Hi" }] });
			const source = w.get(".bubble__t").element;
			return { w, source };
		};
		const takes = async (w: ReturnType<typeof thread>) => {
			const message = w.get(".bubble__t").element;
			fire(message, "dragover", drag([pdf]));
			await nextTick();
			const marked = w.get(".chatbox").classes().includes("is-dragover");
			const prevented = fire(message, "drop", drag([pdf])).defaultPrevented;
			return { marked, prevented, attached: !!w.emitted("attach") };
		};
		const ignored = { marked: false, prevented: false, attached: false };
		const taken = { marked: true, prevented: true, attached: true };

		it("is ignored, without being cancelled", async () => {
			const { w, source } = inside();
			fire(source, "dragstart", drag([pdf]));
			expect(fire(source, "dragenter", drag([pdf])).defaultPrevented).toBe(false);
			expect(await takes(w)).toEqual(ignored);
			expect(w.emitted("reject")).toBeUndefined();
		});

		it.each(["dragend", "drop"])("is over at %s, and a drag from outside then works", async (end) => {
			const { w, source } = inside();
			fire(source, "dragstart", drag([pdf]));
			fire(source, end, drag([pdf]));
			expect(await takes(w)).toEqual(taken);
		});

		it("is forgotten when what was dragged is redrawn and never reports its end", async () => {
			const { w, source } = inside();
			fire(source, "dragstart", drag([pdf]));
			await w.setProps({ messages: [{ id: "2", text: "Again" }] });
			expect(await takes(w)).toEqual(taken);
		});

		it("never began if something cancelled its start", async () => {
			const { w, source } = inside();
			source.addEventListener("dragstart", (e) => e.preventDefault());
			fire(source, "dragstart", drag([pdf]));
			expect(await takes(w)).toEqual(taken);
		});

		it("never began if something around the thread cancelled its start", async () => {
			const { w, source } = inside();
			// The thread's root is an ancestor of the pane, so it hears the event after the pane does.
			w.element.addEventListener("dragstart", (e: Event) => e.preventDefault());
			fire(source, "dragstart", drag([pdf]));
			expect(await takes(w)).toEqual(taken);
		});

		it("is noticed even when what is dragged keeps its start to itself", async () => {
			const { w, source } = inside();
			source.addEventListener("dragstart", (e) => e.stopPropagation());
			fire(source, "dragstart", drag([pdf]));
			expect(await takes(w)).toEqual(ignored);
		});

		it("is over even when what was dragged keeps its end to itself", async () => {
			const { w, source } = inside();
			source.addEventListener("dragend", (e) => e.stopPropagation());
			fire(source, "dragstart", drag([pdf]));
			fire(source, "dragend", drag([pdf]));
			expect(await takes(w)).toEqual(taken);
		});
	});

	it.each([{ disabled: true }, { noAttach: true }])("takes nothing with %o, and never lets the browser open a dropped file", async (props) => {
		const w = on(props);
		const box = w.get(".chatbox").element;
		fire(box, "dragenter", drag([pdf]));
		expect(fire(box, "dragover", drag([pdf])).defaultPrevented).toBe(true);
		await nextTick();
		expect(w.get(".chatbox").classes()).not.toContain("is-dragover");
		expect(fire(box, "drop", drag([pdf])).defaultPrevented).toBe(true);
		fire(w.get("textarea").element, "paste", clip([png]));
		expect(w.emitted("attach")).toBeUndefined();
		expect(w.emitted("reject")).toBeUndefined();
	});

	it("the composer slot still replaces the whole box", () => {
		const w = mount(EcoThread, { props: { name: "A", attachments: [{ id: "1", name: "x" }] }, slots: { composer: "<p>own</p>" } });
		expect(w.find(".chatbox, input[type=file], .chatbox__files").exists()).toBe(false);
	});

	it("noAttach hides the button and keeps the tray", () => {
		const w = on({ noAttach: true, attachments: [{ id: "1", name: "x" }] });
		expect(w.find('[aria-label="Attach a file"]').exists()).toBe(false);
		expect(w.findAll(".filechip")).toHaveLength(1);
	});
});
