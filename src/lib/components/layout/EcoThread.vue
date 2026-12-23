<script setup lang="ts">
/**
 * Thread — a chat-style conversation in the detail pane. The other party sits on the left in
 * the sunken surface, you on the right in the accent: the side does the work, so nobody has
 * to read a label to know who spoke. Consecutive messages from one side group into a burst
 * with one timestamp and one avatar. The message box is attach, one growing textarea and a
 * round send that is enabled only when there is text. A message can carry a muted note under its
 * text, `pending` adds a bubble for a reply still on its way, and `disabled` locks the composer.
 * A message marked `rich` also shows the `#rich` slot's content (a table, a chart) at the pane's
 * width.
 *
 * It renders its own `.split.is-open` wrapper, which is what makes the detail pane visible.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useScrollable } from "../../composables/useScrollable";
import EcoIcon from "../general/EcoIcon.vue";
import type { StatusTone } from "../../types";
import type { ThreadDay, ThreadItem, ThreadMessage } from "./types";

defineOptions({ name: "EcoThread" });

const props = withDefaults(
	defineProps<{
		/** The other party's name in the header. */
		name: string;
		/** Their role and organisation (`th__h`). */
		hint?: string;
		/** Their initials; derived from `name` when omitted. */
		initials?: string;
		/** Your initials on your bubbles. */
		myInitials?: string;
		/** Messages and day dividers, oldest first. */
		messages?: ThreadItem[];
		/** Status badge in the bar under the header. */
		status?: string;
		statusTone?: StatusTone;
		/** Muted text at the end of the status bar ("Last reply 2h ago"). */
		last?: string;
		/** Every message in one column with a name label (narrow panes). */
		stacked?: boolean;
		/** Your bubbles in the accent tint with dark ink instead of a solid fill. */
		tint?: boolean;
		/** Hide avatars. */
		noAvatars?: boolean;
		/** A timestamp on every message, not just the last of a burst. */
		stamps?: boolean;
		/** Composer placeholder; defaults to "Message <first name>". */
		placeholder?: string;
		/**
		 * A reply on its way: an extra bubble on the other side. A string is its text; `true` says "Working…".
		 * Passing it at all, `false` included, renders the live region the bubble is announced from, so
		 * pass it from the start: a region that arrives already filled is not reliably announced.
		 * An empty string counts as `true`, as Vue casts it; pass `false` when nothing is pending.
		 */
		pending?: boolean | string;
		/** Lock the composer: nothing can be typed or sent. */
		disabled?: boolean;
		/** Hide the attach button. */
		noAttach?: boolean;
		/** Show the record-details and close buttons in the header. */
		actions?: boolean;
		/** Height of the pane, e.g. "640px". Omit to size to the parent. */
		height?: string;
	}>(),
	// `pending: undefined` keeps Vue from casting an absent boolean to `false`: absent means no live region.
	{ messages: () => [], statusTone: "neutral", myInitials: "Me", actions: true, pending: undefined },
);

const emit = defineEmits<{
	send: [text: string];
	attach: [];
	details: [];
	close: [];
}>();

/** The composer's draft (`v-model:draft`). */
const draft = defineModel<string>("draft", { default: "" });

// The first letter or digit of the first two words that have one, so "(North)" gives N, as in EcoAvatar.
const initialsOf = (n: string) =>
	n
		.split(/\s+/)
		.flatMap((w) => w.match(/[\p{L}\p{N}]/u) ?? [])
		.slice(0, 2)
		.join("")
		.toUpperCase();

const theirInitials = computed(() => props.initials ?? initialsOf(props.name));
const firstName = computed(() => props.name.split(/\s+/)[0] ?? props.name);
const ph = computed(() => props.placeholder ?? `Message ${firstName.value}`);

const pendingText = computed(() => (props.pending === true ? "Working…" : props.pending || ""));

const isDay = (i: ThreadItem): i is ThreadDay => "day" in i;

