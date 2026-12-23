import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import { mount } from "@vue/test-utils";
import {
	type EcoMenuItem,
	EcoComposeModal,
	EcoConfirmHost,
	EcoDialog,
	EcoDrawer,
	EcoMenu,
	EcoNotice,
	EcoTooltip,
	EcoPagination,
	EcoSpinner,
	EcoTabs,
	EcoThread,
	EcoToaster,
	useConfirm,
	useToast,
} from "../src/lib";

const flush = async () => {
	await nextTick();
	await new Promise((r) => setTimeout(r, 20));
	await nextTick();
};

describe("EcoTabs", () => {
	const items = [
		{ key: "open", label: "Open", count: 12, notify: true },
		{ key: "scheduled", label: "Scheduled", count: 4 },
		{ key: "closed", label: "Closed", count: 248 },
		{ key: "archived", label: "Archived" },
	];

	it("renders the artifact markup: tablist, aria-selected, counts", () => {
		const w = mount(EcoTabs, {
			props: { items, size: "page", label: "Views", modelValue: "open" },
		});
		const list = w.get('[role="tablist"]');
		expect(list.classes()).toEqual(
			expect.arrayContaining(["tabs", "tabs--page"]),
		);
		const tabs = w.findAll('[role="tab"]');
		expect(tabs).toHaveLength(4);
		expect(tabs[0].classes()).toContain("is-active");
		expect(tabs[0].attributes("aria-selected")).toBe("true");
		expect(tabs[0].attributes("tabindex")).toBe("0");
		expect(tabs[1].attributes("tabindex")).toBe("-1");
		expect(tabs[0].find(".badge.badge--notification").text()).toBe("12");
		expect(tabs[1].find(".tab__n").text()).toBe("4");
		expect(tabs[3].find(".tab__n").exists()).toBe(false);
	});

	it("moves with arrow keys, Home and End, and updates v-model", async () => {
		const w = mount(EcoTabs, {
			props: {
				items,
				modelValue: "open",
				"onUpdate:modelValue": (v: string | undefined) =>
					w.setProps({ modelValue: v }),
			},
			attachTo: document.body,
		});
		const tabs = () => w.findAll('[role="tab"]');
		await tabs()[0].trigger("keydown", { key: "ArrowRight" });
		expect(w.props("modelValue")).toBe("scheduled");
		expect(tabs()[1].attributes("aria-selected")).toBe("true");
		expect(document.activeElement).toBe(tabs()[1].element);
		await tabs()[1].trigger("keydown", { key: "End" });
		expect(w.props("modelValue")).toBe("archived");
		await tabs()[3].trigger("keydown", { key: "ArrowRight" });
		expect(w.props("modelValue")).toBe("open");
		await tabs()[0].trigger("keydown", { key: "ArrowLeft" });
		expect(w.props("modelValue")).toBe("archived");
		await tabs()[2].trigger("click");
		expect(w.props("modelValue")).toBe("closed");
		w.unmount();
	});

	it("renders the panel slot for the active tab", () => {
		const w = mount(EcoTabs, {
			props: { items, modelValue: "scheduled" },
			slots: {
				"panel-scheduled": () => "Scheduled list",
				"panel-open": () => "Open list",
			},
		});
		const panel = w.get('[role="tabpanel"]');
		expect(panel.classes()).toContain("tabpanel");
		expect(panel.text()).toBe("Scheduled list");
	});
});

describe("EcoPagination", () => {
	it("says the range and the total, and elides with pg--gap", () => {
		const w = mount(EcoPagination, {
			props: { total: 187, page: 3, pageSize: 25, form: "bar" },
		});
		expect(w.classes()).toEqual(
			expect.arrayContaining(["pager", "pager--bar"]),
		);
		expect(w.get(".pager__c").text()).toBe("51–75 of 187");
		expect(w.get(".pg.on").text()).toBe("3");
		expect(w.get(".pg.on").attributes("aria-current")).toBe("page");
		// 8 pages: everything fits in seven slots? No — 8 > 7, so a gap appears.
		expect(w.findAll(".pg--gap").length).toBeGreaterThan(0);
		expect(w.findAll("button.pg").length).toBeLessThanOrEqual(9); // ≤7 slots + prev/next
	});

	it("changes page with the buttons and disables prev at the start", async () => {
		const w = mount(EcoPagination, {
			props: {
				total: 44,
				page: 1,
				pageSize: 12,
				"onUpdate:page": (v: number) => w.setProps({ page: v }),
			},
		});
		expect(w.get(".pager__c").text()).toBe("1–12 of 44");
		const prev = w.get('[aria-label="Previous page"]');
		expect(prev.attributes("disabled")).toBeDefined();
		await w.get('[aria-label="Next page"]').trigger("click");
		expect(w.props("page")).toBe(2);
		expect(w.get(".pager__c").text()).toBe("13–24 of 44");
		const four = w.findAll("button.pg").find((b) => b.text() === "4")!;
		await four.trigger("click");
		expect(w.props("page")).toBe(4);
		expect(w.get(".pager__c").text()).toBe("37–44 of 44");
		expect(
			w.get('[aria-label="Next page"]').attributes("disabled"),
		).toBeDefined();
	});

	it("keeps the reader's first row when the page size changes", async () => {
		const w = mount(EcoPagination, {
			props: {
				total: 187,
				page: 3,
				pageSize: 25,
				pageSizes: [10, 25, 50, 100],
				"onUpdate:page": (v: number) => w.setProps({ page: v }),
				"onUpdate:pageSize": (v: number) => w.setProps({ pageSize: v }),
			},
		});
		await w.get("select.pgsel").setValue("10");
		expect(w.props("pageSize")).toBe(10);
		expect(w.props("page")).toBe(6); // row 51 is on page 6 of 10-row pages
		expect(w.get(".pager__c").text()).toBe("51–60 of 187");
	});

	it("compact form shows the position", () => {
		const w = mount(EcoPagination, {
			props: { total: 187, page: 3, pageSize: 25, form: "compact" },
		});
		expect(w.get(".pager__c").text()).toBe("Page 3 of 8");
	});
});

