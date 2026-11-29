import type { App, Component, Plugin } from "vue";
// Styles ship separately as `vue-ecosphere/styles.css` (assembled by vite.lib.config.ts).
import * as components from "./components";

export * from "./components";
export * from "./composables";
export type * from "./types";

export interface EcosphereOptions {
	/** Register every component globally (default `true`). Set `false` to import per component. */
	components?: boolean;
	/** Tag prefix for global registration: `Eco` → `<EcoButton>` / `<eco-button>`. */
	prefix?: string;
}

const Ecosphere: Plugin<[EcosphereOptions?]> = {
	install(app: App, options: EcosphereOptions = {}) {
		const { components: register = true, prefix = "Eco" } = options;
		if (!register) return;
		for (const [name, component] of Object.entries(components)) {
			if (!name.startsWith("Eco")) continue;
			app.component(prefix + name.slice(3), component as Component);
		}
	},
};

export default Ecosphere;
export { Ecosphere };
