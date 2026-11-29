<p align="center"><img src="public/logo.png" width="112" alt="" /></p>
<h3 align="center">Ecosphere Design System</h3>
<p align="center">Calm interfaces for data-heavy work. A modern, lightweight design system for Vue 3, built on minimalism and inspired by Scandinavian architecture: blue on cool slate, quiet surfaces, and figures that never shift.</p>

<p align="center">
  <a href="https://www.npmjs.com/package/vue-ecosphere"><img alt="npm" src="https://img.shields.io/npm/v/vue-ecosphere?style=flat-square&label=npm"></a>
  <img alt="License" src="https://img.shields.io/npm/l/vue-ecosphere?style=flat-square">
  <a href="https://ecosphere.dev/"><img alt="Docs" src="https://img.shields.io/badge/docs-ecosphere.dev-1d57a6?style=flat-square"></a>
</p>

## Install

```sh
npm install vue-ecosphere
```

Vue 3.5+ is a peer dependency. Fonts (Google Sans, Fraunces) and the RemixIcon set ship inside the package — no CDN links to add.

## Use

```ts
// main.ts
import { createApp } from "vue";
import Ecosphere from "vue-ecosphere";
import "vue-ecosphere/styles.css";
import App from "./App.vue";

createApp(App).use(Ecosphere).mount("#app");
```

```vue
<EcoButton variant="primary" icon="add-line">New request</EcoButton>
<EcoTextField v-model="email" label="Email" required hint="We'll send the receipt here." />
<EcoBadge tone="warning">Awaiting review</EcoBadge>
```

Prefer explicit imports? Register nothing globally and import what you use:

```ts
app.use(Ecosphere, { components: false });
import { EcoButton, EcoDataTable } from "vue-ecosphere";
```

### Without Vue

Every component is plain HTML with BEM classes on design tokens, and the Vue components render exactly that markup. The stylesheet works on its own:

```html
<link rel="stylesheet" href="node_modules/vue-ecosphere/dist/ecosphere.css" />
<button class="btn btn--primary" type="button"><i class="ri-add-line" aria-hidden="true"></i>New request</button>
```

Design tokens are also published as JSON: `import tokens from "vue-ecosphere/tokens.json"`.

## What's inside

98 components across nine families — see them live at **[ecosphere.dev](https://ecosphere.dev/)**.

| Family | Components |
| --- | --- |
| Actions | Button, IconButton, Link, SplitButton |
| Forms | TextField, Textarea, Checkbox(Group), SearchField, NumberField, EmailField, PhoneField, OtpField, Select, SelectButton, ChoicePills, Segmented, CycleSelect, DatePicker, TimePicker, Composer, FileUpload |
| Navigation | Tabs, Pagination, FilterChips, ProgressSteps, Disclosure |
| Layout | AppShell, NavItem, Masthead, PageHeader, PageGrid, Card, Hero, Thread, Timetable |
| Data | Table, DataTable, TreeView, TreeTable, ListRow, TaskRow, RowGroup, Timeline, Stat, Kpi, KeyValue, Checklist, LeaderRow, SourceRow, Findings, QuestionItem |
| Display | Badge, Avatar, Score, Tags, Skeleton, EmptyState, Placeholder, Meter, PlanCard |
| Charts | BarChart, LineChart, AreaChart, StepLineChart, DivergingBarChart, BarList, PieChart, DonutChart, RadarChart |
| Feedback | Menu, Dialog, Drawer, ComposeModal, Toast (+ `useToast`), Notice, Notifications |
| General | Icon, AuroraBackground |

## Principles

- One primary button per region; a danger button is that primary.
- Status colour reaches the screen only through badges, scores, toasts and notices.
- Numbers use the UI face with tabular figures — never the display serif.
- Pair every disabled control with text that says why.
- Sentence case everywhere; name the consequence on destructive actions.

## Upgrading from 0.x

1.0 is a clean break: new component names (`v-eco-*` → `Eco*`), new props, a separate stylesheet import, and one theme. See [CHANGELOG.md](CHANGELOG.md) and the [migration guide](https://ecosphere.dev/docs/guide/migration).

## Develop

```sh
npm install
npm run dev          # docs site at http://localhost:5173
npm test             # vitest
npm run type-check   # vue-tsc
npm run build:lib    # the package → dist/
```

The design source of truth is the Ecosphere Design System artifact; a snapshot lives in `design-source/`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. Bundled fonts: Google Sans and Fraunces (SIL Open Font License 1.1), RemixIcon (Apache 2.0).