const rows = computed(() =>
	props.messages.map((item, i) => {
		if (isDay(item)) return { kind: "day" as const, key: `d${i}`, day: item.day };
		const m = item as ThreadMessage;
		const prev = props.messages[i - 1];
		const next = props.messages[i + 1];
		const sameSide = (o: ThreadItem | undefined) => !!o && !isDay(o) && !!o.mine === !!m.mine;
		return {
			kind: "msg" as const,
			key: m.id ?? `m${i}`,
			m,
			cls: {
				"bubble--me": !!m.mine,
				"bubble--cont": sameSide(prev),
				"bubble--last": !sameSide(next),
				"bubble--rich": !!m.rich,
			},
			who: m.who ?? (m.mine ? "You" : firstName.value),
			av: m.initials ?? (m.mine ? props.myInitials : theirInitials.value),
		};
	}),
);

const chatCls = computed(() => ({
	"chat--stacked": props.stacked,
	"chat--tint": props.tint,
	"chat--noav": props.noAvatars,
	"chat--stamps": props.stamps,
}));

const scrollEl = ref<HTMLElement | null>(null);
/* While the messages scroll, the list is a tab stop, so the arrow keys can scroll it. */
const scrollable = useScrollable(scrollEl);
const input = ref<HTMLTextAreaElement | null>(null);

/* A rich message can be taller than the pane, so it is shown from its start, and it can grow after
   it is placed (a chart measures its width, then redraws), so it is followed until the person
   scrolls: that shows as `scrollTop` no longer where it was put. */
let follower: ResizeObserver | undefined;
let followed: Element | undefined;
let placed = 0;

function unfollow() {
	follower?.disconnect();
	follower = followed = undefined;
}

/** The key of the newest message, while it is a rich one. */
const newestRich = computed(() => {
	const r = rows.value[rows.value.length - 1];
	return r?.kind === "msg" && r.m.rich ? r.key : undefined;
});
watch(newestRich, unfollow);
onBeforeUnmount(unfollow);

function toEnd() {
	const list = scrollEl.value;
	if (!list) return;
	list.scrollTop = list.scrollHeight;
	const all = !pendingText.value && newestRich.value !== undefined ? list.querySelectorAll(".bubble--rich") : undefined;
	const message = all?.[all.length - 1];
	if (!message) return unfollow();
	const above = message.getBoundingClientRect().top - list.getBoundingClientRect().top;
	if (above < 0) list.scrollTop += above;
	placed = list.scrollTop;
	if (message === followed || typeof ResizeObserver === "undefined") return;
	unfollow();
	followed = message;
	follower = new ResizeObserver(() => {
		if (Math.abs(list.scrollTop - placed) > 1) unfollow();
		else toEnd();
	});
	follower.observe(message);
}

// Keep the newest message, or the pending reply, in view.
watch([() => props.messages.length, pendingText], async () => {
	await nextTick();
	toEnd();
});
// A thread opened while a reply is still on its way starts at that reply.
onMounted(() => {
	if (pendingText.value) toEnd();
});

/* Disabling the focused box drops focus to the page, so give it back on unlock, unless the person
   has since moved to another control. The read on locking runs before the DOM is patched, while
   the box still holds focus. */
let refocus = false;
watch(
	() => props.disabled,
	async (locked) => {
		if (locked) refocus = !!input.value && document.activeElement === input.value;
		else if (refocus) {
			await nextTick();
			const at = document.activeElement;
			if (!at || at === document.body) input.value?.focus();
		}
	},
);

/* The avatar rises by the note under a message's text (`--note-h` in the stylesheet). A note wraps
   with the pane, so its height is measured; CSS has no way to name it. */
const noteObservers = new WeakMap<Element, ResizeObserver>();
const vNoteHeight = {
	mounted(el: HTMLElement) {
		const tell = () => el.closest<HTMLElement>(".bubble")?.style.setProperty("--note-h", `${el.offsetHeight}px`);
		tell();
		if (typeof ResizeObserver === "undefined") return;
		const ro = new ResizeObserver(tell);
		ro.observe(el);
		noteObservers.set(el, ro);
	},
	unmounted(el: HTMLElement) {
		noteObservers.get(el)?.disconnect();
	},
};

