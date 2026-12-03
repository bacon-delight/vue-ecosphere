import {
	createMemoryHistory,
	createRouter,
	createWebHistory,
	type RouteRecordRaw,
} from "vue-router";
import { DOCS } from "./nav";
import LandingPage from "./LandingPage.vue";
import DocsLayout from "./components/DocsLayout.vue";
import NotFound from "./NotFound.vue";

const docRoutes: RouteRecordRaw[] = DOCS.map((d) => ({
	path: d.path.replace(/^\/docs\//, ""),
	component: d.load,
	meta: { title: d.title, group: d.group },
}));

export function createDocsRouter(ssr = false) {
	const router = createRouter({
		history: ssr ? createMemoryHistory() : createWebHistory(),
		routes: [
			{ path: "/", component: LandingPage, meta: { title: "Ecosphere" } },
			{
				path: "/docs",
				component: DocsLayout,
				children: [
					{ path: "", redirect: DOCS[0]?.path ?? "/" },
					...docRoutes,
				],
			},
			{ path: "/:pathMatch(.*)*", component: NotFound, meta: { title: "Page not found" } },
		],
		scrollBehavior: (to, from, saved) => {
			if (saved) return saved;
			if (to.hash) {
				// Same page (the landing's "#agents" link): slide there, unless the reader asked for less motion.
				const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
				return { el: to.hash, behavior: to.path === from.path && !still ? "smooth" : "auto" };
			}
			return { top: 0 };
		},
	});

	if (!ssr) {
		// The same titles scripts/prerender.mjs writes, so the tab doesn't change when the app mounts.
		router.afterEach((to) => {
			const t = to.meta.title as string | undefined;
			const group = to.meta.group as string | undefined;
			if (to.path === "/") document.title = "Ecosphere: Vue 3 and React component library and design system";
			else if (!t || !group) document.title = t ? `${t} · Ecosphere Design System` : "Ecosphere Design System";
			else if (["guide", "foundations", "compare"].includes(group)) document.title = `${t} · Ecosphere Design System`;
			else document.title = `${t}: Vue 3 and React component · Ecosphere`;
		});
	}
	return router;
}
