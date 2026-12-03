<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoButton, EcoDrawer, EcoTextField } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const open = ref(false);
const narrow = ref(false);
const guardian = ref("Hannah Cole");
const phone = ref("+44 20 7946 0958");
const ALL = [
	{ i: "AW", n: "Adam Woods", s: "api.internal expires in 6 days", p: "Auto-renewal is off for this domain, so it needs a manual rotation before the expiry date.", d: "Jul 24" },
	{ i: "EP", n: "Elena Petrova", s: "Following up on finding a time", p: "Hi Elena, thanks again for offering to find a slot. I know things get busy, so I wanted to put a few options in front of you.", d: "Jul 22" },
	{ i: "MB", n: "Marcus Bell", s: "Stale feature flags", p: "Hi Marcus, I saw the deal announcement the same day I wrote, so the timing was probably not ideal. Wanted to try again.", d: "Jul 20" },
	{ i: "HC", n: "Hannah Cole", s: "14 items with no owner", p: "Hi Hannah, I wanted to check whether this reached you at the right address, since I never saw it open.", d: "Jul 19" },
	{ i: "YD", n: "Yusuf Demir", s: "Checking back now that Q2 has closed", p: "Hi Yusuf, you mentioned Q2 would be a better time to connect, so I wanted to circle back now the quarter has wrapped.", d: "Jul 17" },
	{ i: "NB", n: "Nora Bianchi", s: "9 flags untouched for 90 days", p: "Hi Nora, I saw that you have moved teams since we last spoke, so I am resending this to make sure it lands.", d: "Jul 16" },
];
const people = ref([...ALL]);
const note = computed(() => `${people.value.length} ${people.value.length === 1 ? "person" : "people"}`);
function dismiss(n: string) {
	people.value = people.value.filter((p) => p.n !== n);
}
function reopen() {
	people.value = [...ALL];
	open.value = true;
}

const code = `<EcoButton variant="primary" @click="open = true">Reminders due</EcoButton>

<EcoDrawer v-model:open="open" title="Reminders due" note="6 people">
  <article class="taskrow">
    <span class="avatar" aria-hidden="true">AW</span>
    <div class="taskrow__b">
      <div class="taskrow__top"><span class="taskrow__t">Adam Woods</span><span class="taskrow__s">api.internal expires in 6 days</span></div>
      <p class="taskrow__p">Auto-renewal is off for this domain, so it needs a manual rotation before the expiry date.</p>
      <p class="taskrow__meta">Last updated <b>Jul 24</b></p>
    </div>
    <div class="taskrow__act">
      <EcoButton variant="primary" size="sm">Review now</EcoButton>
      …
    </div>
  </article>
</EcoDrawer>`;
const codeReact = `const [open, setOpen] = useState(false);

<EcoButton variant="primary" onClick={() => setOpen(true)}>Reminders due</EcoButton>

<EcoDrawer open={open} onOpenChange={setOpen} title="Reminders due" note="6 people">
  <article className="taskrow">
    <span className="avatar" aria-hidden="true">AW</span>
    <div className="taskrow__b">
      <div className="taskrow__top"><span className="taskrow__t">Adam Woods</span><span className="taskrow__s">api.internal expires in 6 days</span></div>
      <p className="taskrow__p">Auto-renewal is off for this domain, so it needs a manual rotation before the expiry date.</p>
      <p className="taskrow__meta">Last updated <b>Jul 24</b></p>
    </div>
    <div className="taskrow__act">
      <EcoButton variant="primary" size="sm">Review now</EcoButton>
      …
    </div>
  </article>
</EcoDrawer>`;

const widthCode = `<EcoDrawer v-model:open="narrow" title="Edit guardian" :width="520">
  <div style="padding: 8px 10px">
    <EcoTextField v-model="guardian" label="Name" first />
    <EcoTextField v-model="phone" label="Phone" type="tel" />
  </div>
</EcoDrawer>`;
const widthCodeReact = `<EcoDrawer open={narrow} onOpenChange={setNarrow} title="Edit guardian" width={520}>
  <div style={{ padding: "8px 10px" }}>
    <EcoTextField value={guardian} onChange={setGuardian} label="Name" first />
    <EcoTextField value={phone} onChange={setPhone} label="Phone" type="tel" />
  </div>
</EcoDrawer>`;

