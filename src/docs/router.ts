import {
	createRouter,
	createWebHistory,
	type RouteRecordRaw,
} from "vue-router";
import { DOCS } from "./nav";
import LandingPage from "./LandingPage.vue";
import DocsLayout from "./components/DocsLayout.vue";

const docRoutes: RouteRecordRaw[] = DOCS.map((d) => ({
	path: d.path.replace(/^\/docs\//, ""),
	component: d.load,
	meta: { title: d.title, group: d.group },
}));

export const router = createRouter({
	history: createWebHistory(),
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
		{ path: "/:pathMatch(.*)*", redirect: "/" },
	],
	scrollBehavior: (to, _from, saved) =>
		saved ?? (to.hash ? { el: to.hash } : { top: 0 }),
});

router.afterEach((to) => {
	const t = to.meta.title as string | undefined;
	document.title =
		t && t !== "Ecosphere" ? `${t} · Ecosphere` : "Ecosphere Design System";
});
