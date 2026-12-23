<script setup lang="ts">
/**
 * FieldGroup — tells a form whether any date, time or number field in it shows text that cannot be
 * used ("31/02", "25:00", "12,5"), with one flag for all of them: block saving on it. The fields say
 * themselves what is wrong. It counts every `EcoDatePicker`, `EcoTimePicker` and `EcoNumberField`
 * below it, however deep, also in a dialog or drawer that renders elsewhere in the page. It adds no
 * element. Groups nest: a field counts for every group around it, so a form cannot miss one because
 * a part of it has a group of its own.
 */
import { computed, provide, ref, shallowReactive } from "vue";
import { FIELD_GROUP } from "./fieldGroup";
import { useUnusable } from "./useUnusable";

defineOptions({ name: "EcoFieldGroup" });

/** True while any field below shows text that cannot be used, so it is not the model's value. Only
 * the group sets it, and two groups never share one flag. */
const unusable = defineModel<boolean>("unusable", { default: false });

const bad = shallowReactive(new Set<symbol>());
const changes = ref(0);
provide(FIELD_GROUP, {
	set(id, on) {
		changes.value++;
		if (on) bad.add(id);
		else bad.delete(id);
	},
});
// To the group around this one, it is a field like any other.
useUnusable(
	unusable,
	computed(() => bad.size > 0),
	changes,
);
</script>

<template>
	<slot />
</template>
