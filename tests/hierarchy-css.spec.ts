import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { h } from "vue";
import { EcoCard, EcoTimetable } from "../src/lib/components/layout";
import { EcoDataTable, EcoStat, EcoTable } from "../src/lib/components/data";
import { EcoEmptyState } from "../src/lib/components/display";

// The stylesheet, applied to the test document, so computed styles follow the real cascade.
const css = readFileSync(resolve(process.cwd(), "src/lib/styles/ecosphere.css"), "utf8");
const rule = (selector: string) => css.match(new RegExp("(?:^|\\})\\s*" + selector.replace(/[.-]/g, "\\$&") + "\\{([^}]*)\\}", "m"))?.[1] ?? "";

let sheet: HTMLStyleElement;
beforeAll(() => {
	sheet = document.createElement("style");
	sheet.textContent = css;
	document.head.append(sheet);
});
afterAll(() => sheet.remove());

const mounted: VueWrapper[] = [];
afterEach(() => mounted.splice(0).forEach((w) => w.unmount()));
const attach = <W extends VueWrapper>(w: W): W => (mounted.push(w), w);

const style = (el: Element) => getComputedStyle(el);
const padding = (el: Element) => {
	const s = style(el);
	return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].join(" ");
};

describe("EcoCard head", () => {
	it("spaces an eyebrow from the title under it", () => {
		// Both had margin 0, so the uppercase eyebrow sat on the title.
		const w = attach(mount(EcoCard, { props: { eyebrow: "Platform", title: "Running cost" }, attachTo: document.body }));
		expect(style(w.get(".card-title").element).marginTop).toBe("6px");
		// A title with nothing above it keeps its place at the top of the head.
		const plain = attach(mount(EcoCard, { props: { title: "Running cost" }, attachTo: document.body }));
		expect(style(plain.get(".card-title").element).marginTop).toBe("0px");
	});

	it("renders a subtitle under the title, in the head's text block", () => {
		const w = mount(EcoCard, { props: { title: "Running cost", subtitle: "What the platform costs to run, before any tenant" } });
		const text = w.get(".card__head > div");
		expect(text.findAll(":scope > *").map((e) => e.classes()[0])).toEqual(["card-title", "card__sub"]);
		expect(text.get("p.card__sub").text()).toBe("What the platform costs to run, before any tenant");

		const withEyebrow = mount(EcoCard, { props: { eyebrow: "Platform", title: "Running cost", subtitle: "Before any tenant" } });
		expect(withEyebrow.findAll(".card__head > div > *").map((e) => e.classes()[0])).toEqual(["eyebrow", "card-title", "card__sub"]);
	});

	it("takes the subtitle from the #subtitle slot, and renders the head for a subtitle alone", () => {
		const slotted = mount(EcoCard, { props: { title: "Running cost", subtitle: "prop" }, slots: { subtitle: () => h("b", "From the slot") } });
		expect(slotted.get("p.card__sub").html()).toContain("<b>From the slot</b>");

		const alone = mount(EcoCard, { props: { subtitle: "Before any tenant" }, slots: { default: "Body" } });
		expect(alone.get(".card__head > div > p.card__sub").text()).toBe("Before any tenant");
		expect(alone.find(".card-title").exists()).toBe(false);
		const slotAlone = mount(EcoCard, { slots: { subtitle: "Slot only" } });
		expect(slotAlone.get(".card__head p.card__sub").text()).toBe("Slot only");
	});

	it("leaves the head's markup as it was without a subtitle", () => {
		const w = mount(EcoCard, { props: { title: "Upcoming" } });
		expect(w.get(".card__head").html()).toBe('<div class="card__head">\n  <h2 class="card-title">Upcoming</h2>\n</div>');
		expect(w.find(".card__sub").exists()).toBe(false);
	});

	it("styles the subtitle as one muted caption line", () => {
		const sub = rule(".card__sub");
		expect(sub).toContain("margin:4px 0 0");
		expect(sub).toContain("font:var(--text-caption)");
		expect(sub).toContain("color:var(--text-muted)");
		const w = attach(mount(EcoCard, { props: { eyebrow: "Platform", title: "Running cost", subtitle: "Before any tenant" }, attachTo: document.body }));
		expect(style(w.get(".card__sub").element).marginTop).toBe("4px");
	});
});

