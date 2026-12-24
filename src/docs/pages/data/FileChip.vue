<script setup lang="ts">
import { EcoFileChip } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const ready = `<EcoFileChip name="statement.pdf" :size="182044" @open="openFile" />`;
const uploading = `<EcoFileChip name="photo.jpg" state="uploading" removable @remove="removeFile" />`;
const failed = `<EcoFileChip
  name="photo.jpg"
  :size="7340032"
  state="failed"
  error="Choose a file under 5.0 MB."
  removable
  @remove="removeFile"
/>`;
const notInReact = `// Not in react-ecosphere yet.`;

const rows = [
	{ name: "name", type: "string", description: "The file's name. A long one is cut with an ellipsis.", react: false as const },
	{ name: "size", type: "number", description: "Size in bytes, shown beside the name except while uploading.", react: false as const },
	{ name: "state", type: '"uploading" | "ready" | "failed"', default: '"ready"', description: "Upload state. Only a ready chip opens.", react: false as const },
	{ name: "error", type: "string", description: "Why it failed. Without one a failed chip says “Could not upload”.", react: false as const },
	{ name: "removable", type: "boolean", default: "false", description: "Adds a remove button.", react: false as const },
	{ name: "removeLabel", type: "string", default: '"Remove {name}"', description: "Name of the remove button.", react: false as const },
	{ name: "openable", type: "boolean", default: "true", description: "Set false where there is nothing to open.", react: false as const },
	{ name: "@remove", type: "()", description: "The remove button was pressed. Removing the file is your code.", react: false as const },
	{ name: "@open", type: "()", description: "A ready, openable chip was pressed.", react: false as const },
];
</script>

<template>
	<DocPage group="Data display" title="File chip" summary="One file: its name, size and upload state." :components="['EcoFileChip']">
		<DemoBlock title="Ready" description="A button that opens the file." :code="ready" :react="notInReact">
			<EcoFileChip name="statement.pdf" :size="182044" />
		</DemoBlock>
		<DemoBlock title="Uploading" description="It cannot be opened, but it can still be removed." :code="uploading" :react="notInReact">
			<EcoFileChip name="photo.jpg" state="uploading" removable />
		</DemoBlock>
		<DemoBlock title="Failed, with a reason" description="The reason is announced, under the chip." :code="failed" :react="notInReact">
			<EcoFileChip name="photo.jpg" :size="7340032" state="failed" error="Choose a file under 5.0 MB." removable />
		</DemoBlock>
		<PropsTable :rows="rows" />
	</DocPage>
</template>
