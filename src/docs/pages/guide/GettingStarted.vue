<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import { EcoButton } from "vue-ecosphere";
import { framework, pkgName } from "../../framework";

const react = computed(() => framework.value === "react");

const npmUrl = computed(() => `https://www.npmjs.com/package/${pkgName(framework.value)}`);
const npmLabel = computed(() => `${pkgName(framework.value)} on npm`);
const install = `npm install vue-ecosphere`;
const installReact = `npm install react-ecosphere`;

const plugin = `// main.ts
import { createApp } from "vue";
import Ecosphere from "vue-ecosphere";
import "vue-ecosphere/styles.css";
import App from "./App.vue";

createApp(App).use(Ecosphere).mount("#app");`;

const pluginReact = `// main.tsx
import { createRoot } from "react-dom/client";
import "react-ecosphere/styles.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);

// App.tsx
import { EcoButton, EcoConfirmHost, EcoToaster } from "react-ecosphere";

export default function App() {
  return (
    <>
      <EcoButton variant="primary" icon="checkbox-circle-line">Ready</EcoButton>
      <EcoToaster />
      <EcoConfirmHost />
    </>
  );
}`;

const perComponent = `// Register nothing globally and import what you use
app.use(Ecosphere, { components: false });

// SomePage.vue
import { EcoButton, EcoTextField } from "vue-ecosphere";`;

const cssOnly = `<!-- Any framework, or none: the classes are the system -->
<link rel="stylesheet" href="node_modules/vue-ecosphere/dist/ecosphere.css">

<button class="btn btn--primary" type="button">
  <i class="ri-add-line" aria-hidden="true"></i>New request
</button>`;
</script>

<template>
	<DocPage
		group="Get started"
		title="Getting started"
		summary="Ecosphere is blue on cool slate: one accent family, quiet surfaces, and figures that never shift. It ships for Vue and for React with the same components, markup and stylesheet. Install the package for your framework, load the stylesheet once, and build with the components."
	>
		<div class="doc-prose">
			<p>
				Pick your framework with the switch at the top of the page: code samples, API tables and imports follow it.
				<template v-if="react">
					React users: <RouterLink to="/docs/guide/react">Using React</RouterLink> explains how the Vue API maps to
					React props.
				</template>
			</p>
		</div>

		<DemoBlock
			title="Install"
			:code="install"
			:react="installReact"
			description="The peer dependency is Vue 3.5 or later for vue-ecosphere, and React 18.2 or 19 for react-ecosphere. The fonts (Google Sans, Fraunces) and the RemixIcon set ship inside the package: no CDN links to add."
		>
			<code class="doc-code-inline">{{ react ? installReact : install }}</code>
			<EcoButton size="sm" variant="tertiary" icon="npmjs-line" :href="npmUrl">{{ npmLabel }}</EcoButton>
		</DemoBlock>

		<DemoBlock
			title="Set up the app"
			:code="plugin"
			:react="pluginReact"
			description="Import the stylesheet once, where you control its place in your CSS order. In Vue, the plugin registers every component as Eco… (EcoButton, EcoTextField…). In React, import components where you use them, and mount <EcoToaster /> (and <EcoConfirmHost /> if you use useConfirm) once near the root."
		>
			<EcoButton variant="primary" icon="checkbox-circle-line">Ready</EcoButton>
		</DemoBlock>

		<section v-if="!react" class="demo">
			<h2 class="display-3 demo__t">Import per component</h2>
			<p class="body demo__d">Prefer tree-shaking? Turn off global registration and import components where you use them.</p>
			<pre class="demo__code" style="border-radius: var(--r-lg)"><code>{{ perComponent.trim() }}</code></pre>
		</section>

		<DemoBlock
			title="Use the classes without a framework"
			:code="cssOnly"
			:react="cssOnly"
			description="Every component is plain HTML with BEM classes on design tokens. The Vue and React components render exactly that markup, so the stylesheet works on its own in any stack."
		>
			<button class="btn btn--primary" type="button"><i class="ri-add-line" aria-hidden="true"></i>New request</button>
		</DemoBlock>

		<div class="doc-prose">
			<h2>Rules that keep screens calm</h2>
			<ul style="padding-left: 18px">
				<li>One primary button per region. A danger button is that primary.</li>
				<li>Status colour reaches the screen only through badges, scores, toasts and notices.</li>
				<li>Numbers always use the UI face with tabular figures, never the display serif.</li>
				<li>Pair every disabled control with text that says why.</li>
				<li>Write labels in sentence case, and name the consequence on destructive actions.</li>
			</ul>
		</div>
	</DocPage>
</template>