describe("card head layout", () => {
	const twoActions = () => [h("button", { class: "btn" }, "Refresh"), h("button", { class: "btn btn--primary" }, "Open app")];

	it("keeps every action together at the right, however many there are", () => {
		// The head spread its children with space-between, so a second action sat in the middle.
		const w = attach(mount(EcoCard, { props: { title: "Support sessions" }, slots: { actions: twoActions }, attachTo: document.body }));
		const head = w.get(".card__head").element;
		expect(style(head).justifyContent).not.toBe("space-between");
		expect(style(head.children[0]).marginRight).toBe("auto");
		expect(style(head.children[1]).marginRight).not.toBe("auto");
		expect(style(head.children[2]).marginRight).not.toBe("auto");
	});

	it("centres the title on the actions beside it", () => {
		const w = attach(mount(EcoCard, { props: { title: "Access grants" }, slots: { actions: twoActions }, attachTo: document.body }));
		expect(style(w.get(".card__head").element).alignItems).toBe("center");
	});

	it("does the same for a title block with a subtitle, and for a stat's head", () => {
		const w = attach(mount(EcoCard, { props: { title: "Running cost", subtitle: "Before any tenant" }, slots: { actions: twoActions }, attachTo: document.body }));
		expect(style(w.get(".card__head > div").element).marginRight).toBe("auto");
		const stat = attach(mount(EcoStat, { props: { label: "Tenants", value: "12" }, slots: { actions: twoActions }, attachTo: document.body }));
		expect(style(stat.get(".card__head > div").element).marginRight).toBe("auto");
	});
});

describe("a table in a card body", () => {
	it("keeps the body's gap from the text above it", () => {
		const w = attach(mount(EcoCard, {
			props: { title: "Access grants" },
			slots: { default: () => [h("p", { class: "body-sm" }, "Standing access works on every tenant."), h("div", { class: "tablewrap" })] },
			attachTo: document.body,
		}));
		expect(style(w.get(".tablewrap").element).marginTop).toBe("16px");
	});

	it("does the same for a data table, and adds nothing when the table comes first", () => {
		const after = attach(mount(EcoCard, { slots: { default: () => [h("p", "Intro"), h("div", { class: "dtable" })] }, attachTo: document.body }));
		expect(style(after.get(".dtable").element).marginTop).toBe("16px");
		const first = attach(mount(EcoCard, { slots: { default: () => h("div", { class: "tablewrap" }) }, attachTo: document.body }));
		expect(style(first.get(".tablewrap").element).marginTop).toBe("0px");
	});
});

