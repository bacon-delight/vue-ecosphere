<script setup lang="ts">
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import { EcoButton } from "vue-ecosphere";
import { framework } from "../../framework";

const rows: { vue: string; react: string }[] = [
	{ vue: 'v-model="x"', react: "value={x} onChange={setX}  (the callback receives the value)" },
	{ vue: 'v-model:open="open"', react: "open={open} onOpenChange={setOpen}" },
	{ vue: "a model that also works unbound", react: "defaultValue / defaultOpen for uncontrolled use" },
	{ vue: '@row-click="fn"', react: "onRowClick={fn}  (same arguments)" },
	{ vue: "default slot", react: "children" },
	{ vue: "#footer", react: "footer={<…/>}" },
	{ vue: '#actions="{ item }"', react: "renderActions={({ item }) => <…/>}" },
	{ vue: '#cell-name="{ row }"', react: "renderCell={{ name: ({ row }) => <…/> }}" },
	{ vue: "class / style / attributes", react: "className / style / attributes, on the same element" },
	{ vue: "useToast(), useConfirm()", react: "the same hooks, with the same options (confirm.close() is not there yet)" },
];

const vueSnippet = `<EcoTextField v-model="email" label="Email" required />
<EcoDialog v-model:open="open" title="Delete invoice?" danger>
  This cannot be undone.
  <template #footer>
    <EcoButton @click="open = false">Cancel</EcoButton>
  </template>
</EcoDialog>`;

const reactSnippet = `<EcoTextField value={email} onChange={setEmail} label="Email" required />
<EcoDialog
  open={open}
  onOpenChange={setOpen}
  title="Delete invoice?"
  danger
  footer={<EcoButton onClick={() => setOpen(false)}>Cancel</EcoButton>}
>
  This cannot be undone.
</EcoDialog>`;

const nextSnippet = `// app/layout.tsx (Next.js App Router)
import "react-ecosphere/styles.css";
import { EcoConfirmHost, EcoToaster } from "react-ecosphere";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <EcoToaster />
        <EcoConfirmHost />
      </body>
    </html>
  );
}`;

const refSnippet = `const input = useRef<HTMLInputElement>(null);

<EcoTextField ref={input} value={name} onChange={setName} label="Name" />
<EcoButton onClick={() => input.current?.focus()}>Edit name</EcoButton>`;
</script>

<template>
	<DocPage
		group="Get started"
		title="Using React"
		summary="react-ecosphere is the same design system for React 18.2 and 19: the same components, props and markup, styled by the same stylesheet. This page explains how the Vue API you see on other pages maps to React props."
	>
		<div class="doc-prose">
			<p>
				Choose <strong>React</strong> with the switch at the top of the page and every code sample, API table and
				import follows. The live demos on this site run on Vue, but each React component renders exactly the same
				HTML, so what you see is what you get.
			</p>
			<p>
				The two packages share versions: react-ecosphere 1.1 matches vue-ecosphere 1.1, component for component.
				Patch releases are independent. New components reach react-ecosphere after the Vue release, so for a while
				these docs may show one that it does not have yet.
			</p>
		</div>

		<section class="demo">
			<h2 class="display-3 demo__t">From the Vue API to React</h2>
			<p class="body demo__d">The translation is mechanical, and the API tables on each page already apply it when React is selected.</p>
			<div class="tablewrap">
				<table class="table table--compact">
					<thead>
						<tr>
							<th scope="col">vue-ecosphere</th>
							<th scope="col">react-ecosphere</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="r in rows" :key="r.vue">
							<td><code class="doc-code-inline">{{ r.vue }}</code></td>
							<td><code class="doc-code-inline">{{ r.react }}</code></td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<DemoBlock
			title="Models, events and slots"
			description="The same field and dialog in both packages. A controlled prop always comes with its change callback; leave both out and pass defaultOpen or defaultValue to let the component keep its own state."
			:code="vueSnippet"
			:react="reactSnippet"
		>
			<p class="body" style="margin: 0">
				Showing the <strong>{{ framework === "react" ? "React" : "Vue" }}</strong> version. Switch the framework at
				the top to compare.
			</p>
		</DemoBlock>

		<DemoBlock
			title="Next.js and other server renderers"
			description="Every component renders on the server, and the bundle is marked &quot;use client&quot;, so you can import components straight into Server Components. Overlays (dialogs, drawers, toasts, menus, tooltips) mount into document.body after hydration."
			:code="nextSnippet"
			:react="nextSnippet"
		>
			<EcoButton variant="secondary" icon="server-line">Server rendered</EcoButton>
		</DemoBlock>

		<DemoBlock
			title="Refs"
			description="Components built on a native control (buttons, links, text, number, email, phone and search fields, textareas, checkboxes, switches, and the date and time pickers) forward their ref to it, so focus and measuring work as they would on the element. The other components take no ref."
			:code="refSnippet"
			:react="refSnippet"
		>
			<EcoButton variant="tertiary" icon="cursor-line">Focus a field</EcoButton>
		</DemoBlock>

		<div class="doc-prose">
			<h2>Where to find it</h2>
			<ul style="padding-left: 18px">
				<li>npm: <a href="https://www.npmjs.com/package/react-ecosphere">react-ecosphere</a></li>
				<li>Source and issues: <a href="https://github.com/bacon-delight/react-ecosphere">bacon-delight/react-ecosphere</a></li>
				<li>Found a gap between the two packages? Open an issue on either repository: they are tested against each other.</li>
			</ul>
		</div>
	</DocPage>
</template>
