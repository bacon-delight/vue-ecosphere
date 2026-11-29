<script setup lang="ts">
/**
 * FileUpload — the `upload` panel opens a hidden file input from a real button, and the `uplist`
 * queue under it shows each file with its size, status, any error and a remove control.
 * Drag and drop is an enhancement (`is-dragover`); the Choose button always stays.
 * While a file uploads, remove and Add more are disabled so the queue cannot change under it.
 * Uploading is your code: report each file's state through `status`.
 */
import { computed, ref } from "vue";
import EcoField from "./EcoField.vue";
import { useEcoId } from "../../composables/useEcoId";
import type { IconName } from "../../types";
import type { EcoFileState, EcoFileStatus } from "./types";

defineOptions({ name: "EcoFileUpload" });

const props = withDefaults(
	defineProps<{
		label?: string;
		required?: boolean;
		hint?: string;
		/** Panel-level error, e.g. "Choose at least one valid PDF to upload." */
		error?: string;
		first?: boolean;
		disabled?: boolean;
		/** Native `accept`, e.g. ".pdf,application/pdf". */
		accept?: string;
		multiple?: boolean;
		/** Largest file in bytes; bigger files are queued as "Check file". */
		maxSize?: number;
		/** File-type tile and row icon. */
		icon?: IconName;
		emptyTitle?: string;
		emptyHint?: string;
		chosenHint?: string;
		chooseLabel?: string;
		addLabel?: string;
		listLabel?: string;
		/** Upload state per file (waiting when undefined). */
		status?: (file: File) => EcoFileStatus | undefined;
		/** Your own validation: return the problem in the reader's terms, or nothing. */
		validate?: (file: File) => string | undefined;
	}>(),
	{
		multiple: true,
		icon: "file-line",
		emptyTitle: "Choose your files",
		emptyHint: "Select one or more files from your computer",
		chosenHint: "Add more files or review your selection below",
		chooseLabel: "Choose files",
		addLabel: "Add more",
		listLabel: "Selected files",
	},
);

const emit = defineEmits<{
	/** Files just picked or dropped (after de-duplication). */
	files: [files: File[]];
	remove: [file: File];
}>();

const model = defineModel<File[]>({ default: () => [] });

const autoId = useEcoId("up");
const labelId = `${autoId}-l`;
const btnId = `${autoId}-b`;
const describedId = `${autoId}-d`;
const picker = ref<HTMLInputElement | null>(null);
const dragCount = ref(0);
const dragDepth = ref(0);

const key = (f: File) => `${f.name}|${f.size}|${f.lastModified}`;

function sizeOf(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function accepts(f: File) {
	if (!props.accept) return true;
	const name = f.name.toLowerCase();
	return props.accept
		.split(",")
		.map((s) => s.trim().toLowerCase())
		.filter(Boolean)
		.some((a) =>
			a.startsWith(".") ? name.endsWith(a) : a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1)) : f.type === a,
		);
}

function problem(f: File): string | undefined {
	const own = props.validate?.(f);
	if (own) return own;
	if (!accepts(f)) return "This type of file is not accepted here.";
	if (f.size === 0) return "Choose a non-empty file.";
	if (props.maxSize != null && f.size > props.maxSize) return `Choose a file under ${sizeOf(props.maxSize)}.`;
	return undefined;
}

const TONE: Record<EcoFileState, string> = {
	waiting: "neutral",
	uploading: "accent",
	saved: "success",
	failed: "danger",
	invalid: "danger",
};
const TEXT: Record<EcoFileState, string> = {
	waiting: "Waiting",
	uploading: "Uploading",
	saved: "Saved",
	failed: "Failed",
	invalid: "Check file",
};

const rows = computed(() =>
	model.value.map((file) => {
		const bad = problem(file);
		const s: EcoFileStatus = bad ? { state: "invalid", error: bad } : (props.status?.(file) ?? { state: "waiting" });
		return { file, key: key(file), ...s };
	}),
);
const busy = computed(() => rows.value.some((r) => r.state === "uploading"));
const saved = computed(() => rows.value.filter((r) => r.state === "saved").length);
const ran = computed(() => rows.value.some((r) => r.state === "saved" || r.state === "failed"));
const count = computed(() => model.value.length);

const title = computed(() => {
	if (dragDepth.value > 0)
		return dragCount.value ? `Drop to add ${dragCount.value} ${dragCount.value === 1 ? "file" : "files"}` : "Drop to add files";
	return count.value ? `${count.value} ${count.value === 1 ? "file" : "files"} selected` : props.emptyTitle;
});
const sub = computed(() =>
	dragDepth.value > 0 ? "Release anywhere on this panel" : count.value ? props.chosenHint : props.emptyHint,
);

