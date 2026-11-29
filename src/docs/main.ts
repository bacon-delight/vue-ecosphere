import { createApp } from "vue";
import Ecosphere from "vue-ecosphere";
import App from "./App.vue";
import { router } from "./router";
import "@/lib/styles/index.css";
import "./docs.css";

createApp(App).use(Ecosphere).use(router).mount("#app");
