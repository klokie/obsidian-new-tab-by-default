import { App, TFile, WorkspaceLeaf } from 'obsidian';
import { type OpenDecision } from './types';
import { type Logger } from './logger';

const findExistingLeaf = (app: App, file: TFile): WorkspaceLeaf | null => {
	const leaves: WorkspaceLeaf[] = [];
	app.workspace.iterateAllLeaves((leaf) => {
		const viewState = leaf.getViewState();
		if (viewState.state?.file === file.path) {
			leaves.push(leaf);
		}
	});
	return leaves[0] ?? null;
};

export const openFile = async (
	app: App,
	filePath: string,
	subpath: string | null,
	decision: OpenDecision,
	logger: Logger,
): Promise<boolean> => {
	const file = app.vault.getAbstractFileByPath(filePath);

	if (!file) {
		const resolved = app.metadataCache.getFirstLinkpathDest(filePath, '');
		if (!resolved) {
			logger.debug('could not resolve file', { filePath });
			return false;
		}
		return openFile(app, resolved.path, subpath, decision, logger);
	}

	if (!(file instanceof TFile)) {
		logger.debug('path is not a file', { filePath });
		return false;
	}

	if (decision.preferExisting) {
		const existing = findExistingLeaf(app, file);
		if (existing) {
			logger.debug('switching to existing leaf', { filePath });
			app.workspace.setActiveLeaf(existing, { focus: decision.focus });
			return true;
		}
	}

	let leaf: WorkspaceLeaf;

	switch (decision.mode) {
		case 'new-tab':
			leaf = app.workspace.getLeaf('tab');
			break;
		case 'split-right':
			leaf = app.workspace.getLeaf('split', 'vertical');
			break;
		case 'split-down':
			leaf = app.workspace.getLeaf('split', 'horizontal');
			break;
		default:
			leaf = app.workspace.getLeaf(false);
			break;
	}

	const openState: Record<string, unknown> = {};
	if (subpath) {
		if (subpath.startsWith('#')) {
			openState['eState'] = { subpath };
		} else if (subpath.startsWith('^')) {
			openState['eState'] = { subpath };
		}
	}

	await leaf.openFile(file, {
		active: decision.focus,
		...openState,
	});

	logger.debug('opened file', { filePath, mode: decision.mode, focus: decision.focus });
	return true;
};
