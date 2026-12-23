import { afterEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import { mount } from "@vue/test-utils";
import { EcoChoicePrompt } from "../src/lib";

const base = { question: "Which section do you mean?", options: ["Class 2-A", "Class 2-B", "All of Class 2"] };
const show = (props = {}) => mount(EcoChoicePrompt, { props: { ...base, ...props }, attachTo: document.body });
type Shown = ReturnType<typeof show>;
const button = (w: Shown, text: string) => w.findAll("button").find((b) => b.text() === text)!;

describe("EcoChoicePrompt", () => {
	afterEach(() => (document.body.innerHTML = ""));

	it("is a group named by its question, with a button per option and Other last", () => {
		const w = show();
		const group = w.get('[role="group"]');
		expect(document.getElementById(group.attributes("aria-labelledby")!)!.textContent).toBe(base.question);
		const buttons = w.findAll("button.choice__opt");
		expect(buttons.map((b) => b.text())).toEqual([...base.options, "Other"]);
		for (const b of buttons) {
			expect(b.attributes("type")).toBe("button");
			expect(b.attributes("aria-pressed")).toBeUndefined();
		}
	});

	it("emits the text of the option pressed", async () => {
		const w = show();
		await button(w, "Class 2-B").trigger("click");
		expect(w.emitted("choose")).toEqual([["Class 2-B"]]);
	});

	it("Other opens a focused, named field; sending it emits the trimmed text", async () => {
		const w = show({ maxlength: 200 });
		const other = button(w, "Other");
		expect(other.attributes("aria-expanded")).toBe("false");
		await other.trigger("click");
		await nextTick();
		const input = w.get("form input");
		expect(other.attributes("aria-expanded")).toBe("true");
		expect(other.attributes("aria-controls")).toBe(w.get("form").attributes("id"));
		expect(document.activeElement).toBe(input.element);
		expect(input.attributes()).toMatchObject({ "aria-label": "Type your answer", placeholder: "Type your answer", maxlength: "200" });
		expect(button(w, "Send").attributes("disabled")).toBeDefined();
		await input.setValue("   ");
		await w.get("form").trigger("submit");
		expect(w.emitted("choose")).toBeUndefined();
		await input.setValue("  Class 3-A ");
		await w.get("form").trigger("submit");
		expect(w.emitted("choose")).toEqual([["Class 3-A"]]);
		// Kept until `answer` arrives, so a send that failed can be tried again.
		expect((w.get("form input").element as HTMLInputElement).value).toBe("  Class 3-A ");
	});

	it("Escape in the field closes it, goes back to Other and does not reach a drawer around it", async () => {
		const w = show();
		await button(w, "Other").trigger("click");
		await nextTick();
		let reached = false;
		document.body.addEventListener("keydown", () => (reached = true), { once: true });
		await w.get("form input").trigger("keydown", { key: "Escape" });
		await nextTick();
		expect(w.find("form").exists()).toBe(false);
		expect(document.activeElement).toBe(button(w, "Other").element);
		expect(reached).toBe(false);
	});

	it("answered: every option stays, inactive, with the chosen one marked", async () => {
		const w = show({ answer: " Class 2-B " });
		const buttons = w.findAll("button.choice__opt");
		expect(buttons.map((b) => b.text())).toEqual([...base.options, "Other"]);
		expect(buttons.every((b) => b.attributes("disabled") !== undefined)).toBe(true);
		expect(buttons.map((b) => b.attributes("aria-pressed"))).toEqual(["false", "true", "false", "false"]);
		expect(w.findAll(".choice__opt.on")).toHaveLength(1);
		expect(w.get(".choice__opt.on").find("i.ri-check-line[aria-hidden='true']").exists()).toBe(true);
		expect(w.find(".choice__a").exists()).toBe(false);
	});

	it("answered in other words: Other is marked and the words are shown", async () => {
		const w = show();
		await button(w, "Other").trigger("click");
		await w.setProps({ answer: "<b>Class 3-A</b>" });
		expect(w.get(".choice__opt.on").text()).toBe("Other");
		expect(w.get(".choice__a").text()).toBe("<b>Class 3-A</b>");
		expect(w.find("form").exists()).toBe(false);
	});

	it("disabled: nothing can be sent and nothing is marked; an open field keeps its text", async () => {
		const w = show();
		await button(w, "Other").trigger("click");
		await w.get("form input").setValue("Class 3-A");
		await w.setProps({ disabled: true });
		expect(w.findAll("button").every((b) => b.attributes("disabled") !== undefined)).toBe(true);
		expect(w.get("form input").attributes("disabled")).toBeDefined();
		await w.get("form").trigger("submit");
		expect(w.emitted("choose")).toBeUndefined();
		expect(w.find(".choice__opt.on, [aria-pressed]").exists()).toBe(false);
		await w.setProps({ disabled: false });
		expect((w.get("form input").element as HTMLInputElement).value).toBe("Class 3-A");
	});

	it("keeps the focus in the prompt when choosing locks it, and takes it from nowhere else", async () => {
		const w = show();
		button(w, "Class 2-A").element.focus();
		await w.setProps({ disabled: true });
		await nextTick();
		expect(document.activeElement).toBe(w.element);
		(document.activeElement as HTMLElement).blur();
		await w.setProps({ disabled: false });
		await w.setProps({ answer: "Class 2-A" });
		await nextTick();
		expect(document.activeElement).toBe(document.body);
	});
});
