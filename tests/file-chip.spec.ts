import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import EcoFileChip from "../src/lib/components/display/EcoFileChip.vue";

const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
const make = (props: Record<string, unknown> = {}) => mount(EcoFileChip, { props: { name: "statement.pdf", ...props } });

describe("EcoFileChip", () => {
	it("is ready by default: one button that opens, with name and size", async () => {
		const w = make({ size: 182044 });
		const main = w.get("button.filechip__main");
		expect(main.text()).toContain("statement.pdf");
		expect(main.text()).toContain("178 KB");
		expect(w.findAll("button")).toHaveLength(1);
		await main.trigger("click");
		expect(w.emitted("open")).toEqual([[]]);
	});

	it("removes from a separate, named button, without opening", async () => {
		const w = make({ removable: true });
		const x = w.get("button.filechip__x");
		expect(x.attributes("aria-label")).toBe("Remove statement.pdf");
		expect(w.findAll("button button")).toHaveLength(0);
		await x.trigger("click");
		expect(w.emitted("remove")).toEqual([[]]);
		expect(w.emitted("open")).toBeUndefined();
		await w.setProps({ removeLabel: "Take it off" });
		expect(x.attributes("aria-label")).toBe("Take it off");
	});

	it("says it is uploading and cannot be opened, keeping the remove button", async () => {
		const w = make({ state: "uploading", removable: true, size: 2048 });
		expect(w.find("button.filechip__main").exists()).toBe(false);
		expect(w.get(".filechip__h").text()).toBe("Uploading");
		expect(w.find(".filechip__main .spinner--sm").exists()).toBe(true);
		expect(w.find(".filechip__ico").exists()).toBe(false);
		const x = w.get(".filechip__x").element;
		await w.setProps({ state: "ready" });
		expect(w.get(".filechip__x").element).toBe(x);
	});

	it("shows and announces a failure", () => {
		const w = make({ state: "failed", error: "That file is too large to send." });
		const alert = w.get('.filechip__err[role="alert"]');
		// The name is for screen readers only: the chip already shows it.
		expect(alert.get(".sr").text()).toBe("statement.pdf:");
		expect(alert.text()).toBe("statement.pdf: That file is too large to send.");
		expect(w.find("button.filechip__main").exists()).toBe(false);
		expect(w.classes()).toContain("filechip--failed");
		expect(w.find(".filechip__ico.ri-error-warning-line").exists()).toBe(true);
		expect(make({ state: "failed" }).get('[role="alert"]').text()).toBe("statement.pdf: Could not upload");
	});

	it("can still be removed after it failed", async () => {
		const w = make({ state: "failed", removable: true });
		await w.get("button.filechip__x").trigger("click");
		expect(w.emitted("remove")).toEqual([[]]);
	});

	it("is plain text when not openable", () => {
		expect(make({ openable: false }).find("button").exists()).toBe(false);
	});

	it("cuts a long name and keeps the remove button a 24px target", () => {
		expect(css).toMatch(/\.filechip\{[^}]*max-width:100%/);
		expect(css).toMatch(/\.filechip__n\{[^}]*min-width:0[^}]*text-overflow:ellipsis/);
		expect(css).toMatch(/\.filechip__x\{[^}]*position:relative[^}]*width:24px;height:24px/);
		expect(css).toContain(".filechip__x::before");
		// The root wraps for the error line, so the name part leaves room for the button (24px and 4px).
		expect(css).toMatch(/\.filechip__main:has\(\+ \.filechip__x\)\{max-width:calc\(100% - 28px\)\}/);
		// The error has its own row, so its words must not widen the chip.
		expect(css).toMatch(/\.filechip__err\{[^}]*contain:inline-size/);
		expect(make({ name: "a".repeat(200) }).get(".filechip__n").attributes("title")).toBe("a".repeat(200));
	});
});