describe("EcoMenu", () => {
	it("opens from its trigger and closes on Escape, returning focus", async () => {
		const Host = defineComponent({
			setup() {
				const open = ref(false);
				return () =>
					h(
						EcoMenu,
						{
							open: open.value,
							"onUpdate:open": (v: boolean) => (open.value = v),
							items: [
								{ label: "Profile" },
								{ label: "Settings" },
								{ type: "separator" },
								{ label: "Sign out" },
							],
						},
						{
							trigger: ({
								attrs,
							}: {
								attrs: Record<string, unknown>;
							}) =>
								h(
									"button",
									{
										...attrs,
										class: "trigger",
										type: "button",
									},
									"Account",
								),
						},
					);
			},
		});
		const w = mount(Host, { attachTo: document.body });
		const menu = () => w.get('[role="menu"]');
		expect(menu().classes()).not.toContain("is-open");
		await w.get(".trigger").trigger("click");
		await flush();
		expect(menu().classes()).toContain("is-open");
		expect(w.get(".trigger").attributes("aria-expanded")).toBe("true");
		expect(w.findAll('[role="menuitem"]')).toHaveLength(3);
		expect(w.find(".menu__sep").exists()).toBe(true);
		expect(document.activeElement).toBe(w.findAll(".menu__opt")[0].element);

		await menu().trigger("keydown", { key: "ArrowDown" });
		expect(document.activeElement).toBe(w.findAll(".menu__opt")[1].element);

		await menu().trigger("keydown", { key: "Escape" });
		expect(menu().classes()).not.toContain("is-open");
		expect(document.activeElement).toBe(w.get(".trigger").element);
		w.unmount();
	});

	it("toggles checkbox entries without closing", async () => {
		const w = mount(EcoMenu, {
			props: {
				open: true,
				checked: ["starred"],
				"onUpdate:checked": (v: (string | number)[]) =>
					w.setProps({ checked: v }),
				items: [
					{ type: "checkbox", label: "Starred", value: "starred" },
					{ type: "checkbox", label: "Replied", value: "replied" },
				] as EcoMenuItem[],
			},
		});
		const opts = w.findAll('[role="menuitemcheckbox"]');
		expect(opts[0].classes()).toContain("on");
		expect(opts[0].find(".check").exists()).toBe(true);
		await opts[1].trigger("click");
		expect(w.props("checked")).toEqual(["starred", "replied"]);
		expect(w.props("open")).toBe(true);
	});
});

