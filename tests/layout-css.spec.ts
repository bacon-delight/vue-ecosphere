import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { EcoComposeModal, EcoComposer, EcoSplitButton, EcoThread } from "../src/lib";

const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
const rule = (selector: string) => css.match(new RegExp("(?:^|\\})\\s*" + selector.replace(/[.-]/g, "\\$&") + "\\{([^}]*)\\}", "m"))?.[1] ?? "";

describe("work area gutters", () => {
	it("gives every work-area container the right gutter the shell leaves out", () => {
		// .work pads only its left edge, so its children carry the right one.
		expect(rule(".work")).toContain("padding-left:var(--page-x)");
		expect(rule(".work__top")).toMatch(/padding:22px var\(--page-x\) 0 0/);
		expect(rule(".page")).toMatch(/padding:22px var\(--page-x\) 64px 0/);
	});
});

describe("topbar styles", () => {
	it("floats inset and island bars as glass without a drop shadow, and spaces free-form work", () => {
		expect(rule(".topbar--inset,.topbar--island")).toContain("position:sticky");
		const lifted = rule(".topbar--inset.is-lifted::before,.topbar--island.is-lifted::before");
		expect(lifted).toContain("backdrop-filter:blur(18px)");
		expect(lifted).toContain("box-shadow:inset 0 1px 0");
		expect(rule(".topbar--none")).toContain("display:none");
		// With no topbar the account menu sits at the bottom of the sidebar: nothing clips it, and it opens upward.
		expect(rule(".sidebar__user")).not.toContain("overflow:hidden");
		expect(rule(".sidebar__me .menu")).toMatch(/top:auto;bottom:calc\(100% \+ 8px\)/);
		expect(rule(".sidebar__me .menu.is-open")).toContain("transform:none");
		expect(css).toMatch(/\.work:not\(:has\(> :is\(\.work__top,\.split,\.listpane,\.page,\.mast\)\)\)\{padding-top:22px/);
	});
});

describe("task row title", () => {
	it("shrinks and wraps in a narrow column, so the actions stay clear of it", () => {
		// The title kept its one-line width (flex:0 0 auto) and ran under the row's buttons.
		const title = rule(".taskrow__t");
		expect(title).toContain("flex:0 1 auto");
		expect(title).toContain("min-width:0");
		expect(title).toContain("overflow-wrap:anywhere");
		// Its column can shrink, and the actions never do.
		expect(rule(".taskrow__b")).toContain("min-width:0");
		expect(rule(".taskrow__top")).toContain("min-width:0");
		expect(rule(".taskrow__act")).toContain("flex:0 0 auto");
	});
});

describe("select menu width", () => {
	it("grows to fit its options, never narrower than the field, never past 360px or the screen", () => {
		// A field-wide menu cut long labels short (a currency code squeezed by its name).
		const select = rule(".menu--select");
		expect(select).toContain("width:max-content");
		expect(select).toContain("min-width:max(100%,180px)");
		expect(select).toContain("max-width:min(360px,calc(100vw - 20px))");
	});
});

describe("segmented control width", () => {
	it("hugs its options in a flex column or a grid, instead of stretching into an empty track", () => {
		expect(rule(".seg")).toContain("width:fit-content");
		expect(rule(".seg")).toContain("max-width:100%");
	});
});

describe("thread note", () => {
	it("raises the avatar by the note's measured height, on top of its usual offset", () => {
		expect(css).toContain(".bubble .avatar{flex:0 0 auto;margin-bottom:22px}");
		expect(css).toContain(".bubble__b{display:flex;flex-direction:column;gap:5px;min-width:0}");
		expect(css).toContain(".bubble:has(.bubble__note) .avatar{margin-bottom:calc(22px + 5px + var(--note-h,0px))}");
	});
});

describe("thread pending bubble", () => {
	it("takes no room while its live region is empty, without leaving the accessibility tree", () => {
		expect(rule(".thread__live")).toBe("display:flex;flex-direction:column");
		// Out of the flex flow, so `.chat` adds no gap for it. `display:none` would silence the region.
		expect(css).toContain(".thread__live:empty{position:absolute}");
	});

	it("shows its avatar: the rule outranks the one hiding avatars inside a burst", () => {
		expect(css).toContain(".bubble:not(.bubble--last) .avatar{visibility:hidden}");
		expect(css).toContain(".bubble.bubble--pending .avatar{visibility:visible;margin-bottom:0}");
	});
});

describe("split button shape", () => {
	/* The selectors of every rule that squares a button's right corners or drops its right border. */
	const flat = [...css.matchAll(/^(\.split-btn [^{]*)\{([^}]*)\}/gm)]
		.filter(([, , body]) => /border-radius:var\(--r-pill\) 0 0 var\(--r-pill\)|border-right:0/.test(body))
		.map(([, selector]) => selector);
	// jsdom matches :disabled, so each state is checked on an enabled and a disabled button.
	const squared = (btn: Element) => flat.filter((s) => btn.matches(s)).length;

	it("squares the right side of the button only where a chevron joins it", () => {
		expect(flat).toHaveLength(2);
		const split = mount(EcoSplitButton, { props: { label: "Send", menuLabel: "Schedule send" } });
		expect(squared(split.get(".btn").element)).toBe(1);
		const off = mount(EcoSplitButton, { props: { label: "Send", menuLabel: "Schedule send", disabled: true } });
		expect(squared(off.get(".btn").element)).toBe(2);
	});

	it("keeps Send a full pill in a composer that cannot schedule", () => {
		for (const modelValue of ["", "Hello"]) {
			const w = mount(EcoComposer, { props: { modelValue, schedulable: false } });
			expect(w.find(".split-btn__c").exists()).toBe(false);
			expect(squared(w.get(".split-btn .btn").element)).toBe(0);
			expect(squared(mount(EcoComposer, { props: { modelValue } }).get(".split-btn .btn").element)).toBeGreaterThan(0);
		}
		const m = mount(EcoComposeModal, { props: { open: true, schedulable: false }, global: { stubs: { teleport: true } } });
		expect(squared(m.get(".split-btn .btn").element)).toBe(0);
		m.unmount();
	});

	it("keeps Send a full pill at the end of the bar when attach is hidden too, locked or not", () => {
		for (const disabled of [false, true]) {
			const w = mount(EcoComposer, { props: { modelValue: "Hello", attachable: false, schedulable: false, disabled } });
			expect(w.findAll(".comp__bar button")).toHaveLength(1);
			expect(squared(w.get(".split-btn .btn").element)).toBe(0);
		}
		expect(rule(".comp__bar .split-btn")).toBe("margin-left:auto");
	});
});

describe("thread edges", () => {
	it("draws the same line on both sides of a thread, over the composer and at every width", () => {
		const selector = ".split.is-open > .detail:only-child";
		const detail = mount(EcoThread, { props: { name: "Kiara" } }).get(".detail").element;
		expect(detail.matches(selector)).toBe(true);
		const body = css.split(`\n${selector}{`)[1]?.split("}")[0] ?? "";
		// A border, not an inset shadow: the composer's own background would cover a shadow.
		expect(body).toContain("border:solid var(--border);border-width:0 1px");
		expect(body).toContain("box-shadow:none");
		// In the app shell the pane sits between the list and the profile, and keeps its one divider.
		const shell = document.createElement("div");
		shell.innerHTML = '<div class="split is-open"><div class="listpane"></div><section class="detail"></section></div>';
		expect(shell.querySelector(".detail")!.matches(selector)).toBe(false);
	});

	it("keeps them with a noted message first and last, a pending reply at the end and a locked composer", () => {
		const noted = { text: "71.4%", note: "Based on: Marks" };
		const w = mount(EcoThread, {
			props: { name: "Ask Campus", messages: [noted, { text: "And now?", mine: true }, noted], pending: true, disabled: true, noAttach: true },
		});
		const detail = w.get(".detail").element;
		expect(detail.matches(".split.is-open > .detail:only-child")).toBe(true);
		// Everything new stays in the pane, inside the edges.
		for (const part of [".bubble__note", ".thread__live", ".chatbox"]) expect(detail.contains(w.get(part).element)).toBe(true);
	});
});

describe("thread rich content", () => {
	it("uses the pane's width, and keeps the avatar beside the text whatever follows it", () => {
		expect(css).toContain(".bubble--rich{align-self:stretch;align-items:flex-start;max-width:none}");
		// Outranks `.bubble:has(.bubble__note) .avatar` by coming later at the same specificity.
		expect(css.indexOf(".bubble.bubble--rich .avatar{margin-bottom:0}")).toBeGreaterThan(css.indexOf(".bubble:has(.bubble__note) .avatar"));
	});
	it("a thread alone in its pane can be narrower than 400px; a detail beside a list still cannot", () => {
		const selector = ".split.is-open > .detail:only-child > .detail__in";
		expect(css).toContain(`${selector}{min-width:0}`);
		expect(mount(EcoThread, { props: { name: "A" } }).get(".detail__in").element.matches(selector)).toBe(true);
		const shell = document.createElement("div");
		shell.innerHTML = '<div class="split is-open"><div class="listpane"></div><section class="detail"><div class="detail__in"></div></section></div>';
		expect(shell.querySelector(".detail__in")!.matches(selector)).toBe(false);
	});
});

describe("choice prompt on a phone", () => {
	it("puts Send under the field when the two do not fit", () => {
		expect(rule(".choice__form")).toContain("flex-wrap:wrap");
		expect(css).toContain(".choice__form .input{flex:1 1 calc(var(--sp-40) * 4);min-width:0}");
	});
});

describe("menu foot on a narrow screen", () => {
	const foot = (cls: string, html: string) => {
		const el = document.createElement("div");
		el.className = cls;
		el.innerHTML = html;
		return el;
	};

	it("wraps to a second row when its content does not fit", () => {
		expect(css.split("/* ── 1.20.1 fixes ── */")[1]).toContain(".menu__foot{flex-wrap:wrap}");
		// The gap between the rows is the foot's own.
		expect(rule(".menu__foot")).toContain("gap:10px");
	});

	it("keeps a split foot's later items at the end side, on their own row too", () => {
		const selector = ".menu__foot--split > * + *";
		expect(css).toContain(`${selector}{margin-inline-start:auto}`);
		const [first, second] = foot("menu__foot menu__foot--split", "<button></button><button></button>").children;
		expect(first.matches(selector)).toBe(false);
		expect(second.matches(selector)).toBe(true);
	});

	it("still cuts a long line beside a button, instead of pushing the button down", () => {
		const selector = ".menu__foot > .menu__who-h";
		expect(css).toContain(`${selector}{flex:1 1 0;min-width:0;max-width:max-content}`);
		expect(css).toContain(".menu__foot .menu__who-h{white-space:nowrap}");
		expect(foot("menu__foot", '<span class="menu__who-h"></span>').firstElementChild!.matches(selector)).toBe(true);
	});
});

describe("menu foot that fitted", () => {
	const fixes = () => css.split("/* ── 1.20.1 fixes ── */")[1];
	const pair = ".menu__foot:not(.menu__foot--split) > .btn--tertiary:first-child + .btn--tertiary:last-child";
	const last = (cls: string, html: string) => {
		const el = document.createElement("div");
		el.className = cls;
		el.innerHTML = html;
		return el.lastElementChild!;
	};
	const tertiary = '<button class="btn btn--tertiary"></button>';

	it("keeps the gap of a split foot", () => {
		expect(fixes()).not.toContain("column-gap");
		expect(fixes()).not.toContain(".menu__foot--split > .menu__who-h");
	});

	it("lets two tertiary buttons alone in a plain foot reach into its end padding, and nothing else", () => {
		expect(css).toContain(`${pair}{margin-inline-end:calc(-1 * var(--sp-6))}`);
		expect(fixes().match(/margin-inline-end/g)).toHaveLength(1);
		expect(last("menu__foot", tertiary + tertiary).matches(pair)).toBe(true);
		for (const [cls, html] of [
			["menu__foot menu__foot--split", tertiary + tertiary],
			["menu__foot", tertiary + tertiary + tertiary],
			["menu__foot", '<span class="menu__who-h"></span><button class="link"></button>'],
			["menu__foot", tertiary + '<button class="btn btn--secondary"></button>'],
		])
			expect(last(cls, html).matches(pair)).toBe(false);
	});

	it("still wraps a caption's own text beside a button, instead of pushing the button down", () => {
		const selector = ".menu__foot > .caption";
		expect(css).toContain(`${selector}{flex:1 1 0;max-width:max-content}`);
		expect(last("menu__foot", '<span class="caption"></span>').matches(selector)).toBe(true);
	});

	it("never shrinks a caption below its longest word, so it cannot print over a button", () => {
		const caption = last("menu__foot", '<span class="caption"></span>');
		const shrunk = [...fixes().matchAll(/([^{}\/]+)\{[^}]*min-width:0[^}]*\}/g)].map((m) => m[1].trim());
		expect(shrunk).toContain(".menu__foot > .menu__who-h");
		expect(shrunk.filter((selector) => caption.matches(selector))).toEqual([]);
	});
});

describe("text with no place to break", () => {
	const fixes = () => css.split("/* ── 1.20.1 fixes ── */")[1];
	const selectors = () => fixes().match(/([^{}/]+)\{overflow-wrap:anywhere\}/)?.[1].trim().split(",") ?? [];
	const card = () => {
		const el = document.createElement("div");
		el.innerHTML = '<div class="card__head"><p class="card-title"></p><p class="card__sub"></p></div><div class="card__foot"><div><p class="caption"></p></div></div><div class="legend"><span class="legend__label"></span></div>';
		return el;
	};
	it.each([".card-title", ".card__sub", ".card__foot .caption", ".legend__label"])("%s breaks anywhere rather than leave its box", (selector) => {
		expect(selectors()).toContain(selector);
		expect(card().querySelector(selector)).not.toBeNull();
	});
});
