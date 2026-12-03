<script setup lang="ts">
/**
 * ListRow — the workhorse list row: leading star toggle, avatar, a title/subtitle/preview
 * block that truncates, a status badge, meta and an overflow button. Unread by default;
 * `read` settles it back. Order inside the body is fixed: title, unread dot, subtitle,
 * em-dash, preview — only the preview truncates.
 */
import { useSlots } from "vue";
import { useEcoId } from "../../composables/useEcoId";
import type { EcoDataBadgeTone } from "./types";

defineOptions({ name: "EcoListRow" });

const props = withDefaults(
	defineProps<{
		title?: string;
		subtitle?: string;
		preview?: string;
		/** Avatar initials; the `#avatar` slot overrides it. */
		initials?: string;
		/** Settled (read) row. Unread rows show the dot and an `sr` "Unread". */
		read?: boolean;
		/** Selected row (`is-sel`). */
		selected?: boolean;
		/** Show the leading star toggle. */
		starrable?: boolean;
		/** Status badge tone; pair with `statusLabel`, or use the `#badge` slot. */
		status?: EcoDataBadgeTone;
		statusLabel?: string;
		/** Show the badge dot (the neutral "Archived" badge in the artifact has none). */
		statusDot?: boolean;
		/** Time or date at the end of the row. */
		meta?: string;
		/** Show the overflow button. */
		moreButton?: boolean;
		/** `aria-expanded` of the overflow button while its menu is open. */
		moreExpanded?: boolean;
	}>(),
	{ starrable: true, statusDot: true, moreButton: true },
);

const starred = defineModel<boolean>("starred", { default: false });

const emit = defineEmits<{
	open: [event: MouseEvent | KeyboardEvent];
	more: [event: MouseEvent];
}>();

function onKey(e: KeyboardEvent) {
	if (e.target !== e.currentTarget) return;
	if (e.key === "Enter" || e.key === " ") {
		e.preventDefault();
		emit("open", e);
	}
}
function onClick(e: MouseEvent) {
	emit("open", e);
}
function toggleStar() {
	starred.value = !starred.value;
}
const name = () => props.title ?? "";
/* With a `#title` slot the row's name is markup, not a string: the buttons are then named by their
   own word plus the title element (`aria-labelledby` = self + title). */
const slots = useSlots();
const uid = useEcoId("lr");
const titleId = `${uid}-t`;
const starId = `${uid}-star`;
const moreId = `${uid}-more`;
const slotTitle = () => !!slots.title;
</script>

<template>
	<div class="listrow" :class="{ 'is-read': read, 'is-sel': selected }" role="button" tabindex="0" @click="onClick" @keydown="onKey">
		<button
			v-if="starrable"
			class="iconbtn iconbtn--sm iconbtn--star listrow__lead"
			:class="{ 'is-on': starred }"
			type="button"
			:aria-pressed="starred"
			:id="slotTitle() ? starId : undefined"
			:aria-label="slotTitle() ? (starred ? 'Unstar' : 'Star') : `${starred ? 'Unstar' : 'Star'} ${name()}`"
			:aria-labelledby="slotTitle() ? `${starId} ${titleId}` : undefined"
			@click.stop="toggleStar"
			@keydown.stop
		>
			<i :class="starred ? 'ri-star-fill' : 'ri-star-line'" aria-hidden="true"></i>
		</button>
		<slot name="avatar">
			<span v-if="initials" class="avatar avatar--sm" aria-hidden="true">{{ initials }}</span>
		</slot>
		<span class="listrow__b">
			<span class="listrow__t" :id="slotTitle() ? titleId : undefined"><slot name="title">{{ title }}</slot></span>
			<template v-if="!read"><span class="listrow__dot" aria-hidden="true"></span><span class="sr">Unread</span></template>
			<span v-if="subtitle || $slots.subtitle" class="listrow__s"><slot name="subtitle">{{ subtitle }}</slot></span>
			<template v-if="preview || $slots.preview">
				<span class="listrow__dash" aria-hidden="true">—</span>
				<span class="listrow__p"><slot name="preview">{{ preview }}</slot></span>
			</template>
		</span>
		<slot name="badge">
			<span v-if="status && statusLabel" class="badge" :class="`badge--${status}`"
				><span v-if="statusDot" class="badge__dot" aria-hidden="true"></span>{{ statusLabel }}</span
			>
		</slot>
		<span v-if="meta || $slots.meta" class="listrow__meta"><slot name="meta">{{ meta }}</slot></span>
		<button
			v-if="moreButton"
			class="iconbtn iconbtn--sm listrow__more"
			type="button"
			aria-haspopup="menu"
			:aria-expanded="moreExpanded"
			:id="slotTitle() ? moreId : undefined"
			:aria-label="slotTitle() ? 'Actions for' : `Actions for ${name()}`"
			:aria-labelledby="slotTitle() ? `${moreId} ${titleId}` : undefined"
			@click.stop="emit('more', $event)"
			@keydown.stop
		>
			<i class="ri-more-2-fill" aria-hidden="true"></i>
		</button>
	</div>
</template>
