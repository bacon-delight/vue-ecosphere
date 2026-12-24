import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { EcoThread } from "../src/lib";

const file = { id: "f1", name: "statement.pdf", size: 2048 };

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

	it("keeps the empty text bubble of a message with neither text nor files", () => {
		for (const files of [undefined, []])
			expect(mount(EcoThread, { props: { name: "A", messages: [{ text: "", files }] } }).find("p.bubble__t").exists()).toBe(true);
	});
});
