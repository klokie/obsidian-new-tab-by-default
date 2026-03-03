import { type NavigationContext, type OpenDecision, type PluginSettings } from './types';

export const decideOpenStrategy = (
	context: NavigationContext,
	settings: PluginSettings,
): OpenDecision | null => {
	if (!settings.enabled) {
		return null;
	}

	if (!settings.sources[context.source]) {
		return null;
	}

	let mode = settings.defaultMode;

	if (context.isModifierHeld && settings.respectDefaultModifiers) {
		return null;
	}

	if (context.isModifierHeld && !settings.respectDefaultModifiers) {
		switch (settings.ctrlClickAction) {
			case 'force-reuse':
				mode = 'reuse';
				break;
			case 'force-new-tab':
				mode = 'new-tab';
				break;
			case 'invert':
				mode = mode === 'reuse' ? 'new-tab' : 'reuse';
				break;
		}
	}

	if (context.isMiddleClick && settings.middleClickNewTab) {
		mode = 'new-tab';
	}

	if (mode === 'reuse') {
		return null;
	}

	return {
		mode,
		focus: settings.focusNewTab,
		preferExisting: settings.existingTabBehavior === 'switch',
	};
};