describe("EcoDialog", () => {
	afterEach(() => {
		document.body.innerHTML = "";
	});

	it("divides the header from the body once the body scrolls, and resets on reopen", async () => {
		const w = mount(EcoDialog, {
			props: { open: true, title: "New assessment" },
			slots: { default: "<p>Long form</p>" },
			attachTo: document.body,
		});
		await nextTick();
		const head = document.querySelector(".dlg__h")!;
		const body = document.querySelector(".dlg__body") as HTMLElement;
		expect(head.classList.contains("is-scrolled")).toBe(false);
		body.scrollTop = 80;
		body.dispatchEvent(new Event("scroll"));
		await nextTick();
		expect(head.classList.contains("is-scrolled")).toBe(true);
		body.scrollTop = 0;
		body.dispatchEvent(new Event("scroll"));
		await nextTick();
		expect(head.classList.contains("is-scrolled")).toBe(false);
		body.scrollTop = 80;
		body.dispatchEvent(new Event("scroll"));
		await w.setProps({ open: false });
		await w.setProps({ open: true });
		await nextTick();
		expect(document.querySelector(".dlg__h")!.classList.contains("is-scrolled")).toBe(false);
		w.unmount();
	});

	it("follows v-model:open, renders dlg + dlgscrim in body, and closes on Escape", async () => {
		const w = mount(EcoDialog, {
			props: {
				open: false,
				title: "Delete “Cold storage”?",
				subtitle: "Everything routed here stops on save.",
				danger: true,
				confirmLabel: "Delete destination",
				"onUpdate:open": (v: boolean) => w.setProps({ open: v }),
			},
			attachTo: document.body,
		});
		expect(document.querySelector(".dlg")).toBeNull();
		await w.setProps({ open: true });
		await flush();
		const dlg = document.querySelector(".dlg") as HTMLElement;
		expect(dlg).not.toBeNull();
		expect(dlg.classList.contains("is-open")).toBe(true);
		expect(document.querySelector(".dlgscrim.is-open")).not.toBeNull();
		expect(dlg.getAttribute("role")).toBe("dialog");
		expect(dlg.getAttribute("aria-modal")).toBe("true");
		expect(
			document.getElementById(dlg.getAttribute("aria-labelledby")!)!
				.textContent,
		).toBe("Delete “Cold storage”?");
		// The subtitle (what is lost) is read with the title, not only when reached.
		expect(
			document.getElementById(dlg.getAttribute("aria-describedby")!)!
				.textContent,
		).toBe("Everything routed here stops on save.");
		expect(
			dlg
				.querySelector(".dlg__f.dlg__f--end .btn--danger")!
				.textContent!.trim(),
		).toBe("Delete destination");
		expect(document.body.style.overflow).toBe("hidden");

		document.dispatchEvent(
			new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
		);
		await flush();
		expect(w.props("open")).toBe(false);
		expect(dlg.classList.contains("is-open")).toBe(false);
		expect(document.body.style.overflow).toBe("");
		w.unmount();
	});

	it("is an alertdialog with alert, and has no description without a subtitle", async () => {
		const w = mount(EcoDialog, {
			props: { open: true, title: "Leave without saving?", alert: true, confirmLabel: "Leave" },
			attachTo: document.body,
		});
		await flush();
		const dlg = document.querySelector(".dlg") as HTMLElement;
		expect(dlg.getAttribute("role")).toBe("alertdialog");
		expect(dlg.hasAttribute("aria-describedby")).toBe(false);
		w.unmount();
	});

	it("emits confirm from the last footer button", async () => {
		const onConfirm = vi.fn();
		const w = mount(EcoDialog, {
			props: {
				open: true,
				title: "Add a destination",
				confirmLabel: "Add destination",
				onConfirm,
			},
			slots: { default: () => "Body" },
			attachTo: document.body,
		});
		await flush();
		const buttons =
			document.querySelectorAll<HTMLButtonElement>(".dlg__f .btn");
		buttons[buttons.length - 1].click();
		expect(onConfirm).toHaveBeenCalledOnce();
		w.unmount();
	});

	it("confirmLoading: the commit is busy and every way out is held", async () => {
		const onConfirm = vi.fn();
		const onClose = vi.fn();
		const w = mount(EcoDialog, {
			props: {
				open: true,
				title: "Delete “Cold storage”?",
				danger: true,
				confirmLabel: "Delete destination",
				confirmLoading: true,
				onConfirm,
				onClose,
				"onUpdate:open": (v: boolean) => w.setProps({ open: v }),
			},
			attachTo: document.body,
		});
		await flush();
		const commit = document.querySelector<HTMLButtonElement>(".dlg__f .btn--danger")!;
		expect(commit.classList.contains("is-loading")).toBe(true);
		expect(commit.getAttribute("aria-busy")).toBe("true");
		expect(commit.querySelector(".spinner")).not.toBeNull();
		expect(commit.textContent!.trim()).toBe("Delete destination");
		commit.click();
		expect(onConfirm).not.toHaveBeenCalled();

		expect(document.querySelector<HTMLButtonElement>(".dlg__f .btn--tertiary")!.disabled).toBe(true);
		expect(document.querySelector<HTMLButtonElement>(".dlg__x")!.disabled).toBe(true);
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
		document.querySelector<HTMLElement>(".dlgscrim")!.click();
		await flush();
		expect(w.props("open")).toBe(true);
		expect(onClose).not.toHaveBeenCalled();

		await w.setProps({ confirmLoading: false });
		expect(commit.classList.contains("is-loading")).toBe(false);
		commit.click();
		expect(onConfirm).toHaveBeenCalledOnce();
		w.unmount();
	});

	it("closable=false: no ×, Escape and the scrim do nothing, the footer still closes it", async () => {
		const onClose = vi.fn();
		const w = mount(EcoDialog, {
			props: {
				open: true,
				title: "Before you continue",
				closable: false,
				onClose,
				"onUpdate:open": (v: boolean) => w.setProps({ open: v }),
			},
			slots: {
				default: () => "Review the policies.",
				footer: ({ close }: { close: () => void }) =>
					h("button", { class: "btn btn--primary", type: "button", onClick: close }, "Continue"),
			},
			attachTo: document.body,
		});
		await flush();
		expect(document.querySelector(".dlg__x")).toBeNull();
		// Initial focus lands on the footer's own button, the only way on.
		expect(document.activeElement?.textContent).toBe("Continue");

		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
		document.querySelector<HTMLElement>(".dlgscrim")!.click();
		await flush();
		expect(w.props("open")).toBe(true);
		expect(onClose).not.toHaveBeenCalled();
		expect(document.querySelector(".dlg.is-open")).not.toBeNull();

		document.querySelector<HTMLButtonElement>(".dlg__f .btn--primary")!.click();
		await flush();
		expect(w.props("open")).toBe(false);
		expect(onClose).toHaveBeenCalledOnce();
		w.unmount();
	});

	it("keeps the × by default", async () => {
		const w = mount(EcoDialog, { props: { open: true, title: "Add a destination" }, attachTo: document.body });
		await flush();
		expect(document.querySelector(".dlg__x")!.getAttribute("aria-label")).toBe("Close");
		w.unmount();
	});
});

describe("EcoComposeModal", () => {
	afterEach(() => {
		document.body.innerHTML = "";
	});

	it("sendLoading: Send is busy and the window cannot be closed", async () => {
		const onSend = vi.fn();
		const w = mount(EcoComposeModal, {
			props: {
				open: true,
				to: "grace.kim@example.com",
				body: "Thanks for the update.",
				sendLoading: true,
				onSend,
				"onUpdate:open": (v: boolean) => w.setProps({ open: v }),
			},
			attachTo: document.body,
		});
		await flush();
		const send = document.querySelector<HTMLButtonElement>(".cfoot .btn--primary")!;
		expect(send.classList.contains("is-loading")).toBe(true);
		expect(send.getAttribute("aria-busy")).toBe("true");
		expect(send.querySelector(".spinner")).not.toBeNull();
		expect(send.querySelector(".ri-send-plane-line")).toBeNull();
		send.click();
		expect(onSend).not.toHaveBeenCalled();
		expect(document.querySelector<HTMLButtonElement>(".cmodal__x")!.disabled).toBe(true);
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
		await flush();
		expect(w.props("open")).toBe(true);

		await w.setProps({ sendLoading: false });
		send.click();
		expect(onSend).toHaveBeenCalledOnce();
		w.unmount();
	});
});

