import { afterEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { EcoThread } from "../src/lib";

const file = { id: "f1", name: "statement.pdf", size: 2048 };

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
	const thread = (props: Record<string, unknown> = {}) => mount(EcoThread, { props: { name: "A", ...props }, attachTo: document.body });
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
