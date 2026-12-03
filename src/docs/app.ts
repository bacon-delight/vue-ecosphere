/**
 * The docs app, shared by the browser entry (main.ts) and the prerender entry (entry-server.ts).
 * The browser uses web history; the prerender renders each route in memory.
 */
import { createApp, createSSRApp } from "vue";
import Ecosphere from "vue-ecosphere";
import App from "./App.vue";
import { createDocsRouter } from "./router";

export function createDocsApp(ssr = false) {
	const app = ssr ? createSSRApp(App) : createApp(App);
	const router = createDocsRouter(ssr);
	app.use(Ecosphere).use(router);
	return { app, router };
}
