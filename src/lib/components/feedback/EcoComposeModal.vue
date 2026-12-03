<script setup lang="ts">
/**
 * ComposeModal — the centred new-message window for long-form composition: To (with Cc and
 * Bcc on demand), Subject, the message, a formatting bar, and a footer with Send (and an
 * optional schedule split), attach and discard. Put record context in the `rail` slot.
 * Use Dialog for short decisions and Drawer for a record read beside the list.
 * While the message goes out, set `sendLoading`: Send shows its spinner and the window stays
 * open (×, Discard and Escape do nothing) until you close it or clear the flag.
 */
import { computed, ref } from "vue";
import EcoSpinner from "./EcoSpinner.vue";
import { useEcoId } from "../../composables/useEcoId";
import { useModalOverlay } from "./overlay";
import type { EcoComposeFormat } from "./types";

defineOptions({ name: "EcoComposeModal" });

const props = withDefaults(
	defineProps<{
		title?: string;
		toPlaceholder?: string;
		subjectPlaceholder?: string;
		bodyPlaceholder?: string;
		sendLabel?: string;
		/** Show the schedule-send chevron beside Send (emits `schedule`). */
		schedulable?: boolean;
		/** Scheduled time shown in the footer (`cwhen`), e.g. "Tomorrow, 09:00". */
		when?: string;
		/** Allow sending even when To or the message is empty. */
		sendEnabled?: boolean;
		/**
		 * The send is running: Send shows a spinner (`aria-busy`, clicks ignored), the schedule
		 * chevron is held, and ×, Discard and Escape do nothing. Close the window yourself when it
		 * succeeds; clear the flag on failure so the draft stays and the user can retry.
		 */
		sendLoading?: boolean;
		/** Close on a scrim click (default false: a draft is not thrown away by a stray click). */
		dismissible?: boolean;
	}>(),
	{
		title: "New message",
		toPlaceholder: "Search your directory, or type an address",
		subjectPlaceholder: "What is this about?",
		bodyPlaceholder: "Write your message",
		sendLabel: "Send",
		schedulable: true,
		sendEnabled: false,
		sendLoading: false,
		dismissible: false,
	},
);

const open = defineModel<boolean>("open", { default: false });
const to = defineModel<string>("to", { default: "" });
const cc = defineModel<string>("cc", { default: "" });
const bcc = defineModel<string>("bcc", { default: "" });
const subject = defineModel<string>("subject", { default: "" });
const body = defineModel<string>("body", { default: "" });

const emit = defineEmits<{
	send: [message: { to: string; cc: string; bcc: string; subject: string; body: string }];
	schedule: [];
	attach: [];
	discard: [];
	format: [kind: EcoComposeFormat];
	close: [];
}>();

const panel = ref<HTMLElement | null>(null);
const titleId = useEcoId("cmodal-t");
const showCc = ref(false);
const showBcc = ref(false);
const showFmt = ref(false);

const canSend = computed(() => props.sendEnabled || (to.value.trim() !== "" && (body.value.trim() !== "" || subject.value.trim() !== "")));

const FORMATS: { k: EcoComposeFormat; icon: string; label: string; sep?: boolean }[] = [
	{ k: "b", icon: "ri-bold", label: "Bold" },
	{ k: "i", icon: "ri-italic", label: "Italic" },
	{ k: "u", icon: "ri-underline", label: "Underline", sep: true },
	{ k: "ul", icon: "ri-list-unordered", label: "Bulleted list" },
	{ k: "ol", icon: "ri-list-ordered", label: "Numbered list" },
	{ k: "quote", icon: "ri-quote-text", label: "Quote", sep: true },
	{ k: "link", icon: "ri-link", label: "Insert link" },
	{ k: "clear", icon: "ri-format-clear", label: "Clear formatting" },
];

/* Every user route out (×, Discard, Escape, scrim) is held while the send runs. */
function close() {
	if (props.sendLoading) return;
	open.value = false;
	emit("close");
}
function send() {
	if (!canSend.value || props.sendLoading) return;
	emit("send", { to: to.value, cc: cc.value, bcc: bcc.value, subject: subject.value, body: body.value });
}
function schedule() {
	if (!props.sendLoading) emit("schedule");
}
function discard() {
	if (props.sendLoading) return;
	emit("discard");
	close();
}

const { rendered, shown } = useModalOverlay(open, panel, { onEscape: close, skipInitial: ".cmodal__x" });
</script>

