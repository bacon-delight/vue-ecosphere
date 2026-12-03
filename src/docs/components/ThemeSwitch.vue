<script setup lang="ts">
import { computed } from "vue";
import { EcoIconButton } from "vue-ecosphere";
import { theme, toggleTheme } from "../theme";

const label = computed(() => (theme.value === "dark" ? "Switch to light theme" : "Switch to dark theme"));
</script>

<template>
	<EcoIconButton :icon="theme === 'dark' ? 'sun-line' : 'moon-line'" :label="label" @click="toggleTheme" />
</template>
