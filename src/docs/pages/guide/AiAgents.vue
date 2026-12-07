<script setup lang="ts">
import { ref } from "vue";
import DocPage from "../../components/DocPage.vue";
import { EcoButton, EcoLink } from "vue-ecosphere";

const REPO = "https://github.com/bacon-delight/ecosphere-skill";
const AGENSI = "https://www.agensi.io/skills/ecosphere-build-vue-react-ui-with-a-design-system";

const claudeCommands = `/plugin marketplace add bacon-delight/ecosphere-skill
/plugin install ecosphere@ecosphere`;
const codexCommand = `codex plugin marketplace add bacon-delight/ecosphere-skill`;
const geminiCommand = `gemini extensions install https://github.com/bacon-delight/ecosphere-skill --auto-update`;
const skillsCommand = `npx skills add bacon-delight/ecosphere-skill`;
const MCP_URL = "https://mcp.ecosphere.dev/mcp";
const MCP_REPO = "https://github.com/bacon-delight/ecosphere-mcp";
const MCP_REGISTRY_NAME = "io.github.bacon-delight/ecosphere";
const mcpListings = [
	["MCP Registry", `https://registry.modelcontextprotocol.io/v0/servers?search=${MCP_REGISTRY_NAME}`],
	["npm", "https://www.npmjs.com/package/ecosphere-mcp"],
	["Glama", "https://glama.ai/mcp/servers/bacon-delight/ecosphere-mcp"],
	["mcpservers.org", "https://mcpservers.org/servers/bacon-delight/ecosphere-mcp"],
	["mcptry", "https://mcptry.com/servers/io.github.bacon-delight/ecosphere"],
];
const MCP_M8VEN = "https://m8ven.ai/mcp/bacon-delight-ecosphere-mcp-3af8hm?s=readme";
const MCP_M8VEN_BADGE =
	"https://m8ven.ai/badge/mcp/bacon-delight-ecosphere-mcp-3af8hm?variant=verified&v=1e11d9aea1c8e09b96c1bf4353908b8f";
const mcpClaudeCommand = `claude mcp add --transport http ecosphere ${MCP_URL}`;
const mcpJson = `{
  "mcpServers": {
    "ecosphere": { "command": "npx", "args": ["-y", "ecosphere-mcp"] }
  }
}`;
const mcpTools = [
	["list_components", "every component, by group"],
	["search_components", "find the component for a need, e.g. \"side panel\" or \"data grid\""],
	["get_component", "props, events, slots and v-models, for Vue, React or both"],
	["get_types", "the shared TypeScript types"],
	["get_tokens", "the design tokens: colour, type, spacing, radius, shadow, motion"],
	["get_design_rules", "the design guide: rules, which component when, recipes"],
	["get_setup", "install and setup for Vue, React or plain HTML"],
	["get_migration_mapping", "Ant Design components and icons mapped to Ecosphere"],
];

const prompts = [
	"Build a settings page with Ecosphere: profile fields, a notifications switch and a save button.",
	"Add an invoices table with sorting, pagination, a loading state and an empty state.",
	"Migrate src/views/UsersView.vue from Ant Design Vue to Ecosphere.",
	"In this Next.js app, replace the MUI dialogs and snackbars with react-ecosphere.",
	"Review this screen against the Ecosphere rules and fix what breaks them.",
];

const copied = ref<string | null>(null);
const commands = {
	claude: claudeCommands,
	codex: codexCommand,
	gemini: geminiCommand,
	skills: skillsCommand,
	mcpUrl: MCP_URL,
	mcpClaude: mcpClaudeCommand,
	mcpJson: mcpJson,
};
async function copy(key: keyof typeof commands) {
	try {
		await navigator.clipboard.writeText(commands[key]);
		copied.value = key;
		setTimeout(() => (copied.value = null), 1400);
	} catch {
		/* clipboard blocked: the command is visible anyway */
	}
}
</script>