const rows = [
	{ name: "v-model:open", type: "boolean", default: "false", description: "Slides the drawer in (drawer.is-open) over a soft scrim, teleported to body. Escape, × and the scrim close it; focus is trapped and returns to the opener.", react: { description: "Slides the drawer in (drawer.is-open) over a soft scrim, portalled to body. Escape, × and the scrim close it; focus is trapped and returns to the opener. Or defaultOpen, uncontrolled." } },
	{ name: "title", type: "string", description: "drawer__t; labels the dialog (#title slot).", react: { type: "ReactNode", description: "drawer__t; labels the dialog. Text, or a node." } },
	{ name: "note", type: "string", description: "Short figure beside the title (#note slot).", react: { type: "ReactNode", description: "Short figure beside the title." } },
	{ name: "dismissible", type: "boolean", default: "true", description: "Close on a scrim click." },
	{ name: "width", type: "number | string", default: "min(64vw, 900px)", description: "Panel width in px or any CSS length, set through --drawer-w and capped at the viewport. Below 1024px the drawer spans the screen regardless." },
	{ name: "#default", type: "slot { close }", description: "drawer__body content, e.g. taskrow articles.", react: { type: "ReactNode | ((scope: { close }) => ReactNode)" } },
	{ name: "#actions", type: "slot", description: "Extra head controls before the × button.", react: { name: "actions", type: "ReactNode" } },
	{ name: "@close", type: "() => void", description: "Closed by any route." },
];
</script>

<template>
	<DocPage
		group="Feedback & overlays"
		title="Drawer"
		summary="A right-side panel for a queue or a record you read beside the list rather than instead of it."
		:components="['EcoDrawer']"
	>
		<DemoBlock title="Reminders due" description="Open the drawer, dismiss a few rows, close it with Escape." :code="code" :react="codeReact">
			<EcoButton variant="primary" icon="time-line" @click="open = true">Reminders due</EcoButton>
			<EcoButton variant="tertiary" size="sm" @click="reopen">Reset and open</EcoButton>
			<EcoDrawer v-model:open="open" title="Reminders due" :note="note">
				<article v-for="p in people" :key="p.n" class="taskrow">
					<span class="avatar" aria-hidden="true">{{ p.i }}</span>
					<div class="taskrow__b">
						<div class="taskrow__top"><span class="taskrow__t">{{ p.n }}</span><span class="taskrow__s">{{ p.s }}</span></div>
						<p class="taskrow__p">{{ p.p }}</p>
						<p class="taskrow__meta">Last updated <b>{{ p.d }}</b></p>
					</div>
					<div class="taskrow__act">
						<button class="btn btn--primary btn--sm" type="button">Review now</button>
						<button class="iconbtn iconbtn--out" type="button" title="Remind me later" :aria-label="`Remind me later about ${p.n}`" @click="dismiss(p.n)">
							<i class="ri-time-line" aria-hidden="true"></i>
						</button>
						<button class="iconbtn iconbtn--out" type="button" title="Dismiss" :aria-label="`Dismiss ${p.n}`" @click="dismiss(p.n)">
							<i class="ri-close-line" aria-hidden="true"></i>
						</button>
					</div>
				</article>
				<p v-if="!people.length" class="body-sm" style="padding: 24px 12px; color: var(--text-secondary)">No reminders due.</p>
			</EcoDrawer>
		</DemoBlock>

		<DemoBlock
			title="Width"
			description="A form has a natural width: set width (px or a CSS length) instead of leaving it at the default. Narrow the window below 1024px and the drawer spans the screen again."
			:code="widthCode"
			:react="widthCodeReact"
		>
			<EcoButton variant="secondary" icon="edit-line" @click="narrow = true">Edit guardian</EcoButton>
			<EcoDrawer v-model:open="narrow" title="Edit guardian" :width="520">
				<div style="padding: 8px 10px">
					<EcoTextField v-model="guardian" label="Name" first />
					<EcoTextField v-model="phone" label="Phone" type="tel" />
				</div>
			</EcoDrawer>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
