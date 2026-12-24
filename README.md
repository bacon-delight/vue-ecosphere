<div align="center">

<img src="https://raw.githubusercontent.com/bacon-delight/vue-ecosphere/main/public/logo.png" width="88" alt="Ecosphere hummingbird logo" />

# Ecosphere

**Calm interfaces for data-heavy work.**<br />
A design system for Vue 3 and React, built on minimalism and inspired by Scandinavian architecture:<br />
blue on cool slate, quiet surfaces, and figures that never shift.

[![npm](https://img.shields.io/npm/v/vue-ecosphere?style=flat-square&color=1d57a6&label=npm)](https://www.npmjs.com/package/vue-ecosphere)
[![CI](https://img.shields.io/github/actions/workflow/status/bacon-delight/vue-ecosphere/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/bacon-delight/vue-ecosphere/actions/workflows/ci.yml)
[![Downloads](https://img.shields.io/npm/dm/vue-ecosphere?style=flat-square&color=4b6584)](https://www.npmjs.com/package/vue-ecosphere)
[![License](https://img.shields.io/npm/l/vue-ecosphere?style=flat-square&color=4b6584)](LICENSE)

[**Documentation**](https://ecosphere.dev) · [Components](#components) · [Getting started](#quick-start) · [AI agents](#use-with-ai-agents) · [Changelog](CHANGELOG.md)

<br />

<img src="https://raw.githubusercontent.com/bacon-delight/vue-ecosphere/main/.github/assets/landing.jpg" alt="The ecosphere.dev landing page: the hummingbird over a soft blue gradient, with the headline “Calm interfaces for data-heavy work”." width="100%" />

</div>

## Why Ecosphere

- **Made for dense screens.** Tables with sorting, selection and frozen columns; tree views; timelines; nine data-driven SVG charts and a heatmap; forms down to OTP, phone and date-time pickers. 105 components in all.
- **Quiet by default.** One accent family, slate grounds, and status colour only where it means something. Numbers stay in the UI face with tabular figures, so a changing value never shifts its neighbours.
- **Accessible.** WAI-ARIA keyboard patterns for tabs, menus, listboxes, dialogs, trees and grids. Focus is managed and restored, and every decorative icon is hidden from assistive tech.
- **Typed and Vue-native.** Written in TypeScript with `<script setup>`, `v-model` on every value component, and slots wherever you'd want to take over.
- **Self-contained.** Google Sans, Fraunces and the RemixIcon set ship inside the package. No CDN links, no runtime dependencies besides Vue.
- **Vue or React.** [`react-ecosphere`](https://github.com/bacon-delight/react-ecosphere) is the same system for React 18.2 and 19, with the same props, markup and stylesheet. New components reach it after their Vue release. And since every component is plain HTML with BEM classes on design tokens, the stylesheet works in any stack.

| | Package | Repository |
|---|---|---|
| Vue 3.5+ | [`vue-ecosphere`](https://www.npmjs.com/package/vue-ecosphere) | this repository, and the docs at [ecosphere.dev](https://ecosphere.dev) |
| React 18.2+ / 19 | [`react-ecosphere`](https://www.npmjs.com/package/react-ecosphere) | [bacon-delight/react-ecosphere](https://github.com/bacon-delight/react-ecosphere) |

## Quick start

```sh
npm install vue-ecosphere
```

Using React? Install `react-ecosphere` instead and follow [its quick start](https://github.com/bacon-delight/react-ecosphere#quick-start). The docs show React code and APIs when you pick React at the top of any page.

Register the plugin and import the stylesheet once:

```ts
// main.ts
import { createApp } from "vue";
import Ecosphere from "vue-ecosphere";
import "vue-ecosphere/styles.css";
import App from "./App.vue";

createApp(App).use(Ecosphere).mount("#app");
```

Then build:

```vue
<script setup lang="ts">
import { ref } from "vue";
const email = ref("");
</script>

<template>
  <EcoTextField v-model="email" label="Email" required hint="We'll send the receipt here." />
  <EcoButton variant="primary" icon="add-line">New request</EcoButton>
  <EcoBadge tone="warning">Awaiting review</EcoBadge>
</template>
```

> Requires **Vue 3.5** or later.

<details>
<summary><strong>Import components individually</strong></summary>

<br />

Skip global registration and import only what you use, so unused components are tree-shaken:

```ts
app.use(Ecosphere, { components: false });
```

```vue
<script setup lang="ts">
import { EcoButton, EcoDataTable } from "vue-ecosphere";
</script>
```

Prefer a different tag prefix? `app.use(Ecosphere, { prefix: "Ui" })` registers `<UiButton>`, `<UiTextField>`…

</details>

<details>
<summary><strong>Use the stylesheet without Vue</strong></summary>

<br />

The Vue components render the system's markup exactly, so the classes work on their own:

```html
<link rel="stylesheet" href="node_modules/vue-ecosphere/dist/ecosphere.css" />

<button class="btn btn--primary" type="button">
  <i class="ri-add-line" aria-hidden="true"></i>New request
</button>
<span class="badge badge--warning"><span class="badge__dot" aria-hidden="true"></span>Awaiting review</span>
```

Each component's page on [ecosphere.dev](https://ecosphere.dev) documents its classes and states.

</details>

## Use with AI agents

The [Ecosphere skill](https://github.com/bacon-delight/ecosphere-skill) teaches coding agents the system: which component fits each need, the real props of the release you run, the tokens and the rules. Agents with it build Ecosphere screens instead of hand-rolling components or adding another UI kit, in Vue or React, and a second skill moves existing apps over from Ant Design or another kit.

```bash
# Claude Code
/plugin marketplace add bacon-delight/ecosphere-skill
/plugin install ecosphere@ecosphere

# Codex CLI and the ChatGPT desktop app
codex plugin marketplace add bacon-delight/ecosphere-skill
```

For claude.ai or a ChatGPT skill upload, download `ecosphere-skill.zip` from the [latest release](https://github.com/bacon-delight/ecosphere-skill/releases/latest). For Cursor, VS Code and other MCP agents, it is also on [Agensi](https://www.agensi.io/skills/ecosphere-build-vue-react-ui-with-a-design-system). The skill is regenerated from every vue-ecosphere and react-ecosphere release.

Agents that speak MCP (Cursor, VS Code, Claude Desktop and others) can connect to the [Ecosphere MCP server](https://github.com/bacon-delight/ecosphere-mcp) at `https://mcp.ecosphere.dev/mcp`, or run `npx -y ecosphere-mcp`. It is in the official MCP Registry as `io.github.bacon-delight/ecosphere` and listed on [Glama](https://glama.ai/mcp/servers/bacon-delight/ecosphere-mcp), [mcpservers.org](https://mcpservers.org/servers/bacon-delight/ecosphere-mcp) and [mcptry](https://mcptry.com/servers/io.github.bacon-delight/ecosphere). See [Build with AI agents](https://ecosphere.dev/docs/guide/ai-agents).

## Components

Every component has a live page with demos, code and an API table.

<img src="https://raw.githubusercontent.com/bacon-delight/vue-ecosphere/main/.github/assets/docs.png" alt="The Data table page on ecosphere.dev: a live table of open requests with search, sortable headers, status badges and row actions." width="100%" />

| | |
| --- | --- |
| **Foundations** | [Colors](https://ecosphere.dev/docs/foundations/colors) · [Icons](https://ecosphere.dev/docs/foundations/icons) · [Spacing](https://ecosphere.dev/docs/foundations/spacing) · [Typography](https://ecosphere.dev/docs/foundations/typography) |
| **Actions** | [Button](https://ecosphere.dev/docs/actions/button) · [Icon button](https://ecosphere.dev/docs/actions/icon-button) · [Link](https://ecosphere.dev/docs/actions/link) · [Split button](https://ecosphere.dev/docs/actions/split-button) |
| **Forms** | [Checkbox](https://ecosphere.dev/docs/forms/checkbox) · [Choice pills](https://ecosphere.dev/docs/forms/choice-pills) · [Choice prompt](https://ecosphere.dev/docs/forms/choice-prompt) · [Composer](https://ecosphere.dev/docs/forms/composer) · [Cycle select](https://ecosphere.dev/docs/forms/cycle-select) · [Date picker](https://ecosphere.dev/docs/forms/date-picker) · [Email field](https://ecosphere.dev/docs/forms/email-field) · [File upload](https://ecosphere.dev/docs/forms/file-upload) · [Number field](https://ecosphere.dev/docs/forms/number-field) · [OTP field](https://ecosphere.dev/docs/forms/otp-field) · [Phone field](https://ecosphere.dev/docs/forms/phone-field) · [Search field](https://ecosphere.dev/docs/forms/search-field) · [Segmented](https://ecosphere.dev/docs/forms/segmented) · [Select](https://ecosphere.dev/docs/forms/select) · [Select button](https://ecosphere.dev/docs/forms/select-button) · [Switch](https://ecosphere.dev/docs/forms/switch) · [Text field](https://ecosphere.dev/docs/forms/text-field) · [Textarea](https://ecosphere.dev/docs/forms/textarea) · [Theme switch](https://ecosphere.dev/docs/forms/theme-switch) · [Time picker](https://ecosphere.dev/docs/forms/time-picker) |
| **Navigation** | [Disclosure](https://ecosphere.dev/docs/navigation/disclosure) · [Filter chips](https://ecosphere.dev/docs/navigation/filter-chips) · [Pagination](https://ecosphere.dev/docs/navigation/pagination) · [Progress steps](https://ecosphere.dev/docs/navigation/progress-steps) · [Tabs](https://ecosphere.dev/docs/navigation/tabs) |
| **Layout** | [App shell](https://ecosphere.dev/docs/layout/app-shell) · [Card](https://ecosphere.dev/docs/layout/card) · [Divider](https://ecosphere.dev/docs/layout/divider) · [Fade in](https://ecosphere.dev/docs/layout/fade-in) · [Hero](https://ecosphere.dev/docs/layout/hero) · [Masthead](https://ecosphere.dev/docs/layout/masthead) · [Page grid](https://ecosphere.dev/docs/layout/page-grid) · [Page header](https://ecosphere.dev/docs/layout/page-header) · [Plan card](https://ecosphere.dev/docs/layout/plan-card) · [Thread](https://ecosphere.dev/docs/layout/thread) · [Timetable](https://ecosphere.dev/docs/layout/timetable) |
| **Data display** | [Avatar](https://ecosphere.dev/docs/data/avatar) · [Badge](https://ecosphere.dev/docs/data/badge) · [Checklist](https://ecosphere.dev/docs/data/checklist) · [Data table](https://ecosphere.dev/docs/data/data-table) · [Empty state](https://ecosphere.dev/docs/data/empty-state) · [File chip](https://ecosphere.dev/docs/data/file-chip) · [Findings](https://ecosphere.dev/docs/data/findings) · [Key–value](https://ecosphere.dev/docs/data/key-value) · [Leader row](https://ecosphere.dev/docs/data/leader-row) · [List row](https://ecosphere.dev/docs/data/list-row) · [Meter](https://ecosphere.dev/docs/data/meter) · [Placeholder](https://ecosphere.dev/docs/data/placeholder) · [Question item](https://ecosphere.dev/docs/data/question-item) · [Row group](https://ecosphere.dev/docs/data/row-group) · [Score](https://ecosphere.dev/docs/data/score) · [Skeleton](https://ecosphere.dev/docs/data/skeleton) · [Source row](https://ecosphere.dev/docs/data/source-row) · [Statistics](https://ecosphere.dev/docs/data/statistics) · [Table](https://ecosphere.dev/docs/data/table) · [Tags](https://ecosphere.dev/docs/data/tags) · [Task row](https://ecosphere.dev/docs/data/task-row) · [Timeline](https://ecosphere.dev/docs/data/timeline) · [Tree table](https://ecosphere.dev/docs/data/tree-table) · [Tree view](https://ecosphere.dev/docs/data/tree-view) |
| **Charts** | [Area chart](https://ecosphere.dev/docs/charts/area-chart) · [Bar chart](https://ecosphere.dev/docs/charts/bar-chart) · [Bar list](https://ecosphere.dev/docs/charts/bar-list) · [Chart tooltip](https://ecosphere.dev/docs/charts/chart-tooltip) · [Diverging bar chart](https://ecosphere.dev/docs/charts/diverging-bar-chart) · [Donut chart](https://ecosphere.dev/docs/charts/donut-chart) · [Heatmap](https://ecosphere.dev/docs/charts/heatmap) · [Line chart](https://ecosphere.dev/docs/charts/line-chart) · [Pie chart](https://ecosphere.dev/docs/charts/pie-chart) · [Radar chart](https://ecosphere.dev/docs/charts/radar-chart) · [Step line chart](https://ecosphere.dev/docs/charts/step-line-chart) |
| **Feedback & overlays** | [Compose modal](https://ecosphere.dev/docs/feedback/compose-modal) · [Confirm](https://ecosphere.dev/docs/feedback/confirm) · [Dialog](https://ecosphere.dev/docs/feedback/dialog) · [Drawer](https://ecosphere.dev/docs/feedback/drawer) · [Menu](https://ecosphere.dev/docs/feedback/menu) · [Notice](https://ecosphere.dev/docs/feedback/notice) · [Notifications](https://ecosphere.dev/docs/feedback/notifications) · [Spinner](https://ecosphere.dev/docs/feedback/spinner) · [Toast](https://ecosphere.dev/docs/feedback/toast) · [Tooltip](https://ecosphere.dev/docs/feedback/tooltip) · [Tour](https://ecosphere.dev/docs/feedback/tour) |

Also exported: `EcoIcon` (any of RemixIcon's 3,000+ glyphs), `EcoAuroraBackground` (the animated background on the landing page), and the `useToast()` and `useConfirm()` composables.

## Theming

Every colour, size and duration is a CSS custom property. Override tokens after the stylesheet to make the system yours:

```css
@import "vue-ecosphere/styles.css";

:root {
  --accent: #0f766e;        /* primary buttons, selection, charts */
  --accent-hover: #115e59;
  --app-canvas: #f7f8f7;    /* page and sidebar ground */
  --r-lg: 14px;             /* cards and panels */
}
```

### Dark theme

Every colour token has a dark value. Set `data-theme` on the root element, and components follow:

```html
<html data-theme="dark">   <!-- always dark -->
<html data-theme="auto">   <!-- follow the system setting -->
```

To let the reader choose, `EcoThemeSwitch` shows light, dark and match-device on one line (as icons, icons with names, or a labelled row), and `useEcoTheme()` applies and remembers the choice: see [Theme switch](https://ecosphere.dev/docs/forms/theme-switch).

The full set, with what each token is for, is on [Colors](https://ecosphere.dev/docs/foundations/colors) and [Spacing](https://ecosphere.dev/docs/foundations/spacing). Tokens are also published as JSON for design tools and scripts:

```ts
import tokens from "vue-ecosphere/tokens.json";
```

## TypeScript

Types ship with the package. Props, emits and slots are typed, and shared types are exported:

```ts
import type { EcoOption, StatusTone, IconName } from "vue-ecosphere";
```

## Principles

The system works best when a few rules hold:

1. One primary button per region. A danger button is that primary.
2. Status colour reaches the screen only through badges, scores, toasts and notices.
3. Numbers use the UI face with tabular figures, never the display serif.
4. Every disabled control comes with text that says why.
5. Labels are in sentence case, and destructive actions name their consequence: "Delete request", never "OK".

## Upgrading from 0.x

1.0 is a clean break: `v-eco-*` tags became `Eco*` components with new props, and the stylesheet is a separate import. The [migration guide](https://ecosphere.dev/docs/guide/migration) maps every 0.x component to its replacement, and the [changelog](CHANGELOG.md) lists what was removed.

## Contributing

```sh
npm install
npm run dev          # docs at http://localhost:5173
npm test             # vitest
npm run type-check   # vue-tsc
npm run build:lib    # the package → dist/
```

The design source of truth is the Ecosphere Design System artifact; a snapshot lives in `design-source/`. See [CONTRIBUTING.md](CONTRIBUTING.md) for conventions and how releases work: pushes to `main` deploy [ecosphere.dev](https://ecosphere.dev), and publishing a GitHub Release publishes to npm with provenance.

## License

[MIT](LICENSE). Bundled fonts: Google Sans and Fraunces under the SIL Open Font License 1.1, and RemixIcon under Apache 2.0.
