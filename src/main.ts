import { Plugin } from 'obsidian';
import { DEFAULT_SETTINGS, type PluginSettings } from './types';
import { OpenInNewTabSettingTab } from './settings-tab';
import { createLogger } from './logger';
import { detectNavigationContext } from './context-detector';
import { decideOpenStrategy } from './router';
import { openFile } from './navigator';

export default class OpenInNewTabPlugin extends Plugin {
	settings: PluginSettings = DEFAULT_SETTINGS;

	private logger = createLogger(() => this.settings);

	async onload() {
		await this.loadSettings();

		this.addSettingTab(new OpenInNewTabSettingTab(this.app, this));

		this.registerDomEvent(document, 'click', (evt: MouseEvent) => {
			this.handleClick(evt);
		}, true);

		this.registerDomEvent(document, 'auxclick', (evt: MouseEvent) => {
			if (evt.button === 1) {
				this.handleClick(evt);
			}
		}, true);

		this.logger.debug('plugin loaded');
	}

	onunload() {
		this.logger.debug('plugin unloaded');
	}

	async loadSettings() {
		const saved = await this.loadData() as Partial<PluginSettings> | null;
		this.settings = {
			...DEFAULT_SETTINGS,
			...saved,
			sources: {
				...DEFAULT_SETTINGS.sources,
				...(saved?.sources ?? {}),
			},
		};
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	private handleClick(evt: MouseEvent) {
		if (!this.settings.enabled) {
			return;
		}

		const target = evt.target as HTMLElement | null;
		if (!target) {
			return;
		}

		if (target.closest('a.external-link') || target.classList.contains('external-link')) {
			return;
		}

		const detection = detectNavigationContext(target, this.logger);
		if (!detection || !detection.targetPath) {
			return;
		}

		const isModifierHeld = evt.metaKey || evt.ctrlKey;
		const isMiddleClick = evt.button === 1;

		const decision = decideOpenStrategy(
			{
				source: detection.source,
				targetPath: detection.targetPath,
				subpath: detection.subpath,
				event: evt,
				isModifierHeld,
				isMiddleClick,
			},
			this.settings,
		);

		if (!decision) {
			return;
		}

		evt.preventDefault();
		evt.stopPropagation();

		this.logger.debug('intercepted navigation', {
			source: detection.source,
			target: detection.targetPath,
			decision,
		});

		openFile(this.app, detection.targetPath, detection.subpath, decision, this.logger)
			.catch((err: unknown) => {
				this.logger.warn('failed to open file', detection.targetPath, err);
			});
	}
}
