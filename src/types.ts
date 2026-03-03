export type OpenMode = 'reuse' | 'new-tab' | 'split-right' | 'split-down';

export type NavigationSource =
	| 'editor-link'
	| 'file-explorer'
	| 'search-result'
	| 'backlink'
	| 'outgoing-link'
	| 'graph'
	| 'quick-switcher'
	| 'command-palette'
	| 'unknown';

export type ModifierAction = 'force-reuse' | 'force-new-tab' | 'invert';

export type ExistingTabBehavior = 'switch' | 'always-new';

export type PluginSettings = {
	enabled: boolean;
	defaultMode: OpenMode;
	focusNewTab: boolean;

	sources: Record<NavigationSource, boolean>;

	respectDefaultModifiers: boolean;
	ctrlClickAction: ModifierAction;
	middleClickNewTab: boolean;

	existingTabBehavior: ExistingTabBehavior;
	unresolvedLinksInNewTab: boolean;

	debugLogging: boolean;
};

export const DEFAULT_SETTINGS: PluginSettings = {
	enabled: true,
	defaultMode: 'new-tab',
	focusNewTab: true,

	sources: {
		'editor-link': true,
		'file-explorer': true,
		'search-result': true,
		'backlink': false,
		'outgoing-link': false,
		'graph': false,
		'quick-switcher': false,
		'command-palette': false,
		'unknown': false,
	},

	respectDefaultModifiers: true,
	ctrlClickAction: 'invert',
	middleClickNewTab: true,

	existingTabBehavior: 'switch',
	unresolvedLinksInNewTab: true,

	debugLogging: false,
};

export type NavigationContext = {
	source: NavigationSource;
	targetPath: string;
	subpath: string | null;
	event: MouseEvent | null;
	isModifierHeld: boolean;
	isMiddleClick: boolean;
};

export type OpenDecision = {
	mode: OpenMode;
	focus: boolean;
	preferExisting: boolean;
};