describe("a head inside a card body", () => {
	it("gives an EcoStat in a card body no second padding, so it lines up with the card's title", () => {
		// .card__body > .card__head matched a direct child only; EcoStat wraps its head in a div.
		const w = attach(
			mount(EcoCard, {
				props: { title: "Spend" },
				slots: { default: () => h(EcoStat, { label: "Requests closed", value: 18 }) },
				attachTo: document.body,
			}),
		);
		const heads = w.findAll(".card__head");
		expect(padding(heads[0].element)).toBe("20px 20px 0px 20px");
		expect(padding(heads[1].element)).toBe("0px 0px 0px 0px");
	});

	it("does the same for a stat inside any wrapper in the body", () => {
		const w = attach(
			mount(EcoCard, {
				props: { title: "Spend" },
				slots: { default: () => h("div", { class: "grid" }, [h("section", [h(EcoStat, { label: "Requests closed", value: 18 })])]) },
				attachTo: document.body,
			}),
		);
		expect(padding(w.findAll(".card__head")[1].element)).toBe("0px 0px 0px 0px");
		// A head straight in the body, as before.
		const direct = attach(mount(EcoCard, { slots: { default: () => h("div", { class: "card__head" }, "Head") }, attachTo: document.body }));
		expect(padding(direct.get(".card__body > .card__head").element)).toBe("0px 0px 0px 0px");
	});

	it("keeps a nested card's own head padding", () => {
		const w = attach(
			mount(EcoCard, {
				props: { title: "Outer" },
				slots: { default: () => h("div", [h(EcoCard, { title: "Inner" }, () => "Body")]) },
				attachTo: document.body,
			}),
		);
		const inner = w.findAll(".card .card .card__head");
		expect(inner).toHaveLength(1);
		expect(padding(inner[0].element)).toBe("20px 20px 0px 20px");
	});

	it("keeps a chart's head flush, in a card body and on its own", () => {
		const w = attach(
			mount(EcoCard, {
				slots: { default: () => h("div", { class: "chart" }, [h("div", { class: "card__head" }, "Head")]) },
				attachTo: document.body,
			}),
		);
		expect(padding(w.get(".chart > .card__head").element)).toBe("0px 0px 0px 0px");
		const bare = document.createElement("div");
		bare.innerHTML = '<div class="chart"><div class="card__head">Head</div></div>';
		document.body.append(bare);
		expect(padding(bare.querySelector(".card__head")!)).toBe("0px 0px 0px 0px");
		bare.remove();
	});
});

describe("an empty state inside a container", () => {
	const contained = (root: VueWrapper) => {
		const empty = root.get(".empty").element;
		expect(style(empty).paddingTop).toBe("40px");
		expect(style(empty).paddingBottom).toBe("32px");
		const ico = style(root.get(".empty__ico").element);
		expect([ico.width, ico.height]).toEqual(["72px", "72px"]);
		expect(style(root.get(".empty__t").element).fontSize).toBe("18px");
	};
	const empty = () => h(EcoEmptyState, { icon: "inbox-line", title: "No invoices yet", text: "Invoices appear after the first billing run." });

	it("is compact inside a card body, so it never outranks the card's title", () => {
		contained(attach(mount(EcoCard, { props: { title: "Invoices" }, slots: { default: empty }, attachTo: document.body })));
		// Wrapped in the body, too.
		contained(attach(mount(EcoCard, { props: { title: "Invoices" }, slots: { default: () => h("div", [empty()]) }, attachTo: document.body })));
	});

	it("is compact inside a data table, under the table's 20px title", () => {
		contained(
			attach(
				mount(EcoDataTable, {
					props: { title: "Invoices", columns: [{ key: "n", label: "Name" }], rows: [] },
					slots: { empty },
					attachTo: document.body,
				}),
			),
		);
	});

	it("keeps the full size on a page", () => {
		const w = attach(mount({ render: empty }, { attachTo: document.body }));
		expect(style(w.get(".empty").element).paddingTop).toBe("96px");
		expect(style(w.get(".empty__ico").element).width).toBe("96px");
		expect(style(w.get(".empty__t").element).fontSize).toBe("26px");
	});
});

