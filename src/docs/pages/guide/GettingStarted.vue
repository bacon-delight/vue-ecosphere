<script setup lang="ts">
import DocPage from "../../components/DocPage.vue";
import DemoBlock from "../../components/DemoBlock.vue";
import { EcoButton } from "vue-ecosphere";

const install = `npm install vue-ecosphere`;

const plugin = `// main.ts
import { createApp } from "vue";
import Ecosphere from "vue-ecosphere";
import "vue-ecosphere/styles.css";
import App from "./App.vue";

createApp(App).use(Ecosphere).mount("#app");`;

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
		summary="Ecosphere is blue on cool slate: one accent family, quiet surfaces, and figures that never shift. Install the package, load the stylesheet once, and build with the components."
	>
		<DemoBlock title="Install" :code="install" description="Vue 3.5 or later is a peer dependency. The fonts (Google Sans, Fraunces) and the RemixIcon set ship inside the package: no CDN links to add.">
			<code class="doc-code-inline">npm install vue-ecosphere</code>
		</DemoBlock>

		<DemoBlock title="Register the plugin" :code="plugin" description="The plugin registers every component as Eco… (EcoButton, EcoTextField…). The stylesheet is a separate import so you control where it lands in your CSS order.">
			<EcoButton variant="primary" icon="checkbox-circle-line">Ready</EcoButton>
		</DemoBlock>

		<section class="demo">
			<h2 class="display-3 demo__t">Import per component</h2>
			<p class="body demo__d">Prefer tree-shaking? Turn off global registration and import components where you use them.</p>
			<pre class="demo__code" style="border-radius: var(--r-lg)"><code>{{ perComponent.trim() }}</code></pre>
		</section>

		<DemoBlock title="Use the classes without Vue" :code="cssOnly" description="Every component is plain HTML with BEM classes on design tokens. The Vue components render exactly that markup, so the stylesheet works on its own in any stack.">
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