describe("EcoSpinner", () => {
	it("is a status named by a hidden label, with a size and an optional caption", () => {
		const w = mount(EcoSpinner, {
			props: { size: "lg", caption: "Recalculating totals…" },
		});
		expect(w.attributes("role")).toBe("status");
		expect(w.classes()).toEqual(expect.arrayContaining(["spinner", "spinner--lg"]));
		expect(w.get(".spinner__ring").attributes("aria-hidden")).toBe("true");
		expect(w.get(".sr").text()).toBe("Loading");
		expect(w.get(".spinner__cap").text()).toBe("Recalculating totals…");
		expect(mount(EcoSpinner).classes()).toContain("spinner--md");
	});

	it("renders nothing when not spinning, and decoratively with an empty label", () => {
		expect(mount(EcoSpinner, { props: { spinning: false } }).find(".spinner").exists()).toBe(false);
		const d = mount(EcoSpinner, { props: { label: "" } });
		expect(d.attributes("aria-hidden")).toBe("true");
		expect(d.attributes("role")).toBeUndefined();
		expect(d.find(".sr").exists()).toBe(false);
	});

	it("wraps content: it stays rendered, busy and inert under a mask with the spinner", async () => {
		const w = mount(EcoSpinner, {
			props: { label: "Loading invoices" },
			slots: { default: () => h("button", { class: "inner", type: "button" }, "Pay invoice") },
		});
		expect(w.classes()).toEqual(expect.arrayContaining(["spinwrap", "is-spinning"]));
		const content = w.get(".spinwrap__c");
		expect(content.attributes("aria-busy")).toBe("true");
		expect(content.attributes("inert")).toBeDefined();
		expect(content.find("button.inner").exists()).toBe(true);
		const status = w.get('.spinwrap__mask [role="status"]');
		expect(status.classes()).toContain("spinner");
		expect(status.text()).toBe("Loading invoices");

		await w.setProps({ spinning: false });
		expect(w.classes()).not.toContain("is-spinning");
		expect(w.find(".spinwrap__mask").exists()).toBe(false);
		expect(w.get(".spinwrap__c").attributes("aria-busy")).toBeUndefined();
		expect(w.get(".spinwrap__c").attributes("inert")).toBeUndefined();
		expect(w.find("button.inner").exists()).toBe(true);
	});
});

describe("useConfirm", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		document.body.innerHTML = "";
	});

	const host = () => mount(EcoConfirmHost, { attachTo: document.body });
	const q = <T extends Element = HTMLButtonElement>(sel: string) => document.querySelector<T>(sel)!;
	const escape = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

	it("asks with a body-less dialog and resolves true on confirm", async () => {
		const w = host();
		const ok = useConfirm()({
			title: "Delete this report?",
			text: "It disappears for everyone. This cannot be undone.",
			confirmLabel: "Delete report",
			cancelLabel: "Keep it",
			danger: true,
		});
		await flush();
		const dlg = q<HTMLElement>(".dlg.is-open");
		expect(dlg.querySelector(".dlg__t")!.textContent).toBe("Delete this report?");
		expect(dlg.querySelector(".dlg__s")!.textContent).toBe("It disappears for everyone. This cannot be undone.");
		expect(dlg.querySelector(".dlg__body")).toBeNull();
		// A confirmation interrupts for a decision, and its consequence is read out as it opens.
		expect(dlg.getAttribute("role")).toBe("alertdialog");
		expect(document.getElementById(dlg.getAttribute("aria-describedby")!)!.textContent).toBe(
			"It disappears for everyone. This cannot be undone.",
		);
		const buttons = dlg.querySelectorAll<HTMLButtonElement>(".dlg__f .btn");
		expect(buttons[0].textContent!.trim()).toBe("Keep it");
		expect(buttons[1].classList.contains("btn--danger")).toBe(true);
		expect(buttons[1].textContent!.trim()).toBe("Delete report");
		buttons[1].click();
		await expect(ok).resolves.toBe(true);
		await flush();
		expect(document.querySelector(".dlg.is-open")).toBeNull();
		w.unmount();
	});

	it.each([
		["Cancel", () => q(".dlg__f .btn--tertiary").click()],
		["×", () => q(".dlg__x").click()],
		["Escape", escape],
		["the scrim", () => q<HTMLElement>(".dlgscrim").click()],
	])("resolves false on %s", async (_route, act) => {
		const w = host();
		const ok = useConfirm()({ title: "Archive 12 requests?", confirmLabel: "Archive requests" });
		await flush();
		expect(q(".dlg__f .btn--tertiary").textContent!.trim()).toBe("Cancel");
		act();
		await expect(ok).resolves.toBe(false);
		w.unmount();
	});

	it("runs an async onConfirm with the commit loading and the dialog held, then resolves true", async () => {
		const w = host();
		let done!: () => void;
		const onConfirm = vi.fn(() => new Promise<void>((r) => (done = r)));
		let result: boolean | undefined;
		void useConfirm()({ title: "Delete this report?", confirmLabel: "Delete report", danger: true, onConfirm }).then(
			(v) => (result = v),
		);
		await flush();
		const commit = q(".dlg__f .btn--danger");
		commit.click();
		await flush();
		expect(onConfirm).toHaveBeenCalledOnce();
		expect(commit.classList.contains("is-loading")).toBe(true);
		expect(commit.getAttribute("aria-busy")).toBe("true");

		commit.click();
		escape();
		q<HTMLElement>(".dlgscrim").click();
		await flush();
		expect(onConfirm).toHaveBeenCalledOnce();
		expect(result).toBeUndefined();
		expect(document.querySelector(".dlg.is-open")).not.toBeNull();

		done();
		await flush();
		expect(result).toBe(true);
		expect(document.querySelector(".dlg.is-open")).toBeNull();
		w.unmount();
	});

	it("keeps the dialog open when onConfirm throws, so the user can retry", async () => {
		const w = host();
		const onConfirm = vi.fn().mockRejectedValueOnce(new Error("503")).mockResolvedValueOnce(undefined);
		const ok = useConfirm()({ title: "Revoke access?", confirmLabel: "Revoke access", onConfirm });
		await flush();
		const commit = q(".dlg__f .btn--primary");
		commit.click();
		await flush();
		expect(onConfirm).toHaveBeenCalledTimes(1);
		expect(commit.classList.contains("is-loading")).toBe(false);
		expect(document.querySelector(".dlg.is-open")).not.toBeNull();

		commit.click();
		await expect(ok).resolves.toBe(true);
		expect(onConfirm).toHaveBeenCalledTimes(2);
		w.unmount();
	});

	it("after a failed onConfirm, Cancel resolves false", async () => {
		const w = host();
		const onConfirm = vi.fn().mockRejectedValue(new Error("503"));
		const ok = useConfirm()({ title: "Revoke access?", confirmLabel: "Revoke access", onConfirm });
		await flush();
		q(".dlg__f .btn--primary").click();
		await flush();
		expect(q(".dlg__f .btn--tertiary").disabled).toBe(false);
		q(".dlg__f .btn--tertiary").click();
		await expect(ok).resolves.toBe(false);
		w.unmount();
	});

	it("shows queued questions one at a time", async () => {
		const w = host();
		const confirm = useConfirm();
		const first = confirm({ title: "Archive 12 requests?", confirmLabel: "Archive requests" });
		const second = confirm({ title: "Notify the requesters?", confirmLabel: "Send 12 emails" });
		await flush();
		expect(document.querySelectorAll(".dlg")).toHaveLength(1);
		expect(q(".dlg__t").textContent).toBe("Archive 12 requests?");
		q(".dlg__f .btn--primary").click();
		await expect(first).resolves.toBe(true);
		await new Promise((r) => setTimeout(r, 400));
		await flush();
		expect(q(".dlg.is-open .dlg__t").textContent).toBe("Notify the requesters?");
		q(".dlg__f .btn--tertiary").click();
		await expect(second).resolves.toBe(false);
		w.unmount();
	});

	it("resolves what is still pending false when the host unmounts", async () => {
		const w = host();
		const ok = useConfirm()({ title: "Archive 12 requests?", confirmLabel: "Archive requests" });
		await flush();
		w.unmount();
		await expect(ok).resolves.toBe(false);
	});

	it("without a host, logs one console error and resolves false", async () => {
		vi.resetModules();
		const { useConfirm: fresh } = await import("../src/lib/components/feedback/useConfirm");
		const error = vi.spyOn(console, "error").mockImplementation(() => {});
		await expect(fresh()({ title: "Delete this report?", confirmLabel: "Delete report" })).resolves.toBe(false);
		await expect(fresh()({ title: "Delete this report?", confirmLabel: "Delete report" })).resolves.toBe(false);
		expect(error).toHaveBeenCalledOnce();
		expect(String(error.mock.calls[0][0])).toContain("Mount <EcoConfirmHost /> once near the app root");
	});

	it("resolves false on the server, without asking", async () => {
		const error = vi.spyOn(console, "error").mockImplementation(() => {});
		const confirm = useConfirm();
		vi.stubGlobal("document", undefined);
		const ok = confirm({ title: "Delete this report?", confirmLabel: "Delete report" });
		vi.unstubAllGlobals();
		await expect(ok).resolves.toBe(false);
		expect(error).not.toHaveBeenCalled();
	});
});

