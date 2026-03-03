import { App, PluginSettingTab, Setting } from 'obsidian';
import { type OpenMode, type ModifierAction, type ExistingTabBehavior, type NavigationSource } from './types';
import type OpenInNewTabPlugin from './main';

const SOURCE_LABELS: Record<NavigationSource, { name: string; desc: string }> = {
	'editor-link': {
		name: 'Editor links',
		desc: 'Internal links, wikilinks, and markdown links in the editor',
	},
	'file-explorer': {
		name: 'File Explorer',
		desc: 'Clicking files in the File Explorer sidebar',
	},
	'search-result': {
		name: 'Search results',
		desc: 'Clicking results in the Search view',
	},
	'backlink': {
		name: 'Backlinks',
		desc: 'Clicking items in the Backlinks pane',
	},
	'outgoing-link': {
		name: 'Outgoing links',
		desc: 'Clicking items in the Outgoing Links pane',
	},
	'graph': {
		name: 'Graph view',
		desc: 'Clicking nodes in the local or global graph',
	},
	'quick-switcher': {
		name: 'Quick Switcher',
		desc: 'Selecting items from the Quick Switcher',
	},
	'command-palette': {
		name: 'Command palette',
		desc: 'Open actions from the Command Palette',
	},
	'unknown': {
		name: 'Other sources',
		desc: 'Navigation from unrecognized sources',
	},
};

export class OpenInNewTabSettingTab extends PluginSettingTab {
	plugin: OpenInNewTabPlugin;

	constructor(app: App, plugin: OpenInNewTabPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		// --- Global ---

		containerEl.createEl('h2', { text: 'Global' });

		new Setting(containerEl)
			.setName('Enable plugin')
			.setDesc('Master toggle for all new-tab behavior')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.enabled).onChange(async (value) => {
					this.plugin.settings.enabled = value;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName('Default behavior')
			.setDesc('How to open files when the plugin intercepts a click')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('reuse', 'Reuse current tab')
					.addOption('new-tab', 'Open in new tab')
					.addOption('split-right', 'Split right')
					.addOption('split-down', 'Split down')
					.setValue(this.plugin.settings.defaultMode)
					.onChange(async (value) => {
						this.plugin.settings.defaultMode = value as OpenMode;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Focus new tab')
			.setDesc('When off, new tabs open in the background')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.focusNewTab).onChange(async (value) => {
					this.plugin.settings.focusNewTab = value;
					await this.plugin.saveSettings();
				}),
			);

		// --- Per-source toggles ---

		containerEl.createEl('h2', { text: 'Sources' });

		const mvpSources: NavigationSource[] = ['editor-link', 'file-explorer', 'search-result'];
		const v1Sources: NavigationSource[] = ['backlink', 'outgoing-link', 'graph', 'quick-switcher', 'command-palette'];

		for (const source of mvpSources) {
			const label = SOURCE_LABELS[source];
			new Setting(containerEl)
				.setName(label.name)
				.setDesc(label.desc)
				.addToggle((toggle) =>
					toggle.setValue(this.plugin.settings.sources[source]).onChange(async (value) => {
						this.plugin.settings.sources[source] = value;
						await this.plugin.saveSettings();
					}),
				);
		}

		containerEl.createEl('h3', { text: 'Additional sources (V1)' });

		for (const source of v1Sources) {
			const label = SOURCE_LABELS[source];
			new Setting(containerEl)
				.setName(label.name)
				.setDesc(label.desc)
				.addToggle((toggle) =>
					toggle.setValue(this.plugin.settings.sources[source]).onChange(async (value) => {
						this.plugin.settings.sources[source] = value;
						await this.plugin.saveSettings();
					}),
				);
		}

		// --- Modifiers ---

		containerEl.createEl('h2', { text: 'Modifier keys' });

		new Setting(containerEl)
			.setName('Respect default Obsidian modifiers')
			.setDesc('When on, Cmd/Ctrl-click uses Obsidian default behavior (no plugin override)')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.respectDefaultModifiers).onChange(async (value) => {
					this.plugin.settings.respectDefaultModifiers = value;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName('Cmd/Ctrl-click action')
			.setDesc('Only applies when "Respect default modifiers" is off')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('force-reuse', 'Force reuse current tab')
					.addOption('force-new-tab', 'Force new tab')
					.addOption('invert', 'Invert default behavior')
					.setValue(this.plugin.settings.ctrlClickAction)
					.onChange(async (value) => {
						this.plugin.settings.ctrlClickAction = value as ModifierAction;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Middle-click opens new tab')
			.setDesc('Middle mouse button always opens in a new tab')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.middleClickNewTab).onChange(async (value) => {
					this.plugin.settings.middleClickNewTab = value;
					await this.plugin.saveSettings();
				}),
			);

		// --- Edge rules ---

		containerEl.createEl('h2', { text: 'Edge rules' });

		new Setting(containerEl)
			.setName('If target is already open')
			.setDesc('Switch to the existing tab or always open a new one')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('switch', 'Switch to existing tab')
					.addOption('always-new', 'Always open a new tab')
					.setValue(this.plugin.settings.existingTabBehavior)
					.onChange(async (value) => {
						this.plugin.settings.existingTabBehavior = value as ExistingTabBehavior;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Unresolved links')
			.setDesc('Create new files in a new tab')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.unresolvedLinksInNewTab).onChange(async (value) => {
					this.plugin.settings.unresolvedLinksInNewTab = value;
					await this.plugin.saveSettings();
				}),
			);

		// --- Debug ---

		containerEl.createEl('h2', { text: 'Debug' });

		new Setting(containerEl)
			.setName('Debug logging')
			.setDesc('Log interception decisions to the developer console')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.debugLogging).onChange(async (value) => {
					this.plugin.settings.debugLogging = value;
					await this.plugin.saveSettings();
				}),
			);
	}
}
