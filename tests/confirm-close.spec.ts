/* A page that goes away, or turns to another record, takes back the questions it asked: the one on
 * screen and those still waiting, and never someone else's. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, onBeforeUnmount, ref } from "vue";
import { EcoConfirmHost, useConfirm } from "../src/lib";

vi.setConfig({ testTimeout: 15_000 }); // real fades, on a machine that may be busy

const mounted: VueWrapper[] = [];
afterEach(() => {
	while (mounted.length) mounted.pop()!.unmount();
	document.body.innerHTML = "";
});
const show = (render: () => unknown) => {
	const w = mount(defineComponent(() => render as never), { attachTo: document.body });
	mounted.push(w);
	return w;
};
const wait = (ms = 40) => new Promise((done) => setTimeout(done, ms));
/** Long enough for a closed question to fade and the next one to come. */
const NEXT = 420;
const title = () => document.querySelector(".dlg.is-open .dlg__t")?.textContent;
/** The dialog opens on a frame, which may come late on a busy machine. */
const sees = (text: string) => vi.waitFor(() => expect(title()).toBe(text), 2000);
const press = async (text: string) => {
	const find = () => Array.from(document.querySelectorAll<HTMLElement>(".dlg.is-open .btn")).find((b) => b.textContent!.trim() === text);
	(await vi.waitFor(() => find() ?? Promise.reject(new Error(`no "${text}"`)), 2000)).click();
};
const ask = (confirm: ReturnType<typeof useConfirm>, title: string, onConfirm?: () => unknown) => {
	const seen: { answer?: boolean } = {};
	void confirm({ title, confirmLabel: "Yes", onConfirm }).then((v) => (seen.answer = v));
	return seen;
};

describe("confirm.close()", () => {
	it("takes the question off the screen, answers no, and gives the focus back as Cancel does", async () => {
		show(() => [h("button", { id: "go" }, "Go"), h(EcoConfirmHost)]);
		const go = document.getElementById("go")!;
		for (const end of ["cancel", "close"]) {
			go.focus();
			const confirm = useConfirm();
			const q = ask(confirm, "Move 125 students?");
			await sees("Move 125 students?");
			await wait();
			expect(document.activeElement).not.toBe(go);
			if (end === "cancel") await press("Cancel");
			else confirm.close();
			await wait();
			expect(title(), end).toBeUndefined();
			expect(q.answer, end).toBe(false);
			expect(document.activeElement, end).toBe(go);
			await wait(NEXT);
		}
	});

	it("takes back a question that still waits, and the one on screen stays", async () => {
		show(() => h(EcoConfirmHost));
		const mine = useConfirm();
		const shown = ask(useConfirm(), "Someone else's?");
		const waiting = ask(mine, "Mine?");
		await wait();
		mine.close();
		await wait();
		expect(waiting.answer).toBe(false);
		await sees("Someone else's?");
		await press("Yes");
		await wait(NEXT);
		expect(shown.answer).toBe(true);
		expect(title()).toBeUndefined();
	});

	it("never takes back someone else's: the next in line is shown", async () => {
		show(() => h(EcoConfirmHost));
		const mine = useConfirm();
		const a = ask(mine, "Mine, one?");
		const other = ask(useConfirm(), "Someone else's?");
		const b = ask(mine, "Mine, two?");
		await wait();
		mine.close();
		await wait(NEXT);
		expect([a.answer, b.answer, other.answer]).toEqual([false, false, undefined]);
		await sees("Someone else's?");
		await press("Yes");
		await wait(NEXT);
		expect(other.answer).toBe(true);
		expect(title()).toBeUndefined();
	});

	it("a question asked right after is asked, also in the same moment", async () => {
		show(() => h(EcoConfirmHost));
		const confirm = useConfirm();
		const old = ask(confirm, "Old school?");
		await wait();
		confirm.close();
		const fresh = ask(confirm, "New school?");
		await wait(NEXT);
		expect(old.answer).toBe(false);
		await sees("New school?");
		await press("Yes");
		await wait();
		expect(fresh.answer).toBe(true);
	});

	it("before it was ever shown: nothing appears", async () => {
		show(() => h(EcoConfirmHost));
		const confirm = useConfirm();
		const q = ask(confirm, "Never seen?");
		confirm.close();
		await wait();
		expect(document.querySelector(".dlg")).toBeNull();
		expect(q.answer).toBe(false);
	});

	it.each([
		["succeeds", true],
		["fails", false],
	])("work already confirmed goes on without its dialog, and the answer waits for it: it %s", async (_n, works) => {
		show(() => h(EcoConfirmHost));
		const confirm = useConfirm();
		let done!: () => void;
		let fail!: (e: Error) => void;
		const q = ask(confirm, "Delete?", () => new Promise<void>((a, b) => ((done = a), (fail = b))));
		await wait();
		await press("Yes");
		await wait();
		confirm.close();
		await wait();
		expect(title()).toBeUndefined();
		expect(q.answer).toBeUndefined();
		// The next question does not wait for that work, and is not touched by its end.
		const next = ask(useConfirm(), "Next?");
		await wait(NEXT);
		await sees("Next?");
		if (works) done();
		else fail(new Error("503"));
		await wait();
		expect(q.answer).toBe(works);
		await sees("Next?");
		expect(next.answer).toBeUndefined();
	});

	it("after work that failed, with the dialog open for a retry, it answers no at once", async () => {
		show(() => h(EcoConfirmHost));
		const confirm = useConfirm();
		const q = ask(confirm, "Delete?", () => Promise.reject(new Error("503")));
		await wait();
		await press("Yes");
		await wait();
		await sees("Delete?");
		confirm.close();
		await wait();
		expect(title()).toBeUndefined();
		expect(q.answer).toBe(false);
	});

	describe("the host goes while the work runs, and another takes over", () => {
		async function takeOver() {
			const first = ref(true);
			show(() => [first.value && h(EcoConfirmHost, { key: 1 }), h(EcoConfirmHost, { key: 2 })]);
			const confirm = useConfirm();
			let done!: () => void;
			let fail!: (e: Error) => void;
			const q = ask(confirm, "Delete?", () => new Promise<void>((a, b) => ((done = a), (fail = b))));
			await press("Yes");
			await wait();
			first.value = false;
			await sees("Delete?");
			await wait(NEXT);
			return { confirm, q, done, fail };
		}

		it("work that succeeds is the answer, and is not asked about again", async () => {
			const { q, done } = await takeOver();
			done();
			await wait();
			expect(q.answer).toBe(true);
			expect(title()).toBeUndefined();
		});

		it("work that fails leaves the question, and close() still answers no", async () => {
			const { confirm, q, fail } = await takeOver();
			fail(new Error("503"));
			await wait();
			expect(title()).toBe("Delete?");
			expect(q.answer).toBeUndefined();
			confirm.close();
			await wait();
			expect(q.answer).toBe(false);
			expect(title()).toBeUndefined();
		});
	});

	it("does nothing when there is nothing to take back, or it is called again", async () => {
		show(() => h(EcoConfirmHost));
		const confirm = useConfirm();
		confirm.close();
		const q = ask(confirm, "Yes?");
		await wait();
		await press("Yes");
		confirm.close();
		confirm.close();
		await wait();
		expect(q.answer).toBe(true);
	});
});

