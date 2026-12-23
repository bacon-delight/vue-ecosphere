<script setup lang="ts">
/**
 * ChoicePrompt — a question with ready answers, and Other for the reader's own words.
 * It does not mark itself answered: set `disabled` in the `choose` handler, which stops a second
 * press, and `answer` once the text is sent. After a send that failed, clear `disabled`; the typed
 * words are still in the field.
 */
import { computed, nextTick, ref, watch } from "vue";
import EcoButton from "../actions/EcoButton.vue";
import { useEcoId } from "../../composables/useEcoId";

defineOptions({ name: "EcoChoicePrompt" });

const props = withDefaults(
	defineProps<{
		/** The question; names the group. */
		question: string;
		/** Two to five ready answers. Other is added after them. */
		options: string[];
		/** The text given. Not blank: the prompt is answered and the choice is marked. */
		answer?: string;
		/** Nothing can be chosen. */
		disabled?: boolean;
		otherLabel?: string;
		/** Also the accessible name of the field. */
		otherPlaceholder?: string;
		sendLabel?: string;
		/** Limit of the free text. */
		maxlength?: number;
	}>(),
	{ otherLabel: "Other", otherPlaceholder: "Type your answer", sendLabel: "Send" },
);

const emit = defineEmits<{
	/** An option's text, or the trimmed free text. Never blank. */
	choose: [text: string];
}>();

const id = useEcoId();
const root = ref<HTMLElement | null>(null);
const otherButton = ref<HTMLButtonElement | null>(null);
const field = ref<HTMLInputElement | null>(null);
const open = ref(false);
const text = ref("");

const given = computed(() => props.answer?.trim() ?? "");
const answered = computed(() => given.value !== "");
const locked = computed(() => answered.value || props.disabled);
const typing = computed(() => open.value && !answered.value);
/** Index of the marked button: an option, `options.length` for Other, -1 while unanswered. */
const marked = computed(() => {
	if (!answered.value) return -1;
	const i = props.options.findIndex((o) => o.trim() === given.value);
	return i === -1 ? props.options.length : i;
});
const otherWords = computed(() => marked.value === props.options.length);

const pressed = (i: number) => (answered.value ? (marked.value === i ? "true" : "false") : undefined);

function choose(value: string) {
	if (!locked.value && value.trim()) emit("choose", value);
}

async function toggleOther() {
	open.value = !open.value;
	if (!open.value) return;
	await nextTick();
	field.value?.focus();
}

function onEscape(e: KeyboardEvent) {
	// Escape first ends an input method's composition.
	if (e.isComposing) return;
	e.preventDefault();
	e.stopPropagation();
	open.value = false;
	otherButton.value?.focus();
}

// Locking disables or removes what has the focus, which would drop it to the top of the page.
// The watcher runs before the DOM is patched, while the focused element is still known.
watch(locked, async (now) => {
	if (!now || !root.value?.contains(document.activeElement)) return;
	await nextTick();
	root.value?.focus();
});
</script>

<template>
	<div ref="root" class="choice" role="group" :aria-labelledby="`${id}-q`" tabindex="-1">
		<p :id="`${id}-q`" class="choice__q">{{ question }}</p>
		<div class="choice__opts">
			<button
				v-for="(o, i) in options"
				:key="i"
				class="choice__opt"
				:class="{ on: marked === i }"
				type="button"
				:disabled="locked"
				:aria-pressed="pressed(i)"
				@click="choose(o)"
			>
				<i v-if="marked === i" class="ri-check-line" aria-hidden="true"></i>{{ o }}
			</button>
			<button
				ref="otherButton"
				class="choice__opt"
				:class="{ on: otherWords }"
				type="button"
				:disabled="locked"
				:aria-pressed="pressed(options.length)"
				:aria-expanded="answered ? undefined : typing ? 'true' : 'false'"
				:aria-controls="typing ? `${id}-form` : undefined"
				@click="toggleOther"
			>
				<i v-if="otherWords" class="ri-check-line" aria-hidden="true"></i>{{ otherLabel }}
			</button>
		</div>
		<p v-if="otherWords" class="choice__a">{{ given }}</p>
		<form
			v-else-if="typing"
			:id="`${id}-form`"
			class="choice__form"
			@submit.prevent="choose(text.trim())"
			@keydown.esc="onEscape"
		>
			<input
				ref="field"
				v-model="text"
				class="input"
				type="text"
				autocomplete="off"
				:aria-label="otherPlaceholder"
				:placeholder="otherPlaceholder"
				:maxlength="maxlength"
				:disabled="disabled"
			/>
			<EcoButton variant="primary" type="submit" :disabled="disabled || !text.trim()">{{ sendLabel }}</EcoButton>
		</form>
	</div>
</template>