describe("useToast", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});
	afterEach(() => {
		useToast().clear();
		vi.runAllTimers();
		vi.useRealTimers();
		document.body.innerHTML = "";
	});

	it("pushes toasts with the tone's fixed icon and dismisses them", async () => {
		const w = mount(EcoToaster, { attachTo: document.body });
		const toast = useToast();
		const id = toast.success("Destination added", {
			description: "Primary cluster is receiving traffic.",
			duration: 0,
		});
		toast.danger("Rotation failed", { action: "View log", duration: 0 });
		await nextTick();
		expect(toast.toasts).toHaveLength(2);
		const els = document.querySelectorAll(".toasts .toast");
		expect(els).toHaveLength(2);
		// The persistent list announces; the toasts inside it are not nested live regions.
		expect(document.querySelector(".toasts")!.getAttribute("aria-live")).toBe("polite");
		els.forEach((el) => expect(el.hasAttribute("role")).toBe(false));
		const ok = document.querySelector(".toast--success")!;
		expect(
			ok
				.querySelector(".toast__ico")!
				.classList.contains("ri-checkbox-circle-line"),
		).toBe(true);
		expect(ok.querySelector(".toast__t")!.textContent).toBe(
			"Destination added",
		);
		expect(
			document
				.querySelector(".toast--danger .toast__ico")!
				.classList.contains("ri-close-circle-line"),
		).toBe(true);

		toast.dismiss(id);
		await nextTick();
		expect(toast.toasts.find((t) => t.id === id)?.leaving).toBe(true);
		vi.advanceTimersByTime(400);
		await nextTick();
		expect(toast.toasts).toHaveLength(1);
		expect(document.querySelectorAll(".toasts .toast")).toHaveLength(1);
		w.unmount();
	});

	it("auto-dismisses after its duration", async () => {
		const toast = useToast();
		toast.info("Export queued", { duration: 1000 });
		expect(toast.toasts).toHaveLength(1);
		vi.advanceTimersByTime(1000);
		expect(toast.toasts[0].leaving).toBe(true);
		vi.advanceTimersByTime(400);
		expect(toast.toasts).toHaveLength(0);
	});
});