function grow() {
	const el = input.value;
	if (!el) return;
	el.style.height = "auto";
	el.style.height = `${el.scrollHeight}px`;
}

function send() {
	const text = draft.value.trim();
	if (!text || props.disabled) return;
	emit("send", text);
	draft.value = "";
	nextTick(grow);
}

function onKey(e: KeyboardEvent) {
	if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
		e.preventDefault();
		send();
	}
}
</script>

<template>
	<div class="split is-open" :style="{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', height }">
		<section class="detail" aria-label="Conversation">
			<div class="detail__in">
				<div class="th__head">
					<span class="avatar" aria-hidden="true">{{ theirInitials }}</span>
					<div class="th__b">
						<p class="th__n"><span>{{ name }}</span></p>
						<p v-if="hint" class="th__h">{{ hint }}</p>
					</div>
					<div class="th__acts">
						<slot name="actions">
							<template v-if="actions">
								<button class="iconbtn iconbtn--sm" type="button" data-tip="Record details" aria-label="Record details" @click="emit('details')">
									<EcoIcon name="user-line" />
								</button>
								<button class="iconbtn iconbtn--sm" type="button" data-tip="Close" aria-label="Close conversation" @click="emit('close')">
									<EcoIcon name="close-line" />
								</button>
							</template>
						</slot>
					</div>
				</div>
				<div v-if="status || last || $slots.status" class="th__bar">
					<slot name="status">
						<span v-if="status" class="badge" :class="`badge--${statusTone}`"><span class="badge__dot" aria-hidden="true"></span>{{ status }}</span>
					</slot>
					<span v-if="last" class="thread__last">{{ last }}</span>
				</div>
				<div
					ref="scrollEl"
					class="th__scroll"
					style="padding: 0"
					:tabindex="scrollable ? 0 : undefined"
					:role="scrollable ? 'group' : undefined"
					:aria-label="scrollable ? 'Messages' : undefined"
				>
					<div class="chat" :class="chatCls">
						<slot>
							<template v-for="r in rows" :key="r.key">
								<span v-if="r.kind === 'day'" class="chat__day">{{ r.day }}</span>
								<article v-else class="bubble" :class="r.cls">
									<span class="avatar avatar--sm" aria-hidden="true">{{ r.av }}</span>
									<div class="bubble__b">
										<p v-if="r.m.text || !r.m.rich" class="bubble__t">{{ r.m.text }}</p>
										<div v-if="r.m.rich" class="bubble__rich"><slot name="rich" :message="r.m" /></div>
										<p v-if="r.m.note" v-note-height class="bubble__note">{{ r.m.note }}</p>
										<p class="bubble__meta"><span class="bubble__who">{{ r.who }}</span><span v-if="r.m.time">{{ r.m.time }}</span></p>
									</div>
								</article>
							</template>
						</slot>
						<div v-if="pending !== undefined" class="thread__live" role="status" aria-live="polite">
							<div v-if="pendingText" class="bubble bubble--pending">
								<span class="avatar avatar--sm" aria-hidden="true">{{ theirInitials }}</span>
								<div class="bubble__b">
									<p class="bubble__t">
										<span v-for="n in 3" :key="n" class="bubble__dot" aria-hidden="true"></span>{{ pendingText }}
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>
				<slot name="composer">
					<div class="chatbox">
						<button v-if="!noAttach" class="iconbtn iconbtn--sm" type="button" data-tip="Attach a file" aria-label="Attach a file" style="margin-bottom: 2px" :disabled="disabled" @click="emit('attach')">
							<EcoIcon name="attachment-2" />
						</button>
						<textarea
							ref="input"
							v-model="draft"
							class="chatbox__in"
							rows="1"
							:aria-label="ph"
							:placeholder="ph"
							:disabled="disabled"
							@input="grow"
							@keydown="onKey"
						></textarea>
						<button class="chatbox__send" type="button" aria-label="Send" :disabled="disabled || !draft.trim()" @click="send">
							<EcoIcon name="send-plane-2-fill" />
						</button>
					</div>
				</slot>
			</div>
		</section>
	</div>
</template>
