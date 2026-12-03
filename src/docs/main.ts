import { createDocsApp } from "./app";
import "@/lib/styles/index.css";
import "./docs.css";

// Every page is prerendered to static HTML (scripts/prerender.mjs). The app mounts over it once the
// route's page has loaded, so the content never blanks in between.
const { app, router } = createDocsApp();
router.isReady().then(() => app.mount("#app"));