describe("EcoTooltip", () => {
	afterEach(() => {
		vi.useRealTimers();
		document.body.innerHTML = "";
	});

	const mountTip = (props: Record<string, unknown> = {}) =>
		mount(EcoTooltip, {
			props: { text: "Copy link", ...props },
			slots: {
				default: () =>
					h("button", { type: "button", class: "iconbtn", "aria-label": "Copy", "aria-describedby": "own-hint" }),
			},
			attachTo: document.body,
		});

	it("renders a role=tooltip bubble and points the trigger's aria-describedby at it", async () => {
		const w = mountTip({ placement: "bottom" });
		await nextTick();
		const bubble = w.get('[role="tooltip"]');
		expect(bubble.classes()).toEqual(expect.arrayContaining(["tip__b", "tip__b--bottom"]));
		expect(bubble.text()).toBe("Copy link");
		const id = bubble.attributes("id")!;
		expect(id).toBeTruthy();
		const btn = w.get("button");
		expect(btn.attributes("aria-describedby")!.split(" ")).toEqual(["own-hint", id]);

		await w.setProps({ disabled: true });
		await nextTick();
		expect(w.find('[role="tooltip"]').exists()).toBe(false);
		expect(btn.attributes("aria-describedby")).toBe("own-hint");

		await w.setProps({ disabled: false });
		await nextTick();
		expect(btn.attributes("aria-describedby")).toContain(id);
		w.unmount();
	});

	it("opens on hover after the delay and closes on mouseleave", async () => {
		vi.useFakeTimers();
		const w = mountTip();
		await nextTick();
		await w.trigger("mouseenter");
		vi.advanceTimersByTime(399);
		await nextTick();
		expect(w.classes()).not.toContain("is-open");
		vi.advanceTimersByTime(1);
		await nextTick();
		expect(w.classes()).toContain("is-open");
		await w.trigger("mouseleave");
		expect(w.classes()).not.toContain("is-open");

		// Leaving before the delay cancels it.
		await w.trigger("mouseenter");
		vi.advanceTimersByTime(200);
		await w.trigger("mouseleave");
		vi.advanceTimersByTime(400);
		await nextTick();
		expect(w.classes()).not.toContain("is-open");
		w.unmount();
	});

	it("opens at once on keyboard focus, and Escape and blur close it", async () => {
		const outside = document.createElement("button");
		document.body.appendChild(outside);
		const w = mountTip();
		await nextTick();
		const btn = w.get("button").element as HTMLButtonElement;
		btn.focus();
		await nextTick();
		expect(w.classes()).toContain("is-open");

		const onDocKey = vi.fn();
		document.addEventListener("keydown", onDocKey);
		btn.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
		await nextTick();
		expect(w.classes()).not.toContain("is-open");
		// Consumed: a surrounding dialog does not also close.
		expect(onDocKey).not.toHaveBeenCalled();
		document.removeEventListener("keydown", onDocKey);

		btn.blur();
		btn.focus();
		await nextTick();
		expect(w.classes()).toContain("is-open");
		outside.focus();
		await nextTick();
		expect(w.classes()).not.toContain("is-open");
		w.unmount();
	});

	it("takes rich content from the content slot", async () => {
		const w = mount(EcoTooltip, {
			slots: {
				default: () => h("button", { type: "button" }, "Save"),
				content: () => h("span", ["Save ", h("kbd", "⌘S")]),
			},
			attachTo: document.body,
		});
		await nextTick();
		expect(w.get(".tip__b kbd").text()).toBe("⌘S");
		expect(w.get(".tip__b").classes()).toContain("tip__b--top");
		w.unmount();
	});
});

describe("EcoNotice", () => {
	it("keeps the warning look by default and colours other tones with their own icon", async () => {
		const w = mount(EcoNotice, { props: { title: "Limit reached.", text: "Resets at 9:00." } });
		expect(w.classes()).toEqual(["notice"]);
		expect(w.attributes("role")).toBe("status");
		expect(w.find("i.notice__i").classes()).toContain("ri-information-line");
		expect(w.find(".notice__x").exists()).toBe(false);

		await w.setProps({ tone: "success" });
		expect(w.classes()).toContain("notice--success");
		expect(w.find("i.notice__i").classes()).toContain("ri-checkbox-circle-line");
		await w.setProps({ tone: "danger" });
		expect(w.classes()).toContain("notice--danger");
		expect(w.find("i.notice__i").classes()).toContain("ri-close-circle-line");
		await w.setProps({ tone: "info", icon: "lightbulb-line" });
		expect(w.classes()).toContain("notice--info");
		expect(w.find("i.notice__i").classes()).toContain("ri-lightbulb-line");
	});

	it("emits dismiss from its × button and action from its link", async () => {
		const w = mount(EcoNotice, {
			props: { text: "Imported 120 students.", tone: "success", action: "Undo", dismissible: true, dismissLabel: "Hide" },
		});
		const x = w.get("button.notice__x");
		expect(x.classes()).toEqual(expect.arrayContaining(["iconbtn", "iconbtn--sm"]));
		expect(x.attributes("aria-label")).toBe("Hide");
		expect(x.attributes("type")).toBe("button");
		await x.trigger("click");
		expect(w.emitted("dismiss")).toHaveLength(1);
		await w.get(".notice__a .link").trigger("click");
		expect(w.emitted("action")).toHaveLength(1);
		expect(w.emitted("dismiss")).toHaveLength(1);
		expect(mount(EcoNotice, { props: { dismissible: true } }).get(".notice__x").attributes("aria-label")).toBe("Dismiss");
	});
});

