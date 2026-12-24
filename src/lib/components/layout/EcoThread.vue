<script setup lang="ts">
/**
 * Thread — a chat-style conversation in the detail pane. The other party sits on the left in
 * the sunken surface, you on the right in the accent: the side does the work, so nobody has
 * to read a label to know who spoke. Consecutive messages from one side group into a burst
 * with one timestamp and one avatar. The message box is attach, one growing textarea and a
 * round send that is enabled only when there is text. A message can carry a muted note under its
 * text, `pending` adds a bubble for a reply still on its way, and `disabled` locks the composer.
 * A message marked `rich` also shows the `#rich` slot's content (a table, a chart) at the pane's
 * width. A message's `files` are chips under its text, or alone when it has none. `attachments`
 * are the files waiting in the message box: Send waits while one is uploading or failed. With
 * them the attach button picks files, files can be dropped anywhere on the conversation or pasted
 * in the message box, and the thread only hands them to the app, filtered by `accept` and `maxFiles`.
 *
 * It renders its own `.split.is-open` wrapper, which is what makes the detail pane visible.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useSlots, watch } from "vue";
import { useScrollable } from "../../composables/useScrollable";
import { accepts } from "../display/files";
import EcoFileChip from "../display/EcoFileChip.vue";
import EcoIcon from "../general/EcoIcon.vue";
import type { StatusTone } from "../../types";
import type { ThreadAttachment, ThreadDay, ThreadFile, ThreadItem, ThreadMessage } from "./types";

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
		/** Hide the attach button and take no dropped or pasted files. */
		noAttach?: boolean;
		/** Files waiting in the message box, listed above the text. Passing it turns adding files on. */
		attachments?: ThreadAttachment[];
		/** Native `accept` for picked, dropped and pasted files, e.g. "image/png,.pdf". */
		accept?: string;
		/** Most files the message box holds, those already in it included. */
		maxFiles?: number;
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
	/** With `attachments`, the files just picked, dropped or pasted; without it, a bare press of the button. */
	attach: [files?: File[]];
	/** Files that `accept` or `maxFiles` turned away. */
	reject: [files: File[]];
	details: [];
	close: [];
	/** A file under a message was pressed. */
	"open-file": [file: ThreadFile];
	/** A file waiting in the message box was removed. Take it off `attachments`. */
	remove: [id: string];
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

/* Where the view is put, and how long it stays there.
   - A new message, or a reply that starts to be pending, puts it at the end. A rich message that is
     new and taller than the pane is shown from its first line instead, once nothing is pending.
   - In a thread with rich content the view is then kept there while anything in it changes size (a
     chart measures its width, then redraws), until the person scrolls.
   - A thread with no rich message only goes to the end, on a new message or a new pending text. */
let follower: ResizeObserver | undefined;
let following = false;
/** `scrollTop` as the view was last put, or as the browser moved it when the content shrank. */
let placed = 0;

const hasRich = computed(() => rows.value.some((r) => r.kind === "msg" && r.m.rich));
const newest = computed(() => rows.value[rows.value.length - 1]);
/** What tells one message from another. An index alone would match the messages of two conversations. */
const identity = (r: (typeof rows.value)[number]) =>
	r.kind === "msg" && r.m.id === undefined ? `${r.key} ${r.m.text} ${r.m.files?.map((f) => f.id)}` : r.key;

/* A rich message counts as new until the person sends something after it, or it is the newest again
   because a later one was taken back: a send that failed must leave them at their own words. */
let fromStart = true;
const keys = () => new Set(rows.value.map(identity));
let known = keys();

/** The person scrolled. Content that shrinks also lowers `scrollTop`, but only as far as the end. */
function moved(list: HTMLElement) {
	const by = list.scrollTop - placed;
	return by > 1 || (by < -1 && list.scrollHeight - list.clientHeight - list.scrollTop > 1);
}

function unfollow() {
	follower?.disconnect();
	follower = undefined;
	following = false;
	scrollEl.value?.style.removeProperty("overflow-anchor");
}
onBeforeUnmount(unfollow);

function onScroll() {
	const list = scrollEl.value;
	if (!list || !following) return;
	if (moved(list)) unfollow();
	// Only a move made by the browser: following a slow scroll by a pixel at a time would hide it.
	else if (list.scrollTop < placed - 1) placed = list.scrollTop;
}

function place() {
	const list = scrollEl.value;
	if (!list) return;
	list.scrollTop = list.scrollHeight;
	const last = newest.value;
	const all = last?.kind === "msg" && last.m.rich ? list.querySelectorAll(".bubble--rich") : undefined;
	const message = all?.[all.length - 1];
	if (message && fromStart && !pendingText.value) {
		const above = message.getBoundingClientRect().top - list.getBoundingClientRect().top;
		if (above < 0) list.scrollTop += above;
	}
	placed = list.scrollTop;
	following = true;
	if (follower || !hasRich.value || typeof ResizeObserver === "undefined") return;
	// The browser's own anchoring would move the view too, and look like the person scrolling.
	list.style.setProperty("overflow-anchor", "none");
	follower = new ResizeObserver(() => {
		// Hidden: there is no position to compare with, so the next size puts the view back.
		if (!list.scrollHeight) placed = NaN;
		else if (moved(list)) unfollow();
		else place();
	});
	// The newest message as well: it can grow by what an earlier one shrinks.
	for (const el of [list, list.firstElementChild, message]) if (el) follower.observe(el);
}

