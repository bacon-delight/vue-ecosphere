<script setup lang="ts">
import { ref } from "vue";
import { EcoIconButton } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const starred = ref(true);
const unstarred = ref(false);

const refreshing = ref(false);
function refresh() {
	refreshing.value = true;
	setTimeout(() => (refreshing.value = false), 2000);
}

const basic = `<EcoIconButton label="Notifications" icon="notification-3-line" tip="Notifications" dot />
<EcoIconButton label="Filter requests" icon="filter-3-line" tip="Filter" size="sm" />
<EcoIconButton label="Save record" icon="bookmark-line" tip="Save record" outlined />`;
const basicReact = `<EcoIconButton label="Notifications" icon="notification-3-line" tip="Notifications" dot />
<EcoIconButton label="Filter requests" icon="filter-3-line" tip="Filter" size="sm" />
<EcoIconButton label="Save record" icon="bookmark-line" tip="Save record" outlined />`;

const star = `<EcoIconButton
  v-model:pressed="starred"
  star
  size="sm"
  label="Add star"
  label-pressed="Remove star"
  :tip="starred ? 'Starred' : 'Star'"
/>`;
const starReact = `const [starred, setStarred] = useState(false);

<EcoIconButton
  pressed={starred}
  onPressedChange={setStarred}
  star
  size="sm"
  label="Add star"
  labelPressed="Remove star"
  tip={starred ? "Starred" : "Star"}
/>`;

const loading = `<EcoIconButton label="Refresh requests" icon="refresh-line" tip="Refresh" :loading="refreshing" @click="refresh" />
<EcoIconButton label="Sync calendar" icon="loop-right-line" size="sm" outlined loading />`;
const loadingReact = `<EcoIconButton label="Refresh requests" icon="refresh-line" tip="Refresh" loading={refreshing} onClick={refresh} />
<EcoIconButton label="Sync calendar" icon="loop-right-line" size="sm" outlined loading />`;

const rows = [
	{ name: "label", type: "string", description: "Required. The accessible name (aria-label); the button has no visible text." },
	{ name: "icon", type: "string", description: "RemixIcon name. Defaults to star-line for a star toggle." },
	{ name: "iconPressed", type: "string", description: "Glyph while pressed — the filled variant (star-fill)." },
	{ name: "labelPressed", type: "string", description: "aria-label while pressed, e.g. “Remove star”." },
	{ name: "v-model:pressed", type: "boolean", description: "Bind it to make a toggle (aria-pressed + is-on). Leave unbound for an action.", react: { description: "Pass it (or defaultPressed) to make a toggle (aria-pressed + is-on). Leave both unset for an action." } },
	{ name: "size", type: '"md" | "sm"', default: '"md"', description: "36px or the small size for rows and toolbars." },
	{ name: "outlined", type: "boolean", default: "false", description: "Bordered variant (iconbtn--out)." },
	{ name: "star", type: "boolean", default: "false", description: "Star toggle (iconbtn--star)." },
	{ name: "dot", type: "boolean", default: "false", description: "Unread dot (iconbtn__dot)." },
	{ name: "tip", type: "string", description: "Hover tooltip (data-tip). Not a substitute for label." },
	{ name: "disabled", type: "boolean", default: "false", description: "Native disabled." },
	{ name: "loading", type: "boolean", default: "false", description: "The action is running: the glyph becomes a spinner, aria-busy is set and clicks (and toggles) are ignored. The label still names the action." },
];
</script>

<template>
	<DocPage
		group="Actions"
		title="Icon button"
		summary="Icon-only buttons: default, small, outlined, with an unread dot, and a star toggle."
		:components="['EcoIconButton']"
	>
		<DemoBlock
			title="Default, small and outlined"
			description="Every icon-only button needs an aria-label, so label is required. The tooltip is extra, never a replacement for it."
			:code="basic"
			:react="basicReact"
		>
			<EcoIconButton label="Notifications" icon="notification-3-line" tip="Notifications" dot />
			<EcoIconButton label="Filter requests" icon="filter-3-line" tip="Filter" size="sm" />
			<EcoIconButton label="Save record" icon="bookmark-line" tip="Save record" outlined />
		</DemoBlock>

		<DemoBlock
			title="Star on / off"
			description="A toggled-on icon takes the filled glyph (ri-star-fill against ri-star-line); is-on carries the colour change only."
			:code="star"
			:react="starReact"
		>
			<div style="display: inline-flex; gap: 8px">
				<EcoIconButton v-model:pressed="starred" star size="sm" label="Add star" label-pressed="Remove star" :tip="starred ? 'Starred' : 'Star'" />
				<EcoIconButton v-model:pressed="unstarred" star size="sm" label="Add star" label-pressed="Remove star" :tip="unstarred ? 'Starred' : 'Star'" />
			</div>
		</DemoBlock>

		<DemoBlock
			title="Loading"
			description="The glyph becomes the spinner while the action runs; the button keeps its label and focus and ignores clicks."
			:code="loading"
			:react="loadingReact"
		>
			<div style="display: inline-flex; gap: 8px">
				<EcoIconButton label="Refresh requests" icon="refresh-line" tip="Refresh" :loading="refreshing" @click="refresh" />
				<EcoIconButton label="Sync calendar" icon="loop-right-line" size="sm" outlined loading />
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
