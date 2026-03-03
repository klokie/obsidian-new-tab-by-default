import { type PluginSettings } from './types';

const PREFIX = '[new-tab-by-default]';

export const createLogger = (getSettings: () => PluginSettings) => ({
	debug: (...args: unknown[]) => {
		if (getSettings().debugLogging) {
			console.log(PREFIX, ...args);
		}
	},
	warn: (...args: unknown[]) => {
		console.warn(PREFIX, ...args);
	},
});

export type Logger = ReturnType<typeof createLogger>;
