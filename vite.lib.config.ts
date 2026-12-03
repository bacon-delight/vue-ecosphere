// Library build: `npm run build:lib` → dist/
//   dist/vue-ecosphere.{js,cjs}  components (no CSS side effects)
//   dist/ecosphere.css           the whole stylesheet  (`import "vue-ecosphere/styles.css"`)
//   dist/fonts/*.woff2           Google Sans, Fraunces, RemixIcon — referenced relatively
//   dist/tokens.json             the design tokens
import { fileURLToPath, URL } from "node:url";
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import dts from "vite-plugin-dts";

const require = createRequire(import.meta.url);

/**
 * Vite's library mode inlines every url() asset as base64, which would make the stylesheet
 * ~1 MB. Assemble it by hand instead, keeping the fonts as separate files next to it.
 */
function stylesheet(): Plugin {
	return {
		name: "ecosphere-stylesheet",
		apply: "build",
		closeBundle() {
			const out = "dist";
			const fontsOut = join(out, "fonts");
			mkdirSync(fontsOut, { recursive: true });

			// Fraunces (display face) from Fontsource: rewrite ./files/x.woff2 → ./fonts/x.woff2
			const frauncesCss =
				require.resolve("@fontsource-variable/fraunces/opsz.css");
			const fraunces = readFileSync(frauncesCss, "utf8").replace(
				/url\(\.\/files\/([^)]+)\)/g,
				(_m, file) => {
					copyFileSync(
						join(dirname(frauncesCss), "files", file),
						join(fontsOut, file),
					);
					return `url(./fonts/${file})`;
				},
			);

			// Google Sans + RemixIcon ship from src/lib/fonts.
			for (const f of readdirSync("src/lib/fonts"))
				copyFileSync(join("src/lib/fonts", f), join(fontsOut, f));
			const local = (file: string) =>
				readFileSync(join("src/lib/styles", file), "utf8").replace(
					/url\((["']?)\.\.\/fonts\//g,
					"url($1./fonts/",
				);

			// Any CSS a component emitted (scoped <style> blocks) goes last.
			const emitted: string[] = [];
			const assets = join(out, "assets");
			if (existsSync(assets)) {
				for (const f of readdirSync(assets).filter((f) =>
					f.endsWith(".css"),
				))
					emitted.push(readFileSync(join(assets, f), "utf8"));
				rmSync(assets, { recursive: true, force: true });
			}

			const banner = `/*! vue-ecosphere ${process.env.npm_package_version ?? ""} — Ecosphere Design System. MIT. Fonts: Google Sans, Fraunces (OFL-1.1), RemixIcon (Apache-2.0). */\n`;
			writeFileSync(
				join(out, "ecosphere.css"),
				banner +
					[
						fraunces,
						local("tokens.css"),
						local("theme-dark.css"),
						local("ecosphere.css"),
						local("extras.css"),
						...emitted,
					].join("\n"),
			);
			copyFileSync("src/lib/tokens.json", join(out, "tokens.json"));
		},
	};
}

export default defineConfig({
	publicDir: false,
	plugins: [
		vue(),
		dts({
			tsconfigPath: "./tsconfig.json",
			include: ["src/lib/**/*.ts", "src/lib/**/*.vue"],
			entryRoot: "src/lib",
		}),
		stylesheet(),
	],
	resolve: {
		alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
	},
	build: {
		outDir: "dist",
		emptyOutDir: true,
		cssCodeSplit: false,
		lib: {
			entry: fileURLToPath(
				new URL("./src/lib/index.ts", import.meta.url),
			),
			formats: ["es", "cjs"],
			fileName: (format) =>
				format === "es" ? "vue-ecosphere.js" : "vue-ecosphere.cjs",
			cssFileName: "component-styles",
		},
		rollupOptions: {
			external: ["vue"],
			output: {
				exports: "named",
				assetFileNames: "assets/[name][extname]",
			},
		},
	},
});
