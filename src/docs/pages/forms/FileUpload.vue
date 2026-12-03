<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import { EcoFileUpload, EcoButton, type EcoFileStatus } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const MB = 1024 * 1024;
const pdf = (name: string, size: number) =>
	new File([new Uint8Array(size)], name, { type: "application/pdf", lastModified: 1767225600000 });

// Picker you can use: pick or drop real PDFs.
const picked = ref<File[]>([]);
const tried = ref(false);

// A simulated queue: Upload sends one file at a time; the second one fails.
const queue = ref<File[]>([
	pdf("Supplier agreement 2026.pdf", Math.round(2.4 * MB)),
	pdf("Price schedule A.pdf", 840 * 1024),
	pdf("Amendment 2.pdf", 312 * 1024),
]);
const statuses = reactive(new Map<File, EcoFileStatus>());
const running = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;
onBeforeUnmount(() => clearInterval(timer));

const remaining = computed(() => queue.value.filter((f) => statuses.get(f)?.state !== "saved"));
const failedOnce = new Set<File>();

function upload() {
	const next = queue.value.find((f) => !statuses.has(f));
	if (!next) {
		running.value = false;
		return;
	}
	running.value = true;
	let p = 0;
	statuses.set(next, { state: "uploading", progress: 0 });
	timer = setInterval(() => {
		p += 20;
		if (p < 100) {
			statuses.set(next, { state: "uploading", progress: p });
			return;
		}
		clearInterval(timer);
		if (next.name === "Price schedule A.pdf" && !failedOnce.has(next)) {
			failedOnce.add(next);
			statuses.set(next, { state: "failed", error: "Document storage is unavailable. Try again in a moment." });
		} else {
			statuses.set(next, { state: "saved" });
		}
		upload();
	}, 250);
}

function retry() {
	for (const f of queue.value) if (statuses.get(f)?.state === "failed") statuses.delete(f);
	upload();
}

const hasFailed = computed(() => queue.value.some((f) => statuses.get(f)?.state === "failed"));

const basic = `<EcoFileUpload v-model="files" label="Supplier contracts" required
  accept=".pdf,application/pdf" :max-size="25 * 1024 * 1024" icon="file-pdf-2-line"
  empty-title="Choose your contracts" empty-hint="Select one or more PDFs from your computer"
  chosen-hint="Add more PDFs or review your selection below"
  choose-label="Choose PDFs" list-label="Selected contracts"
  hint="PDF only · Up to 25 MB per file"
  :error="tried && !files.length ? 'Choose at least one valid PDF to upload.' : undefined" first />`;
const basicReact = `const [files, setFiles] = useState<File[]>([]);

<EcoFileUpload value={files} onChange={setFiles} label="Supplier contracts" required
  accept=".pdf,application/pdf" maxSize={25 * 1024 * 1024} icon="file-pdf-2-line"
  emptyTitle="Choose your contracts" emptyHint="Select one or more PDFs from your computer"
  chosenHint="Add more PDFs or review your selection below"
  chooseLabel="Choose PDFs" listLabel="Selected contracts"
  hint="PDF only · Up to 25 MB per file"
  error={tried && !files.length ? "Choose at least one valid PDF to upload." : undefined} first />`;

const queueCode = `<EcoFileUpload v-model="files" :status="(f) => statuses.get(f)" … />
<EcoButton variant="primary" size="sm" icon="upload-2-line" :disabled="running" @click="upload">
  {{ running ? "Uploading…" : "Upload" }}
</EcoButton>`;
const queueCodeReact = `<EcoFileUpload value={files} onChange={setFiles} status={(f) => statuses.get(f)} … />
<EcoButton variant="primary" size="sm" icon="upload-2-line" disabled={running} onClick={upload}>
  {running ? "Uploading…" : "Upload"}
</EcoButton>`;

const rows = [
	{ name: "v-model", type: "File[]", default: "[]", description: "The queue. Exact duplicates (name, size, last-modified) are dropped." },
	{ name: "status", type: "(file: File) => EcoFileStatus | undefined", description: "{ state: waiting | uploading | saved | failed | invalid, progress?, error?, label? } per file." },
	{ name: "accept / multiple / maxSize", type: "string / boolean / number", default: "— / true / —", description: "Files that fail these are queued as Check file, never uploaded." },
	{ name: "validate", type: "(file: File) => string | undefined", description: "Your own check; return the problem in the reader's terms." },
	{ name: "icon", type: "string", default: '"file-line"', description: "File-type tile and row icon, e.g. file-pdf-2-line." },
	{ name: "emptyTitle / emptyHint / chosenHint", type: "string", description: "Panel copy; it changes with the count." },
	{ name: "chooseLabel / addLabel / listLabel", type: "string", default: '"Choose files" / "Add more" / "Selected files"', description: "Button text and the queue's name." },
	{ name: "label / required / hint / error / first / disabled", type: "—", description: "Field props. The error turns the panel is-invalid." },
	{ name: "@files", type: "(files: File[]) => void", description: "Files just picked or dropped." },
	{ name: "@remove", type: "(file: File) => void", description: "A file was removed from the queue." },
];
</script>

<template>
	<DocPage
		group="Forms"
		title="File upload"
		summary="A file picker for one or more files, with the queue of picked files and their upload states."
		:components="['EcoFileUpload']"
	>
		<DemoBlock
			title="Picker"
			description="Choose or drop PDFs. Empty or oversized files are queued as Check file; press Upload with nothing chosen to see the panel error."
			:code="basic" :react="basicReact"
			column
		>
			<div style="max-width: 560px">
				<EcoFileUpload
					v-model="picked"
					label="Supplier contracts"
					required
					accept=".pdf,application/pdf"
					:max-size="25 * MB"
					icon="file-pdf-2-line"
					empty-title="Choose your contracts"
					empty-hint="Select one or more PDFs from your computer"
					chosen-hint="Add more PDFs or review your selection below"
					choose-label="Choose PDFs"
					list-label="Selected contracts"
					hint="PDF only · Up to 25 MB per file"
					:error="tried && !picked.length ? 'Choose at least one valid PDF to upload.' : undefined"
					first
				/>
				<div style="display: flex; justify-content: flex-end; margin-top: 12px">
					<EcoButton variant="primary" size="sm" icon="upload-2-line" @click="tried = true">Upload</EcoButton>
				</div>
			</div>
		</DemoBlock>

		<DemoBlock
			title="Queue: uploading, saved, failed"
			description="Upload sends one file at a time and locks the queue meanwhile. One file fails; Retry remaining files sends only what is not saved."
			:code="queueCode" :react="queueCodeReact"
			column
		>
			<div style="max-width: 560px">
				<EcoFileUpload
					v-model="queue"
					label="Supplier contracts"
					required
					accept=".pdf,application/pdf"
					icon="file-pdf-2-line"
					empty-title="Choose your contracts"
					empty-hint="Select one or more PDFs from your computer"
					chosen-hint="Add more PDFs or review your selection below"
					choose-label="Choose PDFs"
					list-label="Selected contracts"
					hint="PDF only · Up to 25 MB per file"
					:status="(f: File) => statuses.get(f)"
					first
				/>
				<div style="display: flex; justify-content: flex-end; margin-top: 12px">
					<EcoButton v-if="hasFailed && !running" variant="primary" size="sm" icon="refresh-line" @click="retry">
						Retry remaining files
					</EcoButton>
					<EcoButton v-else variant="primary" size="sm" icon="upload-2-line" :disabled="running || !remaining.length" @click="upload">
						{{ running ? "Uploading…" : remaining.length ? "Upload" : "Done" }}
					</EcoButton>
				</div>
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
