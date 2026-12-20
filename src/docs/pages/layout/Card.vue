<script setup lang="ts">
import { EcoButton, EcoCard, EcoStat, EcoTable } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const line =
	"M8 101.3 C15.5 98.1, 82.7 59.4, 97.7 62.7 C112.6 65.9, 172.4 140.0, 187.3 140.0 C202.3 140.0, 262.1 65.9, 277.0 62.7 C291.9 59.4, 351.7 104.6, 366.7 101.3 C381.6 98.1, 441.4 27.2, 456.3 24.0 C471.3 20.8, 538.5 59.4, 546.0 62.7";
const pts = [
	[8, 101.3, "Mon"],
	[97.7, 62.7, "Tue"],
	[187.3, 140, "Wed"],
	[277, 62.7, "Thu"],
	[366.7, 101.3, "Fri"],
	[456.3, 24, "Sat"],
	[546, 62.7, "Sun"],
] as const;

const upcoming = [
	{ time: "9:00 AM", day: "Today", n: "Deploy window", h: "Release 4.12 · Northwind" },
	{ time: "4:00 PM", day: "Today", n: "Design review", h: "Console redesign · Initech" },
	{ time: "11:30 AM", day: "Tue 11", n: "Retro", h: "Sprint 24 · Globex" },
];

const stat = `<EcoCard eyebrow="Requests closed" body-style="padding-top: 6px">
  <template #head>
    <div class="stat__value">
      <span class="stat__n">18</span>
      <span class="stat__delta"><i class="ri-arrow-up-line" aria-hidden="true"></i>32%</span>
    </div>
  </template>
  <template #actions>
    <div class="wknav">…</div>
  </template>
  <svg class="plot" viewBox="0 0 554 172" role="img" aria-label="Requests closed, This week">…</svg>
</EcoCard>`;
const statReact = `<EcoCard
  eyebrow="Requests closed"
  bodyStyle={{ paddingTop: 6 }}
  head={
    <div className="stat__value">
      <span className="stat__n">18</span>
      <span className="stat__delta"><i className="ri-arrow-up-line" aria-hidden="true"></i>32%</span>
    </div>
  }
  actions={<div className="wknav">…</div>}
>
  <svg className="plot" viewBox="0 0 554 172" role="img" aria-label="Requests closed, This week">…</svg>
</EcoCard>`;

const list = `<EcoCard title="Upcoming" class="upcoming">
  <template #actions>
    <button class="link" type="button">Calendar<i class="arr ri-arrow-right-line" aria-hidden="true"></i></button>
  </template>
  <button class="urow" type="button">
    <span class="urow__l"><span class="urow__time">9:00 AM</span><span class="urow__day">Today</span></span>
    <span class="urow__b"><span class="urow__n">Deploy window</span><span class="urow__h">Release 4.12 · Northwind</span></span>
    <i class="urow__go ri-arrow-right-s-line" aria-hidden="true"></i>
  </button>
  …
</EcoCard>`;
const listReact = `<EcoCard
  title="Upcoming"
  className="upcoming"
  actions={
    <button className="link" type="button">Calendar<i className="arr ri-arrow-right-line" aria-hidden="true"></i></button>
  }
>
  <button className="urow" type="button">
    <span className="urow__l"><span className="urow__time">9:00 AM</span><span className="urow__day">Today</span></span>
    <span className="urow__b"><span className="urow__n">Deploy window</span><span className="urow__h">Release 4.12 · Northwind</span></span>
    <i className="urow__go ri-arrow-right-s-line" aria-hidden="true"></i>
  </button>
  …
</EcoCard>`;

const sub = `<EcoCard
  eyebrow="Platform"
  title="Running cost"
  subtitle="What the platform costs to run, before any tenant."
>
  <EcoStat label="This month" value="$1,284" delta="4%" trend="down" />
</EcoCard>`;
const subReact = `<EcoCard
  eyebrow="Platform"
  title="Running cost"
  subtitle="What the platform costs to run, before any tenant."
>
  <EcoStat label="This month" value="$1,284" delta="4%" trend="down" />
</EcoCard>`;

const foot = `<EcoCard title="Applications" subtitle="Products this workspace can open.">
  Campus is active.
  <template #footer>
    <EcoButton variant="secondary" size="sm">View details</EcoButton>
  </template>
</EcoCard>`;
const footReact = `<EcoCard
  title="Applications"
  subtitle="Products this workspace can open."
  footer={<EcoButton variant="secondary" size="sm">View details</EcoButton>}
>
  Campus is active.
</EcoCard>`;

