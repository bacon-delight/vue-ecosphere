<script setup lang="ts">
/**
 * Dialog — the centred modal: a title with one line of what it is for, a scrolling body,
 * and a footer whose last button commits. Name the consequence on the commit button
 * ("Add destination", "Delete destination"), never "OK". A destructive dialog puts
 * `btn--danger` in that position and its subtitle says what is lost.
 * While the commit runs, set `confirmLoading`: the commit button shows its spinner and the dialog
 * stays put (Cancel, ×, Escape and the scrim do nothing) until you close it or clear the flag.
 * A dialog that must be answered (a consent gate, a required step) sets `closable` to false: no ×,
 * and Escape and the scrim do nothing, so only the footer's own buttons close it.
 */
import { computed, ref, useSlots, watch } from "vue";
import EcoButton from "../actions/EcoButton.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useModalOverlay } from "./overlay";

defineOptions({ name: "EcoDialog" });

const props = withDefaults(
	defineProps<{
		title: string;
		/** One line of what the dialog is for (`dlg__s`). For a destructive dialog: what is lost. */
		subtitle?: string;
		/** The commit button becomes `btn--danger`. */
		danger?: boolean;
		/** 720px panel for a two-column form (`dlg--wide`). */
		wide?: boolean;
		/** Commit button label. Omit to render no default footer buttons. */
		confirmLabel?: string;
		cancelLabel?: string;
		confirmDisabled?: boolean;
		/**
		 * The commit is running: the commit button shows `loading` (spinner, `aria-busy`, clicks
		 * ignored), Cancel and × are disabled, and Escape and the scrim do nothing. Set `open` to
		 * false yourself when it succeeds; clear the flag on failure so the user can retry or cancel.
		 */
		confirmLoading?: boolean;
		/** Left-hand footer note (`dlg__n`), e.g. "* Required". Without it the footer uses `dlg__f--end`. */
		note?: string;
		/** Close on a scrim click (default true). */
		dismissible?: boolean;
		/**
		 * Offer the implicit ways out: the × button, Escape and the scrim (default true). Set false for
		 * a dialog that must be answered; only the footer's buttons (Cancel, `close` from `#footer`) close it.
		 */
		closable?: boolean;
		/**
		 * The dialog interrupts to ask for a decision, like a confirmation (`role="alertdialog"`).
		 * Screen readers then read the subtitle with the title as soon as it opens.
		 */
		alert?: boolean;
		closeLabel?: string;
	}>(),
	{
		danger: false,
		wide: false,
		cancelLabel: "Cancel",
		confirmDisabled: false,
		confirmLoading: false,
		dismissible: true,
		closable: true,
		alert: false,
		closeLabel: "Close",
	},
);

const open = defineModel<boolean>("open", { default: false });
const emit = defineEmits<{ confirm: []; cancel: []; close: [] }>();
const slots = useSlots();

const panel = ref<HTMLElement | null>(null);
const titleId = useEcoId("dlg-t");
const subtitleId = useEcoId("dlg-s");

/* Every user route out (×, Escape, scrim, Cancel) is held while the commit runs. */
function close() {
	if (props.confirmLoading) return;
	open.value = false;
	emit("close");
}
/* The implicit routes out (×, Escape, scrim) are offered only while the dialog is closable. */
function dismiss() {
	if (props.closable) close();
}
function cancel() {
	if (props.confirmLoading) return;
	emit("cancel");
	close();
}
function confirm() {
	if (props.confirmLoading || props.confirmDisabled) return;
	emit("confirm");
}

/* Once the body scrolls, the header takes a divider so scrolled content never reads as running under the title. */
const scrolled = ref(false);
function onBodyScroll(e: Event) {
	scrolled.value = (e.target as HTMLElement).scrollTop > 0;
}
watch(open, (v) => {
	if (v) scrolled.value = false;
});

const { rendered, shown } = useModalOverlay(open, panel, { onEscape: dismiss, skipInitial: ".dlg__x" });

/* The subtitle describes the dialog, so it is read with the title rather than only when reached. */
const hasSubtitle = computed(() => !!props.subtitle || !!slots.subtitle);
const hasNote = computed(() => !!props.note || !!slots.note);
const hasFooter = computed(() => !!slots.footer || !!props.confirmLabel);
</script>

<template>
	<Teleport to="body">
		<template v-if="rendered">
			<div class="dlgscrim" :class="{ 'is-open': shown }" @click="dismissible && dismiss()"></div>
			<div
				ref="panel"
				class="dlg"
				:class="{ 'is-open': shown, 'dlg--wide': wide }"
				:role="alert ? 'alertdialog' : 'dialog'"
				aria-modal="true"
				:aria-labelledby="titleId"
				:aria-describedby="hasSubtitle ? subtitleId : undefined"
				tabindex="-1"
			>
				<div class="dlg__h" :class="{ 'is-scrolled': scrolled }">
					<h2 :id="titleId" class="dlg__t"><slot name="title">{{ title }}</slot></h2>
					<p v-if="hasSubtitle" :id="subtitleId" class="dlg__s"><slot name="subtitle">{{ subtitle }}</slot></p>
					<button
						v-if="closable"
						class="iconbtn iconbtn--sm dlg__x"
						type="button"
						:aria-label="closeLabel"
						:disabled="confirmLoading"
						@click="close"
					>
						<i class="ri-close-line" aria-hidden="true"></i>
					</button>
				</div>
				<div v-if="$slots.default" class="dlg__body" @scroll.passive="onBodyScroll">
					<slot />
				</div>
				<div v-if="hasFooter" class="dlg__f" :class="{ 'dlg__f--end': !hasNote && !$slots.footer }">
					<p v-if="hasNote" class="dlg__n"><slot name="note">{{ note }}</slot></p>
					<slot name="footer" :close="close" :cancel="cancel">
						<EcoButton variant="tertiary" size="sm" :disabled="confirmLoading" @click="cancel">{{ cancelLabel }}</EcoButton>
						<EcoButton
							:variant="danger ? 'danger' : 'primary'"
							size="sm"
							:disabled="confirmDisabled"
							:loading="confirmLoading"
							@click="confirm"
						>
							{{ confirmLabel }}
						</EcoButton>
					</slot>
				</div>
			</div>
		</template>
	</Teleport>
</template>
