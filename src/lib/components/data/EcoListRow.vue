<script setup lang="ts">
/**
 * ListRow — the workhorse list row: leading star toggle, avatar, a title/subtitle/preview
 * block that truncates, a status badge, meta and an overflow button. Unread by default;
 * `read` settles it back. Order inside the body is fixed: title, unread dot, subtitle,
 * em-dash, preview — only the preview truncates.
 *
 * The title is the row's button: it takes Tab, Enter and Space, is described by the unread state,
 * subtitle, status and time, and its hit area is stretched over the whole row in CSS. The row itself
 * has no role and no handler, so its star and overflow buttons stay real buttons to a screen reader.
 */
import { computed, useSlots } from "vue";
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
const unreadId = `${uid}-u`;
const subId = `${uid}-s`;
const badgeId = `${uid}-b`;
const metaId = `${uid}-m`;
/** What the title button is described by: the rest of the row, less the preview. */
const describedby = computed(
	() =>
		[
			!props.read && unreadId,
			(props.subtitle || slots.subtitle) && subId,
			!slots.badge && props.status && props.statusLabel && badgeId,
			(props.meta || slots.meta) && metaId,
		]
			.filter(Boolean)
			.join(" ") || undefined,
);
</script>

<template>
	<div class="listrow" :class="{ 'is-read': read, 'is-sel': selected }">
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
			<button
				class="listrow__t"
				type="button"
				:id="slotTitle() ? titleId : undefined"
				:aria-describedby="describedby"
				:aria-current="selected ? 'true' : undefined"
				@click="onClick"
			>
				<slot name="title">{{ title }}</slot>
			</button>
			<template v-if="!read"><span class="listrow__dot" aria-hidden="true"></span><span :id="unreadId" class="sr">Unread</span></template>
			<span v-if="subtitle || $slots.subtitle" :id="subId" class="listrow__s"><slot name="subtitle">{{ subtitle }}</slot></span>
			<template v-if="preview || $slots.preview">
				<span class="listrow__dash" aria-hidden="true">—</span>
				<span class="listrow__p"><slot name="preview">{{ preview }}</slot></span>
			</template>
		</span>
		<slot name="badge">
			<span v-if="status && statusLabel" :id="badgeId" class="badge" :class="`badge--${status}`"
				><span v-if="statusDot" class="badge__dot" aria-hidden="true"></span>{{ statusLabel }}</span
			>
		</slot>
		<span v-if="meta || $slots.meta" :id="metaId" class="listrow__meta"><slot name="meta">{{ meta }}</slot></span>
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