const actions = `<EcoCard title="Support sessions">
  <template #actions>
    <EcoButton icon="refresh-line">Refresh</EcoButton>
    <EcoButton variant="primary" icon="external-link-line">Open app</EcoButton>
  </template>
  <p class="body-sm">Each session runs for one hour and is recorded in the activity log.</p>
  <EcoTable :columns="sessionColumns" :rows="sessions" row-key="id" caption="Support sessions" />
</EcoCard>`;
const actionsReact = `<EcoCard
  title="Support sessions"
  actions={<>
    <EcoButton icon="refresh-line">Refresh</EcoButton>
    <EcoButton variant="primary" icon="external-link-line">Open app</EcoButton>
  </>}
>
  <p className="body-sm">Each session runs for one hour and is recorded in the activity log.</p>
  <EcoTable columns={sessionColumns} rows={sessions} rowKey="id" caption="Support sessions" />
</EcoCard>`;
const flushCode = `<EcoCard title="Year to date" flush>
  <EcoTable :columns="attendanceColumns" :rows="attendance" row-key="id" caption="Year to date" />
</EcoCard>`;
const flushReact = `<EcoCard title="Year to date" flush>
  <EcoTable columns={attendanceColumns} rows={attendance} rowKey="id" caption="Year to date" />
</EcoCard>`;
const attendanceColumns = [
	{ key: "name", label: "Student" },
	{ key: "present", label: "Present", numeric: true },
	{ key: "absent", label: "Absent", numeric: true },
	{ key: "marked", label: "Marked", numeric: true },
];
const attendance = [
	{ id: 1, name: "Asha Rao", present: 41, absent: 2, marked: 43 },
	{ id: 2, name: "Ben Ito", present: 39, absent: 4, marked: 43 },
	{ id: 3, name: "Chen Wei", present: 43, absent: 0, marked: 43 },
];
const sessionColumns = [
	{ key: "staff", label: "Staff" },
	{ key: "app", label: "App" },
	{ key: "ends", label: "Ends" },
];
const sessions = [
	{ id: 1, staff: "Asha Rao", app: "Campus", ends: "11:24" },
	{ id: 2, staff: "Ben Ito", app: "Dashboard", ends: "12:05" },
];