<template>
	<Teleport to="body">
		<template v-if="rendered">
			<div class="cscrim" :class="{ 'is-open': shown }" @click="dismissible && close()"></div>
			<div
				ref="panel"
				class="cmodal"
				:class="{ 'is-open': shown, 'has-rail': !!$slots.rail }"
				role="dialog"
				aria-modal="true"
				:aria-labelledby="titleId"
				tabindex="-1"
			>
				<div class="cbody">
					<div class="cmodal__h">
						<h2 :id="titleId" class="cmodal__t">{{ title }}</h2>
						<button class="iconbtn iconbtn--sm cmodal__x" type="button" aria-label="Close compose" :disabled="sendLoading" @click="close">
							<i class="ri-close-line" aria-hidden="true"></i>
						</button>
					</div>

					<div class="cfield">
						<span class="cfield__l">To</span>
						<div class="cfield__slot">
							<slot name="to">
								<input v-model="to" class="cfield__in" type="text" autocomplete="off" :placeholder="toPlaceholder" aria-label="To" />
							</slot>
						</div>
						<div class="cfield__a">
							<button class="cc" type="button" :aria-pressed="showCc ? 'true' : 'false'" @click="showCc = !showCc">Cc</button>
							<button class="cc" type="button" :aria-pressed="showBcc ? 'true' : 'false'" @click="showBcc = !showBcc">Bcc</button>
						</div>
					</div>
					<div class="cfield" :hidden="!showCc">
						<span class="cfield__l">Cc</span>
						<input v-model="cc" class="cfield__in" type="text" autocomplete="off" aria-label="Cc" />
					</div>
					<div class="cfield" :hidden="!showBcc">
						<span class="cfield__l">Bcc</span>
						<input v-model="bcc" class="cfield__in" type="text" autocomplete="off" aria-label="Bcc" />
					</div>
					<div class="cfield cfield--subj">
						<span class="cfield__l">Subject</span>
						<input v-model="subject" class="cfield__in" type="text" autocomplete="off" :placeholder="subjectPlaceholder" aria-label="Subject" />
					</div>

					<div class="cwrite">
						<textarea v-model="body" class="cwrite__in" aria-label="Message" :placeholder="bodyPlaceholder"></textarea>
					</div>

					<div class="fmt" :hidden="!showFmt" role="toolbar" aria-label="Formatting">
						<template v-for="f in FORMATS" :key="f.k">
							<button class="iconbtn" type="button" :aria-label="f.label" :title="f.label" @click="emit('format', f.k)">
								<i :class="f.icon" aria-hidden="true"></i>
							</button>
							<span v-if="f.sep" class="fmt__sep" aria-hidden="true"></span>
						</template>
					</div>

					<div class="cfoot">
						<div class="split-btn">
							<button
								class="btn btn--primary btn--sm"
								:class="{ 'is-loading': sendLoading && canSend }"
								type="button"
								:disabled="!canSend"
								:aria-busy="sendLoading ? 'true' : undefined"
								:aria-disabled="sendLoading && canSend ? 'true' : undefined"
								@click="send"
							>
								<EcoSpinner v-if="sendLoading" label="" />
								<i v-else class="ri-send-plane-line" aria-hidden="true"></i><span>{{ sendLabel }}</span>
							</button>
							<button
								v-if="schedulable"
								class="split-btn__c"
								type="button"
								aria-label="Schedule send"
								aria-haspopup="menu"
								aria-expanded="false"
								:disabled="!canSend"
								:aria-disabled="sendLoading && canSend ? 'true' : undefined"
								@click="schedule"
							>
								<i class="ri-arrow-down-s-line" aria-hidden="true"></i>
							</button>
						</div>
						<button
							class="iconbtn iconbtn--sm"
							type="button"
							aria-label="Formatting options"
							title="Formatting"
							:aria-pressed="showFmt ? 'true' : 'false'"
							@click="showFmt = !showFmt"
						>
							<i class="ri-font-size" aria-hidden="true"></i>
						</button>
						<button class="iconbtn iconbtn--sm" type="button" aria-label="Attach a file" title="Attach a file" @click="emit('attach')">
							<i class="ri-attachment-2" aria-hidden="true"></i>
						</button>
						<div class="cwhen" :hidden="!when">{{ when }}</div>
						<div class="cfoot__sp"></div>
						<button
							class="iconbtn iconbtn--sm"
							type="button"
							aria-label="Discard request"
							title="Discard request"
							:disabled="sendLoading"
							@click="discard"
						>
							<i class="ri-delete-bin-line" aria-hidden="true"></i>
						</button>
					</div>
				</div>

				<aside v-if="$slots.rail" class="crail" aria-label="About this record">
					<div class="crail__scroll"><div class="crail__in"><slot name="rail" /></div></div>
				</aside>
			</div>
		</template>
	</Teleport>
</template>
