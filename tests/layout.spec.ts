import { describe, expect, it, afterEach, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { EcoAppShell, EcoDivider, EcoHero, EcoNavItem, EcoThread, EcoTimetable } from "../src/lib/components/layout";

afterEach(() => {
	document.body.removeAttribute("data-rail");
});

describe("EcoAppShell", () => {
	it("toggles body[data-rail] from v-model:rail and cleans up on unmount", async () => {
		const rail = ref(false);
		const Host = defineComponent({
			setup: () => () =>
				h(EcoAppShell, {
					brand: "Ecosphere",
					brandSuffix: "Campus",
					rail: rail.value,
					"onUpdate:rail": (v: boolean) => (rail.value = v),
				}),
		});
		const w = mount(Host, { attachTo: document.body });
		expect(document.body.hasAttribute("data-rail")).toBe(false);
		expect(w.find(".brand__t").text()).toBe("E");
		expect(w.find(".brand__w em").text()).toBe("Campus");

		await w.find(".railbtn").trigger("click");
		expect(rail.value).toBe(true);
		expect(document.body.hasAttribute("data-rail")).toBe(true);
		expect(w.find(".sidebar").classes()).toContain("is-rail");
		expect(w.find(".railbtn").attributes("aria-expanded")).toBe("false");

		w.unmount();
		expect(document.body.hasAttribute("data-rail")).toBe(false);
	});

	it("opens the drawer from the burger and closes it on Escape and scrim click", async () => {
		const w = mount(EcoAppShell, { attachTo: document.body, props: { where: "Requests" } });
		expect(w.find(".topbar__where").text()).toBe("Requests");
		await w.find(".topbar__burger").trigger("click");
		expect(w.find(".sidebar").classes()).toContain("is-open");
		expect(w.find(".scrim").classes()).toContain("is-open");
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
		await w.vm.$nextTick();
		expect(w.find(".sidebar").classes()).not.toContain("is-open");
		await w.find(".topbar__burger").trigger("click");
		await w.find(".scrim").trigger("click");
		expect(w.find(".sidebar").classes()).not.toContain("is-open");
		w.unmount();
	});
	it("puts #banner across the whole page area, above the topbar and outside the work area", () => {
		const w = mount(EcoAppShell, {
			slots: { banner: '<div class="notice">Signed in as support</div>', default: "<p>Content</p>" },
		});
		const main = w.find(".main");
		const banner = main.find(".main__banner");
		expect(banner.exists()).toBe(true);
		expect(banner.text()).toBe("Signed in as support");
		expect(main.element.firstElementChild).toBe(banner.element);
		expect(w.find(".work .main__banner").exists()).toBe(false);

		const bare = mount(EcoAppShell, { slots: { default: "<p>Content</p>" } });
		expect(bare.find(".main__banner").exists()).toBe(false);
	});

	it("renders the work area as the main landmark, or a div when the slot brings its own", () => {
		const w = mount(EcoAppShell, { slots: { default: "<p>Content</p>" } });
		expect(w.find("main.work").exists()).toBe(true);
		expect(w.find("main.work p").text()).toBe("Content");
		expect(w.findAll("main")).toHaveLength(1);

		const d = mount(EcoAppShell, { props: { contentTag: "div" }, slots: { default: "<main>Own</main>" } });
		expect(d.find("div.work").exists()).toBe(true);
		expect(d.findAll("main")).toHaveLength(1);
	});

	it("floats the inset topbar by default, keeps static on request, and puts #user at its end", () => {
		const w = mount(EcoAppShell, { slots: { user: '<button class="avatar">AJ</button>' } });
		expect(w.find(".topbar").classes()).toEqual(["topbar", "topbar--inset"]);
		const s = mount(EcoAppShell, { props: { topbarStyle: "static" } });
		expect(s.find(".topbar").classes()).toEqual(["topbar"]);
		expect(w.find(".topbar .avatar").exists()).toBe(true);
		expect(w.find(".sidebar__me").exists()).toBe(false);
	});

	it("lifts a floating topbar once the page scrolls, and auto-hides it while scrolling down", async () => {
		const raf = window.requestAnimationFrame;
		window.requestAnimationFrame = ((cb: FrameRequestCallback) => (cb(0), 0)) as typeof raf;
		const scroller = document.createElement("div");
		document.body.appendChild(scroller);
		const w = mount(EcoAppShell, { attachTo: document.body, props: { topbarStyle: "island", topbarAutoHide: true, scroller } });
		const bar = () => w.find(".topbar").classes();
		expect(bar()).toContain("topbar--island");
		expect(bar()).not.toContain("is-lifted");
		const scrollTo = async (y: number) => {
			scroller.scrollTop = y;
			scroller.dispatchEvent(new Event("scroll"));
			await w.vm.$nextTick();
		};
		await scrollTo(40);
		expect(bar()).toContain("is-lifted");
		expect(bar()).not.toContain("is-hidden");
		await scrollTo(400);
		expect(bar()).toContain("is-hidden");
		await scrollTo(380);
		expect(bar()).not.toContain("is-hidden");
		await w.setProps({ topbarAutoHide: false });
		await scrollTo(900);
		expect(bar()).not.toContain("is-hidden");
		await scrollTo(0);
		expect(bar()).not.toContain("is-lifted");
		w.unmount();
		scroller.remove();
		window.requestAnimationFrame = raf;
	});

	it("with topbarStyle none moves #user into the sidebar foot beside the rail button", () => {
		const w = mount(EcoAppShell, { props: { topbarStyle: "none" }, slots: { user: '<button class="avatar">AJ</button>' } });
		expect(w.find(".topbar").classes()).toContain("topbar--none");
		expect(w.find(".topbar .avatar").exists()).toBe(false);
		expect(w.find(".sidebar__me .sidebar__user .avatar").exists()).toBe(true);
		expect(w.find(".sidebar__me + .railbtn").exists()).toBe(false);
		expect(w.findAll(".railbtn")).toHaveLength(1);
		expect(w.find(".sidebar__me .railbtn").exists()).toBe(true);
	});

	it("userPlacement puts #user in the sidebar foot, the topbar, or follows topbarStyle (auto)", () => {
		const slots = { user: '<button class="avatar">AJ</button>' };
		const where = (props: Record<string, unknown>) => {
			const w = mount(EcoAppShell, { props, slots });
			return { sidebar: w.find(".sidebar__me .sidebar__user .avatar").exists(), topbar: w.find(".topbar .avatar").exists(), rail: w.findAll(".sidebar .railbtn").length, w };
		};
		// auto (the default): the foot only with topbarStyle none.
		expect(where({})).toMatchObject({ sidebar: false, topbar: true, rail: 1 });
		expect(where({ userPlacement: "auto" })).toMatchObject({ sidebar: false, topbar: true });
		expect(where({ topbarStyle: "none" })).toMatchObject({ sidebar: true, topbar: false, rail: 1 });
		// sidebar: always the foot beside the rail button, never the topbar, whatever the style.
		for (const topbarStyle of ["inset", "island", "static", "none"]) {
			const r = where({ userPlacement: "sidebar", topbarStyle });
			expect(r).toMatchObject({ sidebar: true, topbar: false, rail: 1 });
			expect(r.w.find(".sidebar__me .railbtn").exists()).toBe(true);
		}
		// topbar: always the topbar.
		expect(where({ userPlacement: "topbar" })).toMatchObject({ sidebar: false, topbar: true });
		expect(where({ userPlacement: "topbar", topbarStyle: "none" })).toMatchObject({ sidebar: false, topbar: true });
		// Without a #user slot the foot keeps the rail button alone.
		const bare = mount(EcoAppShell, { props: { userPlacement: "sidebar" } });
		expect(bare.find(".sidebar__me").exists()).toBe(false);
		expect(bare.findAll(".sidebar .railbtn")).toHaveLength(1);
	});
});

describe("EcoNavItem", () => {
	it("marks the active item with is-active and aria-current", () => {
		const w = mount(EcoNavItem, { props: { label: "Requests", icon: "mail-line", href: "/requests", active: true, count: 4 } });
		const a = w.find("a.nav-item");
		expect(a.classes()).toContain("is-active");
		expect(a.attributes("aria-current")).toBe("page");
		expect(a.attributes("data-label")).toBe("Requests");
		expect(w.find(".nav-item__label").text()).toBe("Requests");
		expect(w.find(".nav-item__n").text()).toBe("4");
		expect(w.find("i.ri-mail-line").attributes("aria-hidden")).toBe("true");
	});

	it("leaves an inactive item without aria-current", () => {
		const w = mount(EcoNavItem, { props: { label: "Search", href: "/search" } });
		expect(w.find("a").classes()).not.toContain("is-active");
		expect(w.find("a").attributes("aria-current")).toBeUndefined();
	});

	it("falls back to a plain link when `to` is set but vue-router is absent", () => {
		const w = mount(EcoNavItem, { props: { label: "Dashboard", to: "/dashboard" } });
		expect(w.find("a").attributes("href")).toBe("/dashboard");
	});
});

describe("EcoHero", () => {
	it("renders the highlighted part of the line in .hi", () => {
		const w = mount(EcoHero, {
			props: { eyebrow: "Saturday, 8 August", count: 14, unit: "requests", line: "are waiting on", highlight: "an owner" },
		});
		expect(w.find(".hero__n").text()).toBe("14");
		expect(w.find(".hero__unit").text()).toBe("requests");
		expect(w.find(".hero__line .hi").text()).toBe("an owner");
		expect(w.find(".hero__line").text()).toBe("are waiting on an owner");
		expect(w.find(".panel").exists()).toBe(false);
	});
});

/** What 1.15.3 rendered for the props in "renders exactly as before", captured before the change. */
const DEFAULT_THREAD_HTML = `<div class="split is-open" style="display: grid; grid-template-columns: minmax(0px, 1fr);">
  <section class="detail" aria-label="Conversation">
    <div class="detail__in">
      <div class="th__head"><span class="avatar" aria-hidden="true">KC</span>
        <div class="th__b">
          <p class="th__n"><span>Kiara Casmer</span></p>
          <p class="th__h">Designer</p>
        </div>
        <div class="th__acts"><button class="iconbtn iconbtn--sm" type="button" data-tip="Record details" aria-label="Record details"><i class="ri-user-line" aria-hidden="true"></i></button><button class="iconbtn iconbtn--sm" type="button" data-tip="Close" aria-label="Close conversation"><i class="ri-close-line" aria-hidden="true"></i></button></div>
      </div>
      <div class="th__scroll" style="padding: 0px;">
        <div class="chat"><span class="chat__day">Today</span>
          <article class="bubble bubble--last"><span class="avatar avatar--sm" aria-hidden="true">KC</span>
            <div class="bubble__b">
              <p class="bubble__t">Hey</p>
              <p class="bubble__meta"><span class="bubble__who">Kiara</span><span>9:41 AM</span></p>
            </div>
          </article>
          <article class="bubble bubble--me bubble--last"><span class="avatar avatar--sm" aria-hidden="true">Me</span>
            <div class="bubble__b">
              <p class="bubble__t">Yes.</p>
              <p class="bubble__meta"><span class="bubble__who">You</span><span>9:44 AM</span></p>
            </div>
          </article>
        </div>
      </div>
      <div class="chatbox"><button class="iconbtn iconbtn--sm" type="button" data-tip="Attach a file" aria-label="Attach a file" style="margin-bottom: 2px;"><i class="ri-attachment-2" aria-hidden="true"></i></button><textarea class="chatbox__in" rows="1" aria-label="Message Kiara" placeholder="Message Kiara"></textarea><button class="chatbox__send" type="button" aria-label="Send" disabled=""><i class="ri-send-plane-2-fill" aria-hidden="true"></i></button>
      </div>
    </div>
  </section>
</div>`;

describe("EcoThread", () => {
	it("groups bursts and sits inside .split.is-open", () => {
		const w = mount(EcoThread, {
			props: {
				name: "Kiara Casmer",
				messages: [
					{ day: "Today" },
					{ text: "Hey", time: "9:41 AM" },
					{ text: "Yes.", mine: true, time: "9:44 AM" },
					{ text: "Can we rotate them?", mine: true, time: "9:44 AM" },
				],
			},
		});
		expect(w.find(".split.is-open .detail").exists()).toBe(true);
		const b = w.findAll(".bubble");
		expect(b[0].classes()).toEqual(expect.arrayContaining(["bubble--last"]));
		expect(b[1].classes()).toContain("bubble--me");
		expect(b[1].classes()).not.toContain("bubble--last");
		expect(b[2].classes()).toEqual(expect.arrayContaining(["bubble--me", "bubble--cont", "bubble--last"]));
		expect(w.find(".chatbox__in").attributes("placeholder")).toBe("Message Kiara");
		expect(w.find(".chatbox__send").attributes("disabled")).toBeDefined();
	});
	it("shows a note under a message", () => {
		const w = mount(EcoThread, { props: { name: "Ask Campus", messages: [{ text: "71.4%", note: "Based on: Marks · Class 2-B" }] } });
		expect(w.find(".bubble__b .bubble__t + .bubble__note").text()).toBe("Based on: Marks · Class 2-B");
	});

	it("takes initials from letters and digits, as EcoAvatar does, on noted and pending bubbles too", () => {
		const of = (name: string) => {
			const w = mount(EcoThread, { props: { name, messages: [{ text: "71.4%", note: "Based on: Marks" }], pending: true } });
			const all = w.findAll(".avatar").map((a) => a.text());
			expect(all).toHaveLength(3); // The header, the noted message and the pending reply.
			expect(new Set(all).size).toBe(1);
			return all[0];
		};
		expect(of("Ask Campus")).toBe("AC");
		expect(of("(North) Riverside")).toBe("NR");
		expect(of("R & D desk")).toBe("RD");
		expect(of("élan Vital")).toBe("ÉV");
		expect(of("—")).toBe("");
	});

	it("shows a pending reply on the other side, announced politely", () => {
		const w = mount(EcoThread, { props: { name: "Ask Campus", messages: [{ text: "Hi", mine: true }], pending: "Reading marks" } });
		const live = w.find('.chat > .thread__live[role="status"][aria-live="polite"]');
		expect(live.exists()).toBe(true);
		expect(w.find(".chat").element.lastElementChild).toBe(live.element);
		const p = live.find("div.bubble--pending");
		expect(p.classes()).not.toContain("bubble--me");
		expect(p.attributes("role")).toBeUndefined();
		expect(p.attributes("aria-live")).toBeUndefined();
		expect(p.find(".bubble__t").text()).toBe("Reading marks");
		expect(p.findAll(".bubble__dot")).toHaveLength(3);
	});

	it("keeps an empty live region while pending is falsy, and fills that same one", async () => {
		const w = mount(EcoThread, { props: { name: "Ask Campus", pending: false } });
		const live = w.get(".thread__live").element;
		expect(live.children).toHaveLength(0);
		expect(live.textContent).toBe("");
		await w.setProps({ pending: true });
		expect(w.get(".thread__live").element).toBe(live);
		expect(w.get(".thread__live .bubble__t").text()).toBe("Working…");
		await w.setProps({ pending: false });
		expect(live.children).toHaveLength(0);
	});

	it("renders no live region when pending is not passed", () => {
		expect(mount(EcoThread, { props: { name: "Ask Campus" } }).find(".thread__live").exists()).toBe(false);
	});

	it("scrolls to the pending reply when it appears and when its text changes", async () => {
		const height = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(600);
		const w = mount(EcoThread, { props: { name: "Ask Campus" } });
		const list = w.get(".th__scroll").element;
		for (const pending of [true, "Reading marks"]) {
			list.scrollTop = 0;
			await w.setProps({ pending });
			await nextTick();
			expect(list.scrollTop).toBe(600);
		}
		height.mockRestore();
	});

	it("starts at the pending reply when it is mounted with one", () => {
		const height = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(600);
		expect(mount(EcoThread, { props: { name: "A", pending: "Reading marks" } }).get(".th__scroll").element.scrollTop).toBe(600);
		expect(mount(EcoThread, { props: { name: "A", pending: false } }).get(".th__scroll").element.scrollTop).toBe(0);
		height.mockRestore();
	});

	it("tells a noted bubble how tall its note is, and again when the note rewraps", () => {
		let resize = () => {};
		const disconnect = vi.fn();
		vi.stubGlobal(
			"ResizeObserver",
			class {
				constructor(private cb: () => void) {}
				observe(el: Element) {
					if (el.classList.contains("bubble__note")) resize = this.cb;
				}
				disconnect() {
					if (resize === this.cb) disconnect();
				}
			},
		);
		const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(17);
		const w = mount(EcoThread, { props: { name: "A", messages: [{ text: "t", note: "n" }, { text: "plain" }] } });
		const [noted, plain] = w.findAll<HTMLElement>("article.bubble");
		// The stylesheet's rule needs the variable on the bubble, above both the note and the avatar.
		expect(noted.element.style.getPropertyValue("--note-h")).toBe("17px");
		expect(plain.attributes("style")).toBeUndefined();
		height.mockReturnValue(52);
		resize();
		expect(noted.element.style.getPropertyValue("--note-h")).toBe("52px");
		w.unmount();
		expect(disconnect).toHaveBeenCalled();
		height.mockRestore();
		vi.unstubAllGlobals();
	});

	it("gives focus back to the message box on unlock when it was lost to the page", async () => {
		const w = mount(EcoThread, { props: { name: "A", disabled: false }, attachTo: document.body });
		const box = w.get("textarea").element;
		box.focus();
		await w.setProps({ disabled: true });
		box.blur(); // A browser drops focus from a disabled control; jsdom does not.
		await w.setProps({ disabled: false });
		await nextTick();
		expect(document.activeElement).toBe(box);
		w.unmount();
	});

	it("leaves focus where the person moved it during the lock", async () => {
		const other = document.body.appendChild(document.createElement("button"));
		const w = mount(EcoThread, { props: { name: "A", disabled: false }, attachTo: document.body });
		w.get("textarea").element.focus();
		await w.setProps({ disabled: true });
		other.focus();
		await w.setProps({ disabled: false });
		await nextTick();
		expect(document.activeElement).toBe(other);
		w.unmount();
		other.remove();
	});

	it("takes no focus on unlock when the message box did not have it", async () => {
		const w = mount(EcoThread, { props: { name: "A", disabled: false }, attachTo: document.body });
		const box = w.get("textarea").element;
		box.focus();
		await w.setProps({ disabled: true });
		box.blur();
		await w.setProps({ disabled: false });
		await nextTick();
		box.blur(); // Focus restored once; the next lock starts without it.
		await w.setProps({ disabled: true });
		await w.setProps({ disabled: false });
		await nextTick();
		expect(document.activeElement).toBe(document.body);
		w.unmount();
	});

	it("locks the composer", async () => {
		const w = mount(EcoThread, { props: { name: "Ask Campus", disabled: true, draft: "hello" } });
		const box = w.find("textarea");
		expect(box.attributes("disabled")).toBeDefined();
		expect(w.find('[aria-label="Attach a file"]').attributes("disabled")).toBeDefined();
		expect(w.find(".chatbox__send").attributes("disabled")).toBeDefined();
		await box.trigger("keydown", { key: "Enter" });
		// test-utils drops events on disabled elements, so reach the handler directly too.
		box.element.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
		expect(w.emitted("send")).toBeUndefined();
	});

	it("can hide the attach button", () => {
		expect(mount(EcoThread, { props: { name: "A", noAttach: true } }).find('[aria-label="Attach a file"]').exists()).toBe(false);
	});

	it("renders exactly as before without the new props", () => {
		const w = mount(EcoThread, {
			props: { name: "Kiara Casmer", hint: "Designer", messages: [{ day: "Today" }, { text: "Hey", time: "9:41 AM" }, { text: "Yes.", mine: true, time: "9:44 AM" }] },
		});
		// Vue's `<!--v-if-->` placeholders are not markup, and every new `v-if` adds one.
		expect(w.html().replace(/\n\s*<!--v-if-->/g, "")).toBe(DEFAULT_THREAD_HTML);
	});
});

describe("EcoTimetable", () => {
	it("positions events by time on 56px rows", () => {
		const w = mount(EcoTimetable, {
			props: {
				days: [{ label: "Mon", date: 14, today: true }],
				rows: [
					{ label: "P1 · 8:00", start: "8:00", end: "8:50" },
					{ label: "P2 · 8:50", start: "8:50", end: "9:40" },
					{ label: "10:30", start: "9:40", end: "10:00", break: true },
				],
				events: [
					{ day: 0, start: "8:50", end: "9:40", title: "English", subject: 3, crit: true },
					{ day: 0, start: "8:00", end: "9:40", title: "Double", subject: 1 },
				],
				now: { day: 0, time: "8:25" },
			},
		});
		const evts = w.findAll(".evt");
		expect(evts[0].attributes("style")).toContain("top: 58px");
		expect(evts[0].attributes("style")).toContain("height: 52px");
		expect(evts[0].classes()).toEqual(expect.arrayContaining(["subj3", "is-warn", "evt--crit"]));
		expect(evts[1].attributes("style")).toContain("height: 108px");
		expect(w.find(".ttbreak").attributes("style")).toContain("top: 114px");
		expect(w.find(".tt__now").attributes("style")).toContain("top: 28px");
	});
});

describe("EcoDivider", () => {
	it("is a plain hr without a label", () => {
		const w = mount(EcoDivider);
		expect(w.element.tagName).toBe("HR");
		expect(w.classes()).toEqual(["divider"]);
		expect(mount(EcoDivider, { props: { first: true } }).classes()).toContain("divider--first");
	});

	it("labels a separator rule, at the start by default or centred", async () => {
		const w = mount(EcoDivider, { props: { label: "Guardian details" } });
		expect(w.element.tagName).toBe("DIV");
		expect(w.attributes("role")).toBe("separator");
		expect(w.classes()).toEqual(expect.arrayContaining(["divider", "divider--label", "divider--start"]));
		const t = w.get(".divider__t");
		expect(t.text()).toBe("Guardian details");
		expect(w.attributes("aria-labelledby")).toBe(t.attributes("id"));
		await w.setProps({ align: "center", first: true });
		expect(w.classes()).toEqual(expect.arrayContaining(["divider--center", "divider--first"]));
		expect(w.classes()).not.toContain("divider--start");
	});

	it("takes the label from the default slot", () => {
		const w = mount(EcoDivider, { slots: { default: () => h("span", "Fees") } });
		expect(w.attributes("role")).toBe("separator");
		expect(w.get(".divider__t span").text()).toBe("Fees");
	});
});

describe("EcoAppShell drawer", () => {
	it("mounting with the drawer open moves focus into it and closes on Escape", async () => {
		const open = ref(true);
		const w = mount(
			defineComponent({
				setup: () => () =>
					h(EcoAppShell, { open: open.value, "onUpdate:open": (v: boolean) => (open.value = v) }, { nav: () => h("a", { href: "/x" }, "Inbox") }),
			}),
			{ attachTo: document.body },
		);
		await new Promise((r) => setTimeout(r, 0));
		expect(document.activeElement?.textContent).toBe("Inbox");
		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
		expect(open.value).toBe(false);
		w.unmount();
	});
});

describe("EcoThread rich content", () => {
	const rich = `<template #rich="{ message }"><b class="mine">{{ message.id }}</b></template>`;

	it("puts the slot under the text and above the note, only for messages marked rich", () => {
		const w = mount(EcoThread, {
			props: { name: "Ask Campus", messages: [{ id: "a", text: "Plain" }, { id: "b", text: "Top five", note: "Based on: Marks", rich: true }] },
			slots: { rich },
		});
		const [plain, full] = w.findAll(".bubble");
		expect(plain.classes()).not.toContain("bubble--rich");
		expect(plain.find(".bubble__rich").exists()).toBe(false);
		expect(full.classes()).toContain("bubble--rich");
		expect(full.get(".bubble__rich .mine").text()).toBe("b");
		expect([...full.get(".bubble__b").element.children].map((e) => e.className)).toEqual(["bubble__t", "bubble__rich", "bubble__note", "bubble__meta"]);
	});

	it("leaves out the text bubble of a rich message with no text, and only of a rich one", () => {
		const w = mount(EcoThread, { props: { name: "A", messages: [{ text: "", rich: true }, { text: "" }] }, slots: { rich } });
		expect(w.findAll(".bubble").map((b) => b.find(".bubble__t").exists())).toEqual([false, true]);
	});

	it.each([
		[80, 520], // the message starts 80px above the pane's top once scrolled to the end: back up to its start
		[-40, 600], // it fits: stay at the end
	])("shows a new rich message from its start when it is taller than the pane (%i)", async (above, expected) => {
		vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(600);
		vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
			return { top: this.classList.contains("bubble--rich") ? 100 - above : 100 } as DOMRect;
		});
		const w = mount(EcoThread, { props: { name: "A", messages: [{ text: "Q", mine: true }] }, slots: { rich } });
		await w.setProps({ messages: [{ text: "Q", mine: true }, { text: "T", rich: true }] });
		await nextTick();
		expect(w.get(".th__scroll").element.scrollTop).toBe(expected);
		vi.restoreAllMocks();
	});

	it("follows a rich message that grows after it is placed, until the person scrolls", async () => {
		let grow = () => {};
		const seen: Element[] = [];
		vi.stubGlobal("ResizeObserver", class {
			constructor(private cb: () => void) {}
			observe(el: Element) {
				seen.push(el);
				if (el.classList.contains("bubble--rich")) grow = this.cb;
			}
			disconnect() {}
		});
		const height = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(600);
		const w = mount(EcoThread, { props: { name: "A" }, slots: { rich: "<i />" } });
		await w.setProps({ messages: [{ text: "T", rich: true }] });
		await nextTick();
		const list = w.get(".th__scroll").element;
		expect(seen).toContain(w.get(".bubble--rich").element);
		height.mockReturnValue(713); // a chart measured its width
		grow();
		expect(list.scrollTop).toBe(713);
		list.scrollTop = 300; // the person reads further up
		height.mockReturnValue(800);
		grow();
		expect(list.scrollTop).toBe(300);
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it("stops following once another message is the newest, and on unmount", async () => {
		const stopped: Element[] = [];
		vi.stubGlobal("ResizeObserver", class {
			private el?: Element;
			observe(el: Element) {
				this.el = el;
			}
			disconnect() {
				if (this.el) stopped.push(this.el);
			}
		});
		const w = mount(EcoThread, { props: { name: "A" }, slots: { rich: "<i />" } });
		const send = async (messages: { id: string; text: string; rich?: boolean }[]) => {
			await w.setProps({ messages });
			await nextTick();
			return w.findAll(".bubble--rich").at(-1)?.element;
		};
		const first = await send([{ id: "a", text: "T", rich: true }]);
		// Same length, so the thread does not scroll, but the followed message is gone.
		await send([{ id: "b", text: "Plain" }]);
		expect(stopped).toContain(first);
		const second = await send([{ id: "b", text: "Plain" }, { id: "c", text: "T", rich: true }]);
		w.unmount();
		expect(stopped).toContain(second);
		vi.unstubAllGlobals();
	});
});