const rows = [
	{ name: "eyebrow", type: "string", description: "Small caps label at the top of the head. #eyebrow slot overrides it.", react: { type: "ReactNode", description: "Small caps label at the top of the head: text or a node." } },
	{ name: "title", type: "string", description: "Card title (card-title). #title slot overrides it.", react: { type: "ReactNode", description: "Card title (card-title): text or a node." } },
	{ name: "subtitle", type: "string", description: "One muted line under the title (card__sub), saying what the card is for. #subtitle slot overrides it. Keep the eyebrow to a short label.", react: { type: "ReactNode", description: "One muted line under the title (card__sub), saying what the card is for: text or a node. Keep the eyebrow to a short label." } },
	{ name: "as", type: '"h2" | "h3" | "h4"', default: '"h2"', description: "Heading level of the title." },
	{ name: "tag", type: "string", default: '"div"', react: { type: "ElementType" }, description: "Element to render (use section for a landmark card)." },
	{ name: "flush", type: "boolean", default: "false", description: "No body padding (card__body--flush), for tables and timetables that run to the edge. A table, data table or task list straight inside drops its own border and radius and shares the card's frame, under a hairline below the head; the head keeps a 16px gap above it, and a table's first and last columns line up with the head." },
	{ name: "fill", type: "boolean", default: "false", description: "Grow to the bottom of the window when the page is short, for a screen that only shows this card; longer content grows past it. A lone empty state is centred in the space." },
	{ name: "bodyStyle", type: "StyleValue", default: "—", react: { type: "CSSProperties" }, description: "Inline style on card__body (the stat card trims its top padding to 6px under the head)." },
	{ name: "#head", type: "slot", description: "More content under the eyebrow on the left of the head (a stat value).", react: { name: "head", type: "ReactNode" } },
	{ name: "#actions", type: "slot", description: "Controls on the right of the head: a link, a range picker, icon buttons. Any number stay together at the right, centred on the title.", react: { name: "actions", type: "ReactNode" } },
	{ name: "default", type: "slot", description: "The body (card__body).", react: { name: "children", type: "ReactNode" } },
	{ name: "flushFooter", type: "boolean", default: "false", react: { name: "flushFooter" }, description: "Run the footer edge to edge with no padding, for a bar that brings its own (EcoPagination form=\"bar\"). Without it the footer is inset like the body." },
	{ name: "#footer", type: "slot", description: "After the body, in card__foot: padded like the body, children in a row. Use for a button or link; flushFooter for a bar.", react: { name: "footer", type: "ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Layout"
		title="Card"
		summary="The resting surface: one border, --el-rest, and no lift on hover."
		:components="['EcoCard']"
	>
		<DemoBlock title="Stat card" description="An eyebrow and a figure on the left of the head, period controls on the right." :code="stat" :react="statReact" canvas>
			<div style="max-width: 556px; width: 100%">
				<EcoCard eyebrow="Requests closed">
					<template #head>
						<div class="stat__value">
							<span class="stat__n">18</span>
							<span class="stat__delta"><i class="ri-arrow-up-line" aria-hidden="true"></i>32%</span>
						</div>
					</template>
					<template #actions>
						<div class="wknav">
							<button class="iconbtn iconbtn--sm" type="button" aria-label="Previous period"><i class="ri-arrow-left-s-line" aria-hidden="true"></i></button>
							<div class="rangesel">
								<button class="rangebtn" type="button" aria-haspopup="menu" aria-expanded="false"><span>This week</span><i class="ri-arrow-down-s-line" aria-hidden="true"></i></button>
							</div>
							<button class="iconbtn iconbtn--sm" type="button" aria-label="Next period" disabled><i class="ri-arrow-right-s-line" aria-hidden="true"></i></button>
						</div>
					</template>
					<svg class="plot" viewBox="0 0 554 172" role="img" aria-label="Requests closed, This week">
						<defs>
							<linearGradient id="lineArea" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0%" style="stop-color: var(--p5)" stop-opacity=".20"></stop>
								<stop offset="100%" style="stop-color: var(--p5)" stop-opacity="0"></stop>
							</linearGradient>
						</defs>
						<path class="area" :d="`${line} L546 146 L8 146 Z`"></path>
						<path class="line" :d="line"></path>
						<circle v-for="p in pts" :key="p[2]" class="dot" :cx="p[0]" :cy="p[1]" r="3.8"></circle>
						<text v-for="(p, i) in pts" :key="`x${p[2]}`" class="xl" :class="{ on: i === pts.length - 1 }" :x="p[0]" y="166" text-anchor="middle">{{ p[2] }}</text>
					</svg>
				</EcoCard>
			</div>
		</DemoBlock>

		<DemoBlock title="Upcoming" description="A card title with one link opposite it, and rows in the body." :code="list" :react="listReact" canvas>
			<div style="max-width: 420px; width: 100%">
				<EcoCard title="Upcoming" tag="section" class="upcoming">
					<template #actions>
						<button class="link" type="button">Calendar<i class="arr ri-arrow-right-line" aria-hidden="true"></i></button>
					</template>
					<button v-for="u in upcoming" :key="u.n" class="urow" type="button">
						<span class="urow__l"><span class="urow__time">{{ u.time }}</span><span class="urow__day">{{ u.day }}</span></span>
						<span class="urow__b"><span class="urow__n">{{ u.n }}</span><span class="urow__h">{{ u.h }}</span></span>
						<i class="urow__go ri-arrow-right-s-line" aria-hidden="true"></i>
					</button>
				</EcoCard>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Several actions"
			description="The actions stay together at the right, however many there are, and the title is centred on them. A table under text in the body keeps the body's gap from it."
			:code="actions"
			:react="actionsReact"
			canvas
		>
			<div style="max-width: 556px; width: 100%">
				<EcoCard title="Support sessions">
					<template #actions>
						<EcoButton icon="refresh-line">Refresh</EcoButton>
						<EcoButton variant="primary" icon="external-link-line">Open app</EcoButton>
					</template>
					<p class="body-sm">Each session runs for one hour and is recorded in the activity log.</p>
					<EcoTable :columns="sessionColumns" :rows="sessions" row-key="id" caption="Support sessions" />
				</EcoCard>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Flush table"
			description="A flush card runs its table to the edge. The table shares the card's frame: no second border or radius, a hairline under the head, a 16px gap above it, and the first and last columns in line with the title."
			:code="flushCode"
			:react="flushReact"
			canvas
		>
			<div style="max-width: 556px; width: 100%">
				<EcoCard title="Year to date" flush>
					<EcoTable :columns="attendanceColumns" :rows="attendance" row-key="id" caption="Year to date" />
				</EcoCard>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Subtitle"
			description="A short eyebrow, the title, and one muted line under it saying what the card is for. A stat in the body lines up with the title."
			:code="sub"
			:react="subReact"
			canvas
		>
			<div style="max-width: 420px; width: 100%">
				<EcoCard eyebrow="Platform" title="Running cost" subtitle="What the platform costs to run, before any tenant.">
					<EcoStat label="This month" value="$1,284" delta="4%" trend="down" />
				</EcoCard>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Footer"
			description="A button or link under the body is inset like the body and sits in a row. Set flushFooter for a bar that brings its own padding, such as a pager."
			:code="foot"
			:react="footReact"
			canvas
		>
			<div style="max-width: 420px; width: 100%">
				<EcoCard title="Applications" subtitle="Products this workspace can open.">
					Campus is active.
					<template #footer>
						<EcoButton variant="secondary" size="sm">View details</EcoButton>
					</template>
				</EcoCard>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