<template>
	<DocPage
		group="Get started"
		title="Build with AI agents"
		summary="The Ecosphere skill teaches coding agents the system: which component fits each need, the real props of the release you run, the tokens and the rules, in Vue or in React. Install it once, and your agent builds Ecosphere screens instead of hand-rolling them or reaching for another kit. Agents that speak MCP can also connect to the Ecosphere MCP server."
	>
		<div class="doc-prose">
			<h2>What your agent learns</h2>
			<ul style="padding-left: 18px">
				<li>
					<strong>ecosphere</strong>: setup, a component for every need, recipes for shells, forms, tables,
					dialogs, toasts and charts, and a reference for every component with its props, events, slots and
					<code>v-model</code>s and a link to its page here for live examples, plus the tokens, the icons and the
					design guide. It detects whether the
					project uses Vue or React and writes for that package.
				</li>
				<li>
					<strong>ecosphere-migrate</strong>: a playbook for moving an app from Ant Design (Vue or React), another
					kit or hand-rolled components onto Ecosphere, with component and icon mappings, theme removal, CSS clean-up and a
					checklist.
				</li>
			</ul>
			<p>
				The skill is one plugin for Claude Code, Codex and the ChatGPT desktop app, an extension for Gemini CLI,
				a skill upload for claude.ai and ChatGPT, an MCP server for Cursor, VS Code and every other MCP client, and a
				listing on Agensi. It is free
				and MIT licensed, like Ecosphere.
			</p>
		</div>

		<section class="demo">
			<h2 class="display-3 demo__t">Claude Code</h2>
			<p class="body demo__d">
				Add the marketplace and install the plugin. Get updates with <code class="doc-code-inline">/plugin marketplace update ecosphere</code>,
				or turn on auto-update for the marketplace.
			</p>
			<pre class="demo__code" style="border-radius: var(--r-lg)"><code>{{ claudeCommands }}</code></pre>
			<EcoButton size="sm" variant="tertiary" :icon="copied === 'claude' ? 'check-line' : 'file-copy-line'" @click="copy('claude')">
				{{ copied === "claude" ? "Copied" : "Copy commands" }}
			</EcoButton>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Codex and the ChatGPT desktop app</h2>
			<p class="body demo__d">
				Add the marketplace, then open the Plugins directory, choose the <strong>Ecosphere</strong> marketplace
				and install <strong>Ecosphere</strong>. Workspace admins can also import the plugin from GitHub in the
				ChatGPT admin settings.
			</p>
			<pre class="demo__code" style="border-radius: var(--r-lg)"><code>{{ codexCommand }}</code></pre>
			<EcoButton size="sm" variant="tertiary" :icon="copied === 'codex' ? 'check-line' : 'file-copy-line'" @click="copy('codex')">
				{{ copied === "codex" ? "Copied" : "Copy command" }}
			</EcoButton>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Gemini CLI</h2>
			<p class="body demo__d">
				Install the extension from GitHub. With <code class="doc-code-inline">--auto-update</code> it follows each
				new release.
			</p>
			<pre class="demo__code" style="border-radius: var(--r-lg)"><code>{{ geminiCommand }}</code></pre>
			<EcoButton size="sm" variant="tertiary" :icon="copied === 'gemini' ? 'check-line' : 'file-copy-line'" @click="copy('gemini')">
				{{ copied === "gemini" ? "Copied" : "Copy command" }}
			</EcoButton>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Other agents, with the skills CLI</h2>
			<p class="body demo__d">
				The <code class="doc-code-inline">skills</code> CLI installs the skills into most coding agents' skill folders.
			</p>
			<pre class="demo__code" style="border-radius: var(--r-lg)"><code>{{ skillsCommand }}</code></pre>
			<EcoButton size="sm" variant="tertiary" :icon="copied === 'skills' ? 'check-line' : 'file-copy-line'" @click="copy('skills')">
				{{ copied === "skills" ? "Copied" : "Copy command" }}
			</EcoButton>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">The Ecosphere MCP server</h2>
			<a :href="MCP_M8VEN" target="_blank" rel="noopener" style="display: inline-block; margin-bottom: 12px">
				<img :src="MCP_M8VEN_BADGE" alt="M8ven Verified" height="20" />
			</a>
			<p class="body demo__d">
				For Cursor, VS Code, Claude Desktop, ChatGPT, Gemini CLI and any other client that speaks the Model Context
				Protocol. The server answers from the same references as the skill and updates with each release. It is
				read-only, needs no sign-in and collects nothing. Connect to the hosted server:
			</p>
			<pre class="demo__code" style="border-radius: var(--r-lg)"><code>{{ MCP_URL }}</code></pre>
			<EcoButton size="sm" variant="tertiary" :icon="copied === 'mcpUrl' ? 'check-line' : 'file-copy-line'" @click="copy('mcpUrl')">
				{{ copied === "mcpUrl" ? "Copied" : "Copy URL" }}
			</EcoButton>
			<p class="body demo__d">In Claude Code:</p>
			<pre class="demo__code" style="border-radius: var(--r-lg)"><code>{{ mcpClaudeCommand }}</code></pre>
			<EcoButton size="sm" variant="tertiary" :icon="copied === 'mcpClaude' ? 'check-line' : 'file-copy-line'" @click="copy('mcpClaude')">
				{{ copied === "mcpClaude" ? "Copied" : "Copy command" }}
			</EcoButton>
			<p class="body demo__d">
				Or run the <EcoLink href="https://www.npmjs.com/package/ecosphere-mcp">ecosphere-mcp</EcoLink> package
				locally over stdio (Node 20.10 or later), in any client's MCP config:
			</p>
			<pre class="demo__code" style="border-radius: var(--r-lg)"><code>{{ mcpJson }}</code></pre>
			<EcoButton size="sm" variant="tertiary" :icon="copied === 'mcpJson' ? 'check-line' : 'file-copy-line'" @click="copy('mcpJson')">
				{{ copied === "mcpJson" ? "Copied" : "Copy config" }}
			</EcoButton>
			<p class="body demo__d">Tools your agent gets:</p>
			<ul class="body" style="padding-left: 18px; margin: 0 0 12px">
				<li v-for="[name, what] in mcpTools" :key="name"><code class="doc-code-inline">{{ name }}</code>: {{ what }}</li>
			</ul>
			<EcoButton size="sm" icon="github-line" :href="`${MCP_REPO}#install`">Setup for every client</EcoButton>
			<p class="body demo__d" style="margin-top: 16px">
				It is in the official MCP Registry as <code class="doc-code-inline">{{ MCP_REGISTRY_NAME }}</code>, so clients
				that browse the registry can find and add it. Find it on:
			</p>
			<ul class="body" style="padding-left: 18px; margin: 0">
				<li v-for="[name, href] in mcpListings" :key="name"><EcoLink :href="href">{{ name }}</EcoLink></li>
			</ul>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">Agensi</h2>
			<p class="body demo__d">
				Ecosphere is listed on Agensi, a marketplace of agent skills. Add Agensi's MCP server to your agent and sign
				in, then ask for the Ecosphere skill: the agent loads it when it needs it, with nothing to download.
			</p>
			<EcoButton size="sm" icon="external-link-line" :href="AGENSI">Ecosphere on Agensi</EcoButton>
		</section>

		<section class="demo">
			<h2 class="display-3 demo__t">claude.ai and ChatGPT skill upload</h2>
			<p class="body demo__d">
				Download <code class="doc-code-inline">ecosphere-skill.zip</code> (and
				<code class="doc-code-inline">ecosphere-migrate-skill.zip</code>) from the latest release and upload each
				one as a skill. <code class="doc-code-inline">ecosphere-plugin.zip</code> is the whole plugin, for plugin
				upload.
			</p>
			<EcoButton size="sm" icon="download-2-line" :href="`${REPO}/releases/latest`">Latest release</EcoButton>
		</section>

		<div class="doc-prose">
			<h2>Try it</h2>
			<ul style="padding-left: 18px">
				<li v-for="p in prompts" :key="p">{{ p }}</li>
			</ul>

			<h2>How it stays current</h2>
			<p>
				The references are generated at each release tag from the vue-ecosphere source (the component metadata,
				these docs pages, the design notes and the tokens) and from react-ecosphere's type declarations.
				Publishing a new version of either package triggers the skill to regenerate, take a version of its own
				and publish it within minutes; each skill release then rebuilds and republishes the MCP server. The skill names the
				release it matches and tells the agent to check the version your project has installed.
			</p>
		</div>

		<div class="landing__cta" style="justify-content: flex-start">
			<EcoButton variant="primary" icon="github-line" :href="REPO">View on GitHub</EcoButton>
			<EcoButton icon-end="arrow-right-line" @click="$router.push('/docs/guide/getting-started')">Getting started</EcoButton>
		</div>
	</DocPage>
</template>