watch(
	[() => props.messages.length, pendingText, () => newest.value && identity(newest.value), hasRich],
	async ([length, pending, key], [lengthWas, pendingWas, keyWas]) => {
		const kept = following;
		const began = !!pending && !pendingWas;
		const isNew = key !== undefined && !known.has(key);
		if (key !== keyWas) {
			unfollow();
			fromStart = isNew;
			known = keys();
		} else if (began) fromStart = false;
		await nextTick();
		const resized = length !== lengthWas;
		// With rich content, only something new takes the view from a person who scrolled away.
		if (hasRich.value ? kept || began || (resized && isNew) : resized || pending !== pendingWas) place();
	},
);
/* The tray takes its room from the list, so a view at the end stays there, when files come and go
   and when one's state or reason changes its height. This runs before the DOM
   is patched, so it reads where the view was. While content is followed, the observer does it: a
   scroll from here would look to it like the person's. */
watch(
	() => JSON.stringify(props.attachments?.map((a) => [a.state, a.error])),
	async () => {
		const list = scrollEl.value;
		if (!list || follower || list.scrollHeight - list.clientHeight - list.scrollTop > 1) return;
		await nextTick();
		list.scrollTop = list.scrollHeight;
	},
);
// A thread opened while a reply is still on its way starts at that reply.
onMounted(() => {
	if (pendingText.value) place();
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

const blocked = computed(() => !!props.attachments?.some((a) => a.state === "uploading" || a.state === "failed"));

/* Files the person pressed remove on, and whether by keyboard or assistive technology (a click with
   no detail). Only those are reported as removed (sending empties the tray too), and only a
   keyboard removal hands focus to the message box: after a tap that would raise a phone's keyboard. */
const pressed = new Map<string, boolean>();
let byKey = false;
function noteClick(e: MouseEvent) {
	byKey = !e.detail;
}
function remove(id: string) {
	pressed.set(id, byKey);
	emit("remove", id);
}

/* What the tray's live region says. */
const said = ref("");
let listed = new Map(props.attachments?.map((a) => [a.id, a.name]));
/* Names are watched too, so that a file renamed in place is removed under the name it now has. Only a
   change in which files are listed is announced. */
watch(
	() => JSON.stringify(props.attachments?.map((a) => [a.id, a.name])),
	async () => {
		const now = new Map(props.attachments?.map((a) => [a.id, a.name]));
		const added = [...now].filter(([id]) => !listed.has(id)).map(([, name]) => name);
		const gone = [...listed].filter(([id]) => !now.has(id));
		listed = now;
		if (!added.length && !gone.length) return;
		const removed: string[] = [];
		let refocusBox = false;
		for (const [id, name] of gone) {
			const keyed = pressed.get(id);
			if (keyed === undefined) continue;
			pressed.delete(id);
			removed.push(name);
			refocusBox ||= keyed;
		}
		const next = [removed.length && `Removed ${removed.join(", ")}`, added.length && `Added ${added.join(", ")}`].filter(Boolean).join(". ");
		// The same words twice are not announced again, so empty the region first.
		if (next === said.value) {
			said.value = "";
			await nextTick();
		}
		said.value = next;
		await nextTick();
		const at = document.activeElement;
		if (refocusBox && (!at || at === document.body)) input.value?.focus();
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
	if (!text || props.disabled || blocked.value) return;
	// A remove the app never acted on is old news: clearing the tray now is the send.
	pressed.clear();
	emit("send", text);
	draft.value = "";
	nextTick(grow);
}

/* Adding files. The picker, a drop and a paste all end in `add`. */
const picker = ref<HTMLInputElement | null>(null);
const canAdd = computed(() => props.attachments !== undefined && !props.disabled && !props.noAttach);
const room = computed(() => (props.maxFiles === undefined ? Infinity : Math.max(0, props.maxFiles - (props.attachments?.length ?? 0))));

function add(list: Iterable<File>) {
	if (!canAdd.value) return;
	const files = Array.from(list);
	const taken = files.filter((f) => accepts(f, props.accept)).slice(0, room.value);
	const refused = files.filter((f) => !taken.includes(f));
	if (taken.length) emit("attach", taken);
	if (refused.length) emit("reject", refused);
}

function attach() {
	if (props.attachments === undefined) emit("attach");
	else picker.value?.click();
}

function onPick(e: Event) {
	const el = e.target as HTMLInputElement;
	add(el.files ?? []);
	el.value = ""; // so picking the same file again still fires change
}

/* A file may be dropped anywhere on the conversation: one that just misses the message box would
   otherwise open in the tab, and take the draft and the waiting files with it. A thread that cannot
   add one right now still cancels it, with no drop allowed. A composer of the app's own does its
   own adding. */
const slots = useSlots();
const fileOver = ref(false);
/* What is being dragged out of the conversation itself: an image or a chart in an answer is a file to
   the browser, and is not one the person means to attach. The event is kept, not its target: something
   around the thread may cancel it after we have heard it, and then no drag began. One redrawn mid-drag
   never reports its end, so it only counts while it is still on the page. */
let started: DragEvent | null = null;
const inside = () => !!started && !started.defaultPrevented && (started.target as Node).isConnected;
const isFileDrag = (e: DragEvent) => props.attachments !== undefined && !slots.composer && !inside() && !!e.dataTransfer?.types.includes("Files");

function onDragStart(e: DragEvent) {
	started = e;
}
/* Both ends are heard on the way down, so something in a slot that stops them cannot hide them. */
function onDragEnd() {
	started = null;
}

/** Both `dragenter` and `dragover`; the second repeats, so a mark cleared in error comes back. */
function onDrag(e: DragEvent) {
	// Something inside the pane (in a slot) may take files itself.
	const ours = isFileDrag(e) && !e.defaultPrevented;
	fileOver.value = ours;
	if (!ours) return;
	e.preventDefault();
	if (!canAdd.value) e.dataTransfer!.dropEffect = "none";
}
/* Where the drag went, not a count of enters and leaves: a message redrawn under the pointer never
   reports its leave. Nowhere (null) is out of the window, or a drag given up. */
function onDragLeave(e: DragEvent) {
	if (!(e.currentTarget as Node).contains(e.relatedTarget as Node | null)) fileOver.value = false;
}
function onDrop(e: DragEvent) {
	fileOver.value = false;
	const ours = isFileDrag(e) && !e.defaultPrevented;
	started = null;
	if (!ours) return;
	e.preventDefault();
	add(e.dataTransfer?.files ?? []);
}

/* The files a paste is meant to attach. A document or spreadsheet copies words, their formatting and
   a picture of them: with all three the person wants the words. Plain text alone beside a file is its
   name, as a file manager copies it. */
function pastedFiles(data: DataTransfer | null): File[] {
	if (!data?.files.length || (data.getData("text/plain") && data.getData("text/html"))) return [];
	return Array.from(data.files);
}

function onPaste(e: ClipboardEvent) {
	if (!canAdd.value) return;
	const files = pastedFiles(e.clipboardData);
	if (!files.length) return;
	e.preventDefault();
	add(files);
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
		<section class="detail" aria-label="Conversation" @dragenter="onDrag" @dragover="onDrag" @dragleave="onDragLeave" @drop="onDrop" @dragstart.capture="onDragStart" @dragend.capture="onDragEnd">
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
					@scroll.passive="onScroll"
				>
					<div class="chat" :class="chatCls">
						<slot>
							<template v-for="r in rows" :key="r.key">
								<span v-if="r.kind === 'day'" class="chat__day">{{ r.day }}</span>
								<article v-else class="bubble" :class="r.cls">
									<span class="avatar avatar--sm" aria-hidden="true">{{ r.av }}</span>
									<div class="bubble__b">
										<p v-if="r.m.files?.length ? r.m.text.trim() : r.m.text || !r.m.rich" class="bubble__t">{{ r.m.text }}</p>
										<div v-if="r.m.rich" class="bubble__rich"><slot name="rich" :message="r.m" /></div>
										<ul v-if="r.m.files?.length" class="bubble__files" aria-label="Attached files">
											<li v-for="f in r.m.files" :key="f.id">
												<EcoFileChip :name="f.name" :size="f.size" @open="emit('open-file', f)" />
											</li>
										</ul>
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
					<div
						class="chatbox"
						:class="{ 'chatbox--files': attachments?.length, 'is-dragover': fileOver && canAdd && room > 0 }"
						@paste="onPaste"
					>
						<ul v-if="attachments?.length" class="chatbox__files" aria-label="Files to send">
							<li v-for="a in attachments" :key="a.id" @click.capture="noteClick">
								<EcoFileChip
									:name="a.name"
									:size="a.size"
									:state="a.state"
									:error="a.error"
									:openable="false"
									:removable="!disabled"
									@remove="remove(a.id)"
								/>
							</li>
						</ul>
						<button v-if="!noAttach" class="iconbtn iconbtn--sm" type="button" data-tip="Attach a file" aria-label="Attach a file" style="margin-bottom: 2px" :disabled="disabled" @click="attach">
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
						<button class="chatbox__send" type="button" aria-label="Send" :disabled="disabled || blocked || !draft.trim()" @click="send">
							<EcoIcon name="send-plane-2-fill" />
						</button>
						<span v-if="attachments !== undefined" class="sr" role="status">{{ said }}</span>
						<input v-if="attachments !== undefined && !noAttach" ref="picker" type="file" hidden :accept="accept" :multiple="maxFiles !== 1" @change="onPick" />
					</div>
				</slot>
			</div>
		</section>
	</div>
</template>
