<script setup lang="ts">
import { ref } from "vue";
import { EcoPagination } from "vue-ecosphere";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import PropsTable from "../../components/PropsTable.vue";

const footPage = ref(3);
const footSize = ref(25);
const barPage = ref(3);
const barSize = ref(25);
const listPage = ref(1);
const compactPage = ref(3);
const jumpPage = ref(3);

const footCode = `<div class="dtable">
  …table…
  <div class="dtable__foot">
    <EcoPagination v-model:page="page" v-model:page-size="size" :total="187"
      :page-sizes="[10, 25, 50, 100]" form="bar" prefix="Showing" />
  </div>
</div>`;
const footCodeReact = `<div className="dtable">
  …table…
  <div className="dtable__foot">
    <EcoPagination page={page} onPageChange={setPage} pageSize={size} onPageSizeChange={setSize} total={187}
      pageSizes={[10, 25, 50, 100]} form="bar" prefix="Showing" />
  </div>
</div>`;

const barCode = `<EcoPagination v-model:page="page" v-model:page-size="size" :total="187"
  :page-sizes="[10, 25, 50, 100]" form="bar" />`;
const barCodeReact = `<EcoPagination page={page} onPageChange={setPage} pageSize={size} onPageSizeChange={setSize} total={187}
  pageSizes={[10, 25, 50, 100]} form="bar" />`;

const listCode = `<EcoPagination v-model:page="page" :page-size="12" :total="44" />`;
const listCodeReact = `<EcoPagination page={page} onPageChange={setPage} pageSize={12} total={44} />`;

const compactCode = `<EcoPagination v-model:page="page" :page-size="25" :total="187" form="compact" />`;
const compactCodeReact = `<EcoPagination page={page} onPageChange={setPage} pageSize={25} total={187} form="compact" />`;

const jumpCode = `<EcoPagination v-model:page="page" :page-size="25" :total="187" form="bar" jump />`;
const jumpCodeReact = `<EcoPagination page={page} onPageChange={setPage} pageSize={25} total={187} form="bar" jump />`;

const rows = [
	{ name: "total", type: "number", description: "Total number of items." },
	{ name: "v-model:page", type: "number", default: "1", description: "Current page, 1-based. Clamped to the page count." },
	{ name: "v-model:pageSize", type: "number", default: "25", description: "Items per page. Changing it keeps the first row the reader was on." },
	{ name: "form", type: '"bar" | "row" | "compact"', default: '"row"', description: "bar sits in a table or card footer; row under a list; compact is prev / position / next." },
	{ name: "pageSizes", type: "number[]", description: "Shows the rows-per-page select (pager__size). Offer it only where the list is long enough." },
	{ name: "jump", type: "boolean", default: "false", description: "Shows the go-to-page field (pager__jump)." },
	{ name: "prefix", type: "string", description: 'Text before the range, e.g. "Showing".' },
	{ name: "sizeLabel / jumpLabel", type: "string", default: '"Rows" / "Go to"', description: "Labels of the two controls." },
	{ name: "#count", type: "slot { from, to, total, page, pages }", description: "Replace the range text in pager__c.", react: { type: "(scope: { from, to, total, page, pages }) => ReactNode" } },
];
</script>

<template>
	<DocPage
		group="Navigation"
		title="Pagination"
		summary="The range and total, an optional rows-per-page or go-to-page control, and the page row — in a full bar, a plain row, or prev / position / next."
		:components="['EcoPagination']"
	>
		<DemoBlock
			title="In a table footer"
			description="Say the range and the total, not just the page number. At most seven page buttons; the rest elide with a gap."
			:code="footCode"
			:react="footCodeReact"
		>
			<div style="width: 760px; max-width: 100%">
				<div class="dtable" style="border-radius: var(--r-lg)">
					<div class="dtable__foot">
						<EcoPagination
							v-model:page="footPage"
							v-model:page-size="footSize"
							:total="187"
							:page-sizes="[10, 25, 50, 100]"
							form="bar"
							prefix="Showing"
							style="flex: 1"
						/>
					</div>
				</div>
			</div>
		</DemoBlock>

		<DemoBlock title="Full row" description="Change the rows per page: the reader stays on the rows they were reading." :code="barCode" :react="barCodeReact">
			<div style="width: 760px; max-width: 100%">
				<EcoPagination v-model:page="barPage" v-model:page-size="barSize" :total="187" :page-sizes="[10, 25, 50, 100]" form="bar" />
			</div>
		</DemoBlock>

		<DemoBlock title="Under a list" description="Prev and next disable at the ends rather than disappearing, so the row keeps its width." :code="listCode" :react="listCodeReact">
			<div style="width: 560px; max-width: 100%">
				<EcoPagination v-model:page="listPage" :page-size="12" :total="44" />
			</div>
		</DemoBlock>

		<DemoBlock title="Compact" description="For a list with no numbers worth showing." :code="compactCode" :react="compactCodeReact">
			<div style="width: 300px">
				<EcoPagination v-model:page="compactPage" :page-size="25" :total="187" form="compact" />
			</div>
		</DemoBlock>

		<DemoBlock title="With go-to-page" description="Type a page and press Enter." :code="jumpCode" :react="jumpCodeReact">
			<div style="width: 760px; max-width: 100%">
				<EcoPagination v-model:page="jumpPage" :page-size="25" :total="187" form="bar" jump />
			</div>
		</DemoBlock>

		<PropsTable :rows="rows" />
	</DocPage>
</template>
