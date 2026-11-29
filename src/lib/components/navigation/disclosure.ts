import type { InjectionKey, Ref } from "vue";

/** Shared by `EcoDisclosureGroup` and `EcoDisclosure` (internal). */
export interface DisclosureGroupContext {
	/** Native `name` for one-open-at-a-time groups; undefined when each opens on its own. */
	name: string | undefined;
	/** The id of the disclosure that opened last (fallback for browsers without exclusive `details`). */
	openId: Ref<string | null>;
}

export const DISCLOSURE_GROUP: InjectionKey<DisclosureGroupContext> = Symbol(
	"eco-disclosure-group",
);