describe("EcoDrawer", () => {
	afterEach(() => {
		document.body.innerHTML = "";
	});

	it("sets --drawer-w from width (px for numbers) and leaves the default alone", async () => {
		const w = mount(EcoDrawer, {
			props: { open: true, title: "Student", width: 560 },
			attachTo: document.body,
		});
		await flush();
		const drawer = document.querySelector(".drawer") as HTMLElement;
		expect(drawer.style.getPropertyValue("--drawer-w")).toBe("560px");
		await w.setProps({ width: "40rem" });
		expect(drawer.style.getPropertyValue("--drawer-w")).toBe("40rem");
		await w.setProps({ width: undefined });
		expect(drawer.style.getPropertyValue("--drawer-w")).toBe("");
		w.unmount();
	});

	describe("focus", () => {
		const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
		const sheet = document.createElement("style");
		const page = document.createElement("div");
		const opener = () => page.querySelector("button") as HTMLButtonElement;
		const drawer = () => document.querySelector(".drawer") as HTMLElement;
		const shownAndFocused = () => vi.waitFor(() => {
			expect(drawer().classList).toContain("is-open");
			expect(drawer().contains(document.activeElement)).toBe(true);
		});
		const press = (key: string, init: KeyboardEventInit = {}) => {
			const e = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
			(document.activeElement ?? document.body).dispatchEvent(e);
			return e;
		};

		beforeEach(() => {
			// The shipped visibility of a closed and an open drawer. A browser ignores focus() on
			// anything hidden that way; jsdom does not, so the test does it for it.
			sheet.textContent = [...css.matchAll(/^(\.drawer(?:\.is-open)?)\{[^}]*[;{\s]visibility:(\w+)/gm)]
				.map(([, selector, visibility]) => `${selector}{visibility:${visibility}}`)
				.join("\n");
			expect(sheet.textContent).toContain(".drawer.is-open{visibility:visible}");
			document.head.append(sheet);
			page.innerHTML = '<button type="button">Report a bug</button><input aria-label="Behind">';
			document.body.append(page);
			const focus = HTMLElement.prototype.focus;
			vi.spyOn(HTMLElement.prototype, "focus").mockImplementation(function (this: HTMLElement, o?: FocusOptions) {
				if (getComputedStyle(this).visibility !== "hidden") focus.call(this, o);
			});
			opener().focus();
		});
		afterEach(() => {
			vi.restoreAllMocks();
			sheet.remove();
		});

		const open = (slot: () => unknown) => {
			const w = mount(EcoDrawer, {
				props: { open: true, title: "Report a bug", "onUpdate:open": (v: boolean | undefined) => w.setProps({ open: v }) },
				slots: { default: slot },
				attachTo: document.body,
			});
			return w;
		};

		it("moves to the first control of the body, though the drawer is hidden until it slides in", async () => {
			const w = open(() => [h("input", { id: "first" }), h("button", { id: "last" }, "Send")]);
			await shownAndFocused();
			expect(document.activeElement?.id).toBe("first");
			w.unmount();
		});

		it("lands on × when there is nothing else to focus", async () => {
			const w = open(() => h("p", "Only text."));
			await shownAndFocused();
			expect(document.activeElement?.getAttribute("aria-label")).toBe("Close");
			w.unmount();
		});

		it("stays inside on Tab and Shift+Tab, and returns to the opener on Escape", async () => {
			const w = open(() => [h("input", { id: "first" }), h("button", { id: "last" }, "Send")]);
			await shownAndFocused();
			const close = drawer().querySelector(".drawer__head .iconbtn") as HTMLElement;
			(drawer().querySelector("#last") as HTMLElement).focus();
			expect(press("Tab").defaultPrevented).toBe(true);
			expect(document.activeElement).toBe(close);
			expect(press("Tab", { shiftKey: true }).defaultPrevented).toBe(true);
			expect(document.activeElement?.id).toBe("last");
			press("Escape");
			await nextTick();
			expect(document.activeElement).toBe(opener());
			w.unmount();
		});

		it("leaves focus alone when it is closed again before it has slid in", async () => {
			const w = open(() => h("input", { id: "first" }));
			await nextTick();
			await w.setProps({ open: false });
			await flush();
			expect(document.activeElement).toBe(opener());
			w.unmount();
		});

		describe("with a thread whose composer locks", () => {
			const locked = ref(false);
			const openThread = () => open(() => h(EcoThread, { name: "Ask Campus", disabled: locked.value, pending: locked.value }));
			const box = () => drawer().querySelector("textarea") as HTMLTextAreaElement;
			const lock = async (on: boolean) => {
				locked.value = on;
				await nextTick();
				// A browser drops focus from a control as it is disabled; jsdom does not.
				if (on && document.activeElement === box()) box().blur();
				await nextTick();
			};
			beforeEach(() => {
				locked.value = false;
			});

			it("gives focus back to the message box on unlock", async () => {
				const w = openThread();
				await shownAndFocused();
				box().focus();
				await lock(true);
				expect(document.activeElement).toBe(document.body);
				await lock(false);
				expect(document.activeElement).toBe(box());
				w.unmount();
			});

			it("keeps Tab inside during the lock, and leaves focus where Tab put it", async () => {
				const w = openThread();
				await shownAndFocused();
				box().focus();
				await lock(true);
				expect(press("Tab").defaultPrevented).toBe(true);
				const close = drawer().querySelector(".drawer__head .iconbtn");
				expect(document.activeElement).toBe(close);
				await lock(false);
				expect(document.activeElement).toBe(close);
				w.unmount();
			});

			it("moves focus into a drawer that opens locked, and unlocking does not move it again", async () => {
				locked.value = true;
				const w = openThread();
				await shownAndFocused();
				const at = document.activeElement;
				expect(at).not.toBe(box());
				await lock(false);
				expect(document.activeElement).toBe(at);
				w.unmount();
			});

			it("does not pull focus back into a drawer closed during the lock", async () => {
				const w = openThread();
				await shownAndFocused();
				box().focus();
				await lock(true);
				press("Escape");
				await nextTick();
				expect(document.activeElement).toBe(opener());
				await lock(false);
				expect(document.activeElement).toBe(opener());
				w.unmount();
			});
		});

		it("does not take focus from a dialog opened over it at the same moment", async () => {
			const w = open(() => h("input", { id: "first" }));
			const d = mount(EcoDialog, { props: { open: true, title: "Discard?", confirmLabel: "Discard" }, attachTo: document.body });
			await flush();
			expect(document.querySelector(".dlg")?.contains(document.activeElement)).toBe(true);
			d.unmount();
			w.unmount();
		});
	});
});

describe("feedback fixes (1.2.1)", () => {
	const items = [
		{ id: "1", title: "Kiara replied", unread: true },
		{ id: "2", title: "Build finished" },
	];

	it("EcoNotifications with v-model:open moves focus into the panel", async () => {
		const { default: EcoNotifications } = await import("../src/lib/components/feedback/EcoNotifications.vue");
		const Host = defineComponent({
			setup() {
				const open = ref(false);
				return () => h(EcoNotifications, { items, open: open.value, "onUpdate:open": (v: boolean) => (open.value = v) });
			},
		});
		const w = mount(Host, { attachTo: document.body });
		const bell = w.get("button.iconbtn");
		(bell.element as HTMLElement).focus();
		await bell.trigger("click");
		await flush();
		expect(w.find(".notif").classes()).toContain("is-open");
		expect(document.activeElement?.classList.contains("nrow")).toBe(true);
		w.unmount();
	});

	it("EcoNotifications: the unread marker is a named image, not a labelled span", async () => {
		const { default: EcoNotifications } = await import("../src/lib/components/feedback/EcoNotifications.vue");
		const w = mount(EcoNotifications, { props: { items } });
		const dot = w.get(".nrow__unread");
		expect(dot.attributes("role")).toBe("img");
		expect(dot.attributes("aria-label")).toBe("Unread");
	});

	it("EcoNotifications: Escape returns focus to a #trigger slot's button", async () => {
		const { default: EcoNotifications } = await import("../src/lib/components/feedback/EcoNotifications.vue");
		const w = mount(EcoNotifications, {
			props: { items },
			slots: {
				trigger: ({ attrs }: { attrs: Record<string, unknown> }) => h("button", { class: "mine", type: "button", ...attrs }, "Alerts"),
			},
			attachTo: document.body,
		});
		const mine = w.get("button.mine");
		(mine.element as HTMLElement).focus();
		await mine.trigger("click");
		await flush();
		expect(document.activeElement?.classList.contains("nrow")).toBe(true);
		await w.get(".notif").trigger("keydown", { key: "Escape" });
		await flush();
		expect(w.find(".notif").classes()).not.toContain("is-open");
		expect(document.activeElement).toBe(mine.element);
		w.unmount();
	});

	it("EcoMenu: no aria-labelledby to a missing trigger; the trigger names it when present", () => {
		const menuItems: EcoMenuItem[] = [{ label: "Rename" }];
		const bare = mount(EcoMenu, { props: { items: menuItems } });
		const id = bare.get('[role="menu"]').attributes("aria-labelledby");
		expect(id).toBeUndefined();
		const withTrigger = mount(EcoMenu, {
			props: { items: menuItems },
			slots: { trigger: ({ attrs }: { attrs: Record<string, unknown> }) => h("button", { type: "button", ...attrs }, "More") },
		});
		const ref = withTrigger.get('[role="menu"]').attributes("aria-labelledby")!;
		expect(withTrigger.get("button").attributes("id")).toBe(ref);
		const named = mount(EcoMenu, { props: { items: menuItems, label: "Row actions" } });
		expect(named.get('[role="menu"]').attributes("aria-label")).toBe("Row actions");
		expect(named.get('[role="menu"]').attributes("aria-labelledby")).toBeUndefined();
	});
});

describe("EcoMenu: foot, empty menu and second line", () => {
	const trigger = ({ attrs }: { attrs: Record<string, unknown> }) => h("button", { ...attrs, class: "t", type: "button" }, "Conversations");
	const foot = () => [h("button", { class: "f1", type: "button" }, "Older"), h("button", { class: "f2", type: "button", disabled: true }, "Newer")];
	const open = async (items: EcoMenuItem[], slots = {}) => {
		const w = mount(EcoMenu, { props: { items }, slots: { trigger, ...slots }, attachTo: document.body });
		await w.get(".t").trigger("click");
		await nextTick();
		return w;
	};
	const key = async (k: string) => {
		const e = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true });
		document.activeElement!.dispatchEvent(e);
		await nextTick();
		return e;
	};
	const at = () => document.activeElement!.className;
	afterEach(() => (document.body.innerHTML = ""));

	it("the arrow keys and End reach the foot's enabled controls after the entries, and wrap", async () => {
		await open([{ label: "One" }, { label: "Two" }], { foot });
		expect(at()).toBe("menu__opt");
		await key("End");
		expect(at()).toBe("f1");
		await key("ArrowDown");
		expect(document.activeElement!.textContent).toBe("One");
		await key("ArrowUp");
		expect(at()).toBe("f1");
	});

	it("ArrowUp on the trigger still opens at the last entry, not in the foot", async () => {
		const w = mount(EcoMenu, { props: { items: [{ label: "One" }, { label: "Two" }] }, slots: { trigger, foot }, attachTo: document.body });
		await w.get(".t").trigger("keydown", { key: "ArrowUp" });
		await nextTick();
		expect(document.activeElement!.textContent).toBe("Two");
	});

	it("with no entries it opens on the foot, and without a foot the trigger keeps the focus", async () => {
		await open([], { foot });
		expect(at()).toBe("f1");
		document.body.innerHTML = "";
		await open([]);
		expect(at()).toBe("t");
	});

	it("Escape on the trigger closes an open menu with no entries, and not the drawer around it", async () => {
		const w = mount(EcoDrawer, {
			props: { open: true, title: "Ask" },
			slots: { default: () => h(EcoMenu, { items: [] }, { trigger, default: () => h("p", { class: "menu__empty" }, "No conversations yet.") }) },
			attachTo: document.body,
		});
		await nextTick();
		const t = document.querySelector<HTMLElement>(".t")!;
		t.focus();
		t.click();
		await nextTick();
		expect(t.getAttribute("aria-expanded")).toBe("true");
		expect((await key("Escape")).defaultPrevented).toBe(true);
		expect(t.getAttribute("aria-expanded")).toBe("false");
		expect(document.activeElement).toBe(t);
		expect(w.emitted("update:open")).toBeUndefined();
		// Closed, the menu leaves Escape to the drawer.
		await key("Escape");
		expect(w.emitted("update:open")).toEqual([[false]]);
		w.unmount();
	});

	it.each(["item", "checkbox", "radio"] as const)("a %s entry with a hint has a second line; without one its markup is as before", async (type) => {
		const w = await open([{ type, label: "Midterm average", value: "t1", hint: "Today, 9:41 AM" }, { type, label: "Attendance", value: "t2" }]);
		const [two, one] = w.findAll(".menu__opt");
		expect(two.get(".menu__two > .lbl").text()).toBe("Midterm average");
		expect(two.get(".menu__two > .lbl + .menu__hint").text()).toBe("Today, 9:41 AM");
		expect(one.find(".menu__two, .menu__hint").exists()).toBe(false);
		expect(one.text()).toBe("Attendance");
	});
});
