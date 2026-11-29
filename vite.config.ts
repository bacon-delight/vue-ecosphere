// Docs site (ecosphere.dev): `npm run dev` / `npm run build:docs`
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
	plugins: [vue()],
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./src", import.meta.url)),
			"vue-ecosphere": fileURLToPath(
				new URL("./src/lib/index.ts", import.meta.url),
			),
		},
	},
	build: { outDir: "dist-docs" },
	// Code samples inside docs pages contain import-looking strings, and design-source/ holds
	// reference HTML: skip Vite's crawler and pre-bundle the two runtime deps explicitly.
	optimizeDeps: { noDiscovery: true, include: ["vue", "vue-router"] },
	server: { watch: { ignored: ["**/design-source/**"] } },
	test: {
		environment: "jsdom",
		include: ["tests/**/*.spec.ts"],
		css: false,
	},
} as never);
