<script setup lang="ts">
/**
 * AccountMenu — the signed-in user's control for the `EcoAppShell` `#user` slot: one compact row
 * (avatar, name over a muted detail, a chevron) that opens a menu of account actions. In the sidebar
 * foot (`topbarStyle="none"`) the menu opens upward; in the rail only the avatar shows.
 */
import { computed } from "vue";
import EcoAvatar from "../display/EcoAvatar.vue";
import EcoIcon from "../general/EcoIcon.vue";
import EcoMenu from "../feedback/EcoMenu.vue";
import type { EcoMenuItem } from "../feedback/types";

defineOptions({ name: "EcoAccountMenu" });

const props = defineProps<{
	/** The signed-in user's name. */
	name: string;
	/** Second line: a role or an email. */
	detail?: string;
	/** Avatar photo URL, shown in place of the initials. */
	src?: string;
	/** Avatar initials; the first letters of the first two words of `name` by default. */
	initials?: string;
	/** Menu entries, as `EcoMenu` takes them. */
	items: EcoMenuItem[];
	/** Accessible name of the button; `Account, <name>` by default. */
	label?: string;
}>();

const emit = defineEmits<{
	/** An entry was chosen: its `value`, or its `label` without one. */
	select: [value: string | number];
}>();

const letters = computed(
	() =>
		props.initials ??
		props.name
			.trim()
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w.charAt(0))
			.join("")
			.toUpperCase(),
);
const accessibleName = computed(() => props.label ?? `Account, ${props.name}`);

function onSelect(item: EcoMenuItem) {
	emit("select", item.value ?? item.label ?? "");
}
</script>

<template>
	<EcoMenu :items="items" :label="accessibleName" style="display: block; min-width: 0" @select="onSelect">
		<template #trigger="{ attrs }">
			<button v-bind="attrs" class="acct" type="button" :aria-label="accessibleName">
				<EcoAvatar size="sm" :src="src">{{ letters }}</EcoAvatar>
				<span class="acct__who">
					<span class="acct__name">{{ name }}</span>
					<span v-if="detail" class="acct__detail">{{ detail }}</span>
				</span>
				<EcoIcon name="expand-up-down-line" class="acct__chev" />
			</button>
		</template>
		<template #head>
			<slot name="head">
				<div class="acct__head">
					<span class="acct__name">{{ name }}</span>
					<span v-if="detail" class="acct__detail">{{ detail }}</span>
				</div>
			</slot>
		</template>
	</EcoMenu>
</template>