describe("a table cell's name and secondary line", () => {
	it("wrap inside their column in a nowrap table, while figures and headers stay on one line", () => {
		// Every cell of a table--nowrap table is nowrap, so a long table__s line widened its column
		// and pushed the table into sideways scroll.
		expect(rule(".table__s")).toContain("white-space:normal");
		// The same goes for the name: one long name forced its column wide at 1440px.
		expect(rule(".table__t")).toContain("white-space:normal");
		const w = attach(
			mount(EcoDataTable, {
				props: {
					title: "Deliveries",
					columns: [
						{ key: "to", label: "Recipient" },
						{ key: "n", label: "Attempts", numeric: true },
					],
					rows: [{ id: 1, to: "ines@northwind.test", n: 3 }],
				},
				slots: {
					"cell-to": () => [h("span", { class: "table__t" }, "ines@northwind.test"), h("span", { class: "table__s" }, "Permanent: mailbox does not exist")],
				},
				attachTo: document.body,
			}),
		);
		expect(w.get(".table").classes()).toContain("table--nowrap");
		expect(style(w.get(".table__s").element).whiteSpace).toBe("normal");
		expect(style(w.get(".table__t").element).whiteSpace).toBe("normal");
		expect(style(w.get("tbody td.col-num").element).whiteSpace).toBe("nowrap");
		expect(style(w.get("thead th").element).whiteSpace).toBe("nowrap");
	});

	it("keep a measure of their own, so a squeezed table never breaks a short name word by word", () => {
		// With only white-space:normal, a table wider than its frame (it scrolls anyway) shrank the
		// name column to its longest word: "Ananya / Sen / ananya- / sen". The name and the secondary
		// line now size to their text, up to about 168px, and wrap only past that.
		for (const [sel, cap] of [
			[".table__t", "12em"],
			[".table__s", "14em"],
		]) {
			expect(rule(sel)).toContain("width:max-content");
			expect(rule(sel)).toContain(`max-width:${cap}`);
			expect(rule(sel)).toContain("overflow-wrap:anywhere");
		}
		// A span name is an inline-block (an inline box has no width), a link name stays a link.
		expect(rule(".table__t")).toContain("display:inline-block");
		const w = attach(
			mount(EcoDataTable, {
				props: { title: "Advisors", columns: [{ key: "name", label: "Advisor" }], rows: [{ id: 1, name: "Ananya Sen" }] },
				slots: {
					"cell-name": () => [h("a", { class: "link table__t", href: "/advisors/1" }, "Ananya Sen"), h("span", { class: "table__t" }, "Kolkata")],
				},
				attachTo: document.body,
			}),
		);
		const [link, span] = w.findAll(".table__t").map((x) => style(x.element));
		expect(link.display).toBe("inline-flex");
		expect(span.display).toBe("inline-block");
		expect(span.maxWidth).not.toBe("none");
	});
});

