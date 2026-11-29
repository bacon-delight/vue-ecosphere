import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import { mount } from "@vue/test-utils";
import {
	type EcoMenuItem,
	EcoDialog,
	EcoMenu,
	EcoPagination,
	EcoTabs,
	EcoToaster,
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
