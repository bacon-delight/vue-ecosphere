<script setup lang="ts">
import { computed, ref } from "vue";
import { EcoIcon } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const NAMES = [
	"add-line", "close-line", "check-line", "search-line", "filter-3-line", "more-2-line",
	"arrow-right-line", "arrow-left-line", "arrow-down-s-line", "arrow-up-s-line", "arrow-up-line", "external-link-line",
	"home-5-line", "inbox-line", "notification-3-line", "settings-3-line", "user-3-line", "team-line",
	"calendar-line", "time-line", "map-pin-line", "mail-line", "chat-1-line", "send-plane-line",
	"edit-line", "delete-bin-line", "file-copy-line", "download-line", "upload-line", "attachment-2",
	"file-list-3-line", "folder-line", "bookmark-line", "star-line", "star-fill", "heart-line",
	"eye-line", "eye-off-line", "lock-line", "refresh-line", "link", "share-line",
	"information-line", "error-warning-line", "checkbox-circle-line", "close-circle-line", "question-line", "bar-chart-2-line",
];

const query = ref("");
const copied = ref("");
const shown = computed(() => {
	const q = query.value.trim().toLowerCase().replace(/^ri-/, "");
	return q ? NAMES.filter((n) => n.includes(q)) : NAMES;
});

async function copy(name: string) {
	try {
		await navigator.clipboard.writeText(name);
		copied.value = name;
		setTimeout(() => (copied.value = ""), 1400);
	} catch {
		/* ignore */
	}
}

const usage = `<EcoIcon name="add-line" />                    <!-- decorative: aria-hidden -->
<EcoIcon name="error-warning-line" label="Warning" />  <!-- meaningful: role="img" -->

<!-- or the raw markup -->
<i class="ri-add-line" aria-hidden="true"></i>`;
const usageReact = `<EcoIcon name="add-line" />                           {/* decorative: aria-hidden */}
<EcoIcon name="error-warning-line" label="Warning" /> {/* meaningful: role="img" */}

{/* or the raw markup */}
<i className="ri-add-line" aria-hidden="true"></i>`;

const rows = [
	{ name: "name", type: "string", description: "Required. RemixIcon name without ri- (a full ri-… name also works)." },
	{ name: "label", type: "string", description: "Accessible name. Omit for a decorative icon, which is then aria-hidden." },
];
</script>

<template>
	<DocPage
		group="Foundations"
		title="Icons"
		summary="RemixIcon 4.5.0, one set, drawn as a font and shipped with the system. Swapping one ri- name for another is the whole of adding an icon."
		:components="['EcoIcon']"
	>
		<DemoBlock
			title="Using EcoIcon"
			description="The glyph inherits colour and size from its parent, so an icon never carries its own colour rule: 16px in a btn, 14px in a btn--sm, 18px in an iconbtn, 38px in an empty__ico. Give an icon-only control an aria-label. Never inline an SVG for an icon."
			:code="usage"
			:react="usageReact"
		>
			<EcoIcon name="add-line" />
			<span style="color: var(--warning); font-size: 20px"><EcoIcon name="error-warning-line" label="Warning" /></span>
			<button class="btn btn--primary" type="button"><EcoIcon name="add-line" />New request</button>
			<button class="iconbtn" type="button" aria-label="Notifications"><EcoIcon name="notification-3-line" /></button>
		</DemoBlock>

		<section class="demo">
			<h2 class="display-3 demo__t">Common names</h2>
			<p class="body demo__d">A starting set. All 3,036 RemixIcon glyphs are available — select a tile to copy its name.</p>
			<div class="search" style="max-width: 360px; margin-bottom: 16px">
				<i class="search__ico ri-search-line" aria-hidden="true"></i>
				<input v-model="query" class="search__in" type="search" autocomplete="off" spellcheck="false" placeholder="Filter icons" aria-label="Filter icons" />
			</div>
			<p class="sr" role="status">{{ copied ? `Copied ${copied}` : `${shown.length} icons` }}</p>
			<ul v-if="shown.length" class="ico-grid">
				<li v-for="n in shown" :key="n">
					<button class="ico-tile" type="button" :aria-label="`Copy ${n}`" @click="copy(n)">
						<EcoIcon :name="n" />
						<span class="caption">{{ copied === n ? "Copied" : n }}</span>
					</button>
				</li>
			</ul>
			<p v-else class="body-sm">No icon in this set matches “{{ query }}”. Search the full set at remixicon.com and use the name without ri-.</p>
		</section>

		<PropsTable :rows="rows" />
	</DocPage>
</template>

<style scoped>
.ico-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 8px; }
.ico-tile { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 8px 12px;
	background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-md); color: var(--text-primary); cursor: pointer;
	transition: background var(--dur-hover) var(--ease-ui); }
.ico-tile:hover { background: var(--surface-sunken); }
.ico-tile :deep(i) { font-size: 22px; line-height: 1; }
.ico-tile .caption { color: var(--text-secondary); text-align: center; overflow-wrap: anywhere; }
</style>