describe("a list of rows in a narrow container", () => {
	/** The bodies of every top-level block that opens with `head` (an @media or @container rule). */
	const blocks = (head: string) => {
		const out: string[] = [];
		for (let i = css.indexOf(head + "{"); i >= 0; i = css.indexOf(head + "{", i + 1)) {
			let depth = 0;
			const start = i + head.length + 1;
			for (let j = start - 1; j < css.length; j++) {
				if (css[j] === "{") depth++;
				else if (css[j] === "}" && --depth === 0) {
					out.push(css.slice(start, j));
					break;
				}
			}
		}
		return out;
	};
	/** The list-row rules in those blocks, one "selector{declarations}" string each, whitespace folded. */
	const listrowRules = (head: string) =>
		blocks(head)
			.join("")
			.replace(/\/\*[\s\S]*?\*\//g, "")
			.split("}")
			.map((r) => r.replace(/\s+/g, " ").replace(/ ?([{,;:]) ?/g, "$1").trim())
			.filter((r) => r.includes(".listrow") && r.includes("{"));

	it("makes every list of rows a container, except the app shell's split list", () => {
		// The rows answered to the window only, so a 300px card on a wide screen kept the one-line
		// inbox layout and cut every preview to a few words.
		expect(rule(".listrows")).toContain("container:listrows / inline-size");
		expect(rule(".split .listrows")).toContain("container-type:normal");
	});

	it("drops the preview in a narrow container, as in a narrow window", () => {
		const windowRules = listrowRules("@media (max-width:1180px)");
		expect(windowRules).toContain(".listrow__dash,.listrow__p{display:none");
		expect(listrowRules("@container listrows (max-width:720px)")).toEqual(windowRules);
	});

	it("stacks the rows in a narrower container with the phone layout's rules", () => {
		const phone = listrowRules("@media (max-width:767px)");
		expect(phone.length).toBeGreaterThan(10);
		const stacked = listrowRules("@container listrows (max-width:520px)");
		expect(stacked).toEqual(phone);
		expect(stacked).toContain(".listrow__b{grid-area:body;min-width:0;flex-direction:column;align-items:stretch;gap:2px");
		expect(stacked).toContain(".listrow__s,.listrow__p{white-space:normal;overflow:visible;text-overflow:clip");
	});
});

describe("EcoCard footer", () => {
	it("wraps the footer in card__foot after the body, padded like the body", () => {
		const w = attach(mount(EcoCard, { props: { title: "Applications" }, slots: { default: "Body", footer: "<button>View details</button>" }, attachTo: document.body }));
		const kids = w.findAll(".card > *").map((e) => e.classes()[0]);
		expect(kids).toEqual(["card__head", "card__body", "card__foot"]);
		const foot = w.get(".card__foot");
		expect(foot.classes()).not.toContain("card__foot--flush");
		expect(foot.get("button").text()).toBe("View details");
		const body = style(w.get(".card__body").element);
		const f = style(foot.element);
		expect(f.paddingLeft).toBe(body.paddingLeft);
		expect(f.paddingRight).toBe(body.paddingRight);
		expect(f.paddingBottom).toBe(body.paddingBottom);
		expect(f.paddingTop).toBe("0px");
		expect(f.display).toBe("flex");
	});

	it("flushFooter gives the edge-to-edge variant with no padding", () => {
		const w = attach(mount(EcoCard, { props: { flushFooter: true }, slots: { default: "Body", footer: "<nav>pager</nav>" }, attachTo: document.body }));
		const foot = w.get(".card__foot");
		expect(foot.classes()).toContain("card__foot--flush");
		const f = style(foot.element);
		expect([f.paddingLeft, f.paddingRight, f.paddingBottom, f.paddingTop]).toEqual(["0px", "0px", "0px", "0px"]);
	});

	it("renders no footer wrapper without the slot", () => {
		const w = mount(EcoCard, { props: { title: "Applications" }, slots: { default: "Body" } });
		expect(w.find(".card__foot").exists()).toBe(false);
	});
});

describe("EcoCard flush body", () => {
	const table = () => h(EcoTable, { columns: [{ key: "n", label: "Student" }, { key: "p", label: "Present", numeric: true }], rows: [{ id: 1, n: "Asha", p: 1 }], rowKey: "id" });

	it("marks the body with a class, not an inline style, so its content can follow it", () => {
		const w = attach(mount(EcoCard, { props: { title: "Year to date", flush: true }, slots: { default: table }, attachTo: document.body }));
		const body = w.get(".card__body");
		expect(body.classes()).toContain("card__body--flush");
		expect(body.attributes("style")).toBeUndefined();
		expect(padding(body.element)).toBe("0px 0px 0px 0px");
		// Without flush the body keeps its padding and no modifier.
		const plain = attach(mount(EcoCard, { props: { title: "Year to date" }, slots: { default: table }, attachTo: document.body }));
		expect(plain.get(".card__body").classes()).not.toContain("card__body--flush");
		expect(padding(plain.get(".card__body").element)).toBe("16px 20px 20px 20px");
	});

	it("keeps a gap under the head, above flush content", () => {
		// The head's bottom padding was 0 and the flush body's top padding 0: the table sat on the title.
		const w = attach(mount(EcoCard, { props: { title: "Year to date", flush: true }, slots: { default: table }, attachTo: document.body }));
		expect(padding(w.get(".card__head").element)).toBe("20px 20px 16px 20px");
		const plain = attach(mount(EcoCard, { props: { title: "Year to date" }, slots: { default: table }, attachTo: document.body }));
		expect(padding(plain.get(".card__head").element)).toBe("20px 20px 0px 20px");
	});

	// jsdom drops a border shorthand that holds `var()`, so a computed border width proves nothing here:
	// the frame rules are checked in the stylesheet, and the docs demo shows them in a browser.
	const has = (selector: string) => {
		const at = css.indexOf(selector + "{");
		return at < 0 ? "" : css.slice(at + selector.length + 1, css.indexOf("}", at));
	};

	it("gives a table one frame: the card's, with a hairline under the head", () => {
		// The table kept its own 1px border and 18px radius inside the card's: a double frame.
		expect(has(".card__body--flush > :is(.tablewrap,.dtable,.taskrows)")).toBe("border:0;border-radius:0 0 calc(var(--r-lg) - 1px) calc(var(--r-lg) - 1px)");
		expect(css).toContain(".card__head + .card__body--flush > :is(.tablewrap,.dtable,.taskrows):first-child,\n.card__body--flush > * + :is(.tablewrap,.dtable,.taskrows){border-top:1px solid var(--border)}");
		// The first and last columns line up with the head's 20px inset; a padded card keeps 14px.
		const w = attach(mount(EcoCard, { props: { title: "Year to date", flush: true }, slots: { default: table }, attachTo: document.body }));
		expect(style(w.get("thead th").element).paddingLeft).toBe("20px");
		expect(style(w.get("tbody td:last-child").element).paddingRight).toBe("20px");
		const plain = attach(mount(EcoCard, { props: { title: "Year to date" }, slots: { default: table }, attachTo: document.body }));
		expect(style(plain.get("thead th").element).paddingLeft).toBe("14px");
	});

	it("rounds a headless flush table to the card's inner radius and divides a footer under it", () => {
		expect(has(".card__body--flush:first-child > :is(.tablewrap,.dtable,.taskrows):first-child")).toContain("border-top-left-radius:calc(var(--r-lg) - 1px)");
		// A footer follows, so the bottom corners stay square and the footer brings the hairline.
		expect(has(".card__body--flush:not(:last-child) > :is(.tablewrap,.dtable,.taskrows)")).toBe("border-bottom-left-radius:0;border-bottom-right-radius:0");
		expect(has(".card__body--flush + .card__foot")).toBe("border-top:1px solid var(--border)");
		const w = attach(mount(EcoCard, { props: { flush: true }, slots: { default: table, footer: () => h("button", "More") }, attachTo: document.body }));
		expect(style(w.get(".card__foot").element).paddingTop).toBe("16px");
		// A list of rows keeps a small inset inside the frame.
		expect(has(".card__body--flush > .listrows")).toBe("padding:2px 8px 8px");
	});

	it("insets a timetable legend inside a flush card", () => {
		// The legend under the grid sat on the card's left edge.
		const w = attach(mount(EcoCard, { props: { title: "Weekly timetable", flush: true }, slots: { default: () => h(EcoTimetable, { days: [{ label: "Mon" }], rows: [{ start: "09:00", end: "10:00" }], subjects: ["Maths"] }) }, attachTo: document.body }));
		const legend = w.get(".ttwrap + .legend").element;
		expect(padding(legend)).toBe("0px 16px 16px 16px");
		expect(style(legend).marginTop).toBe("0px");
		// Outside a card the legend keeps its own spacing.
		const bare = attach(mount(EcoTimetable, { props: { days: [{ label: "Mon" }], rows: [{ start: "09:00", end: "10:00" }], subjects: ["Maths"] }, attachTo: document.body }));
		expect(style(bare.get(".legend").element).marginTop).toBe("16px");
	});

	it("renders EcoTimetable's own card with the flush class", () => {
		const w = attach(mount(EcoTimetable, { props: { card: true, days: [{ label: "Mon" }], rows: [{ start: "09:00", end: "10:00" }] }, attachTo: document.body }));
		expect(w.get(".card__body").classes()).toContain("card__body--flush");
		expect(w.get(".card__body").attributes("style")).toBeUndefined();
	});
});