describe("a component that unmounts", () => {
	const page = async (closes: boolean) => {
		const on = ref(false);
		const seen: { q?: { answer?: boolean } } = {};
		const Page = defineComponent(() => {
			const confirm = useConfirm();
			if (closes) onBeforeUnmount(confirm.close);
			seen.q = ask(confirm, "Move 125 students?");
			return () => h("p");
		});
		show(() => [on.value && h(Page), h(EcoConfirmHost)]);
		on.value = true; // after the host is there
		return { on, seen };
	};

	it("withdraws its question when it says so: onBeforeUnmount(confirm.close)", async () => {
		const { on, seen } = await page(true);
		await wait();
		await sees("Move 125 students?");
		on.value = false;
		await wait();
		expect(title()).toBeUndefined();
		expect(seen.q!.answer).toBe(false);
	});

	it("otherwise leaves it open, and the answer still arrives", async () => {
		const { on, seen } = await page(false);
		await wait();
		on.value = false;
		await wait();
		await sees("Move 125 students?");
		await press("Yes");
		await wait();
		expect(seen.q!.answer).toBe(true);
	});

	it("a row whose onConfirm removes it still hears that it was done", async () => {
		const on = ref(false);
		const seen: { q?: { answer?: boolean } } = {};
		const Row = defineComponent(() => {
			const confirm = useConfirm();
			onBeforeUnmount(confirm.close);
			seen.q = ask(confirm, "Delete?", async () => {
				on.value = false;
				await wait();
			});
			return () => h("p");
		});
		show(() => [on.value && h(Row), h(EcoConfirmHost)]);
		on.value = true;
		await wait();
		await press("Yes");
		await wait(100);
		expect(document.querySelector("p")).toBeNull();
		expect(seen.q!.answer).toBe(true);
	});
});

it("logs nothing for a page that closes with no host mounted", () => {
	const error = vi.spyOn(console, "error").mockImplementation(() => {});
	useConfirm().close();
	expect(error).not.toHaveBeenCalled();
	error.mockRestore();
});