function add(list: FileList | File[] | null | undefined) {
	const incoming = Array.from(list ?? []);
	if (!incoming.length) return;
	const seen = new Set(model.value.map(key));
	const fresh: File[] = [];
	for (const f of incoming) {
		if (seen.has(key(f))) continue;
		seen.add(key(f));
		fresh.push(f);
	}
	if (!fresh.length) return;
	model.value = props.multiple ? [...model.value, ...fresh] : [fresh[0]];
	emit("files", props.multiple ? fresh : [fresh[0]]);
}

function onPick(e: Event) {
	const el = e.target as HTMLInputElement;
	add(el.files);
	el.value = ""; // so picking the same file again still fires change
}

function remove(f: File) {
	model.value = model.value.filter((x) => x !== f);
	emit("remove", f);
}

const locked = computed(() => props.disabled || busy.value);

function onDragEnter(e: DragEvent) {
	if (locked.value || !e.dataTransfer?.types.includes("Files")) return;
	e.preventDefault();
	dragDepth.value++;
	dragCount.value = e.dataTransfer.items?.length ?? 0;
}
function onDragOver(e: DragEvent) {
	if (dragDepth.value > 0) e.preventDefault();
}
function onDragLeave() {
	if (dragDepth.value > 0) dragDepth.value--;
}
function onDrop(e: DragEvent) {
	if (dragDepth.value === 0) return;
	e.preventDefault();
	dragDepth.value = 0;
	add(e.dataTransfer?.files);
}
</script>

<template>
	<EcoField
		:label="label"
		:label-id="labelId"
		:required="required"
		:hint="hint"
		:error="error"
		:first="first"
		:described-id="describedId"
	>
		<template v-if="$slots.label" #label><slot name="label" /></template>
		<div
			class="upload"
			:class="{ 'is-invalid': !!error, 'is-dragover': dragDepth > 0 }"
			@dragenter="onDragEnter"
			@dragover="onDragOver"
			@dragleave="onDragLeave"
			@drop="onDrop"
		>
			<span class="upload__ico" aria-hidden="true"><i :class="`ri-${icon.replace(/^ri-/, '')}`"></i></span>
			<div class="upload__b" role="status" aria-atomic="true">
				<span class="upload__t">{{ title }}</span><span class="upload__h">{{ sub }}</span>
			</div>
			<button
				:id="btnId"
				class="btn btn--secondary btn--sm"
				type="button"
				:aria-labelledby="label ? `${btnId} ${labelId}` : undefined"
				:aria-describedby="error || hint ? describedId : undefined"
				:aria-invalid="error ? 'true' : undefined"
				:disabled="locked"
				@click="picker?.click()"
			>
				{{ count ? addLabel : chooseLabel }}
			</button>
			<input
				ref="picker"
				type="file"
				hidden
				:multiple="multiple"
				:accept="accept"
				:disabled="locked"
				@change="onPick"
			/>
		</div>
		<template #after>
			<ul v-if="rows.length" class="uplist" :aria-label="listLabel">
				<li v-for="r in rows" :key="r.key" class="uplist__item">
					<i :class="['uplist__ico', `ri-${icon.replace(/^ri-/, '')}`]" aria-hidden="true"></i>
					<div class="uplist__b">
						<span class="uplist__n">{{ r.file.name }}</span>
						<span class="uplist__h"
							>{{ sizeOf(r.file.size) }}<template v-if="r.state === 'uploading' && r.progress != null">
								· {{ Math.round(r.progress) }}%</template
							></span
						>
						<span
							v-if="r.state === 'uploading' && r.progress != null"
							class="bar uplist__bar"
							role="progressbar"
							:aria-label="`Uploading ${r.file.name}`"
							aria-valuemin="0"
							aria-valuemax="100"
							:aria-valuenow="Math.round(r.progress)"
							><span :style="{ width: `${Math.round(r.progress)}%` }"></span
						></span>
						<span v-if="r.error && (r.state === 'failed' || r.state === 'invalid')" class="uplist__err" role="alert"
							><i class="ri-error-warning-line" aria-hidden="true"></i>{{ r.error }}</span
						>
					</div>
					<span class="badge" :class="`badge--${TONE[r.state]}`"
						><span class="badge__dot"></span>{{ r.label ?? TEXT[r.state] }}</span
					>
					<button
						v-if="r.state !== 'saved'"
						class="iconbtn iconbtn--sm"
						type="button"
						:aria-label="`Remove ${r.file.name}`"
						:disabled="locked"
						@click="remove(r.file)"
					>
						<i class="ri-close-line" aria-hidden="true"></i>
					</button>
				</li>
			</ul>
			<p v-if="ran" class="uplist__sum" role="status">
				<b>{{ saved }} of {{ rows.length }}</b> {{ rows.length === 1 ? "file" : "files" }} saved.
			</p>
		</template>
	</EcoField>
</template>
