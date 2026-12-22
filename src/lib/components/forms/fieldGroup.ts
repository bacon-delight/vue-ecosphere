import type { InjectionKey } from "vue";

/** Shared by `EcoFieldGroup` and the fields below it (internal). */
export interface FieldGroupContext {
	/** Whether the field (or inner group) `id` holds text that cannot be used; again for each such text. */
	set(id: symbol, unusable: boolean): void;
}

export const FIELD_GROUP: InjectionKey<FieldGroupContext> = Symbol("eco-field-group");
