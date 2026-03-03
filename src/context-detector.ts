import { type NavigationSource } from './types';
import { type Logger } from './logger';

type DetectionResult = {
	source: NavigationSource;
	targetPath: string | null;
	subpath: string | null;
};

const KNOWN_VIEW_CLASSES: Array<{ selector: string; source: NavigationSource }> = [
	{ selector: '.workspace-leaf-content[data-type="file-explorer"]', source: 'file-explorer' },
	{ selector: '.workspace-leaf-content[data-type="search"]', source: 'search-result' },
	{ selector: '.workspace-leaf-content[data-type="backlink"]', source: 'backlink' },
	{ selector: '.workspace-leaf-content[data-type="outgoing-link"]', source: 'outgoing-link' },
	{ selector: '.workspace-leaf-content[data-type="localgraph"]', source: 'graph' },
	{ selector: '.workspace-leaf-content[data-type="graph"]', source: 'graph' },
];

const extractTargetFromElement = (el: HTMLElement): { path: string | null; subpath: string | null } => {
	const href = el.getAttribute('data-href')
		?? el.getAttribute('href')
		?? el.closest('[data-path]')?.getAttribute('data-path');

	if (!href) {
		return { path: null, subpath: null };
	}

	const hashIndex = href.indexOf('#');
	if (hashIndex !== -1) {
		return {
			path: href.substring(0, hashIndex),
			subpath: href.substring(hashIndex),
		};
	}

	const caretIndex = href.indexOf('^');
	if (caretIndex !== -1) {
		return {
			path: href.substring(0, caretIndex),
			subpath: href.substring(caretIndex),
		};
	}

	return { path: href, subpath: null };
};

const detectSource = (el: HTMLElement): NavigationSource => {
	if (el.closest('.markdown-preview-view') || el.closest('.cm-editor')) {
		return 'editor-link';
	}

	for (const { selector, source } of KNOWN_VIEW_CLASSES) {
		if (el.closest(selector)) {
			return source;
		}
	}

	return 'unknown';
};

export const detectNavigationContext = (
	target: HTMLElement,
	logger: Logger,
): DetectionResult | null => {
	const isInternalLink = target.classList.contains('internal-link')
		|| target.closest('.internal-link') !== null;

	const closestTreeItemSelf = target.closest('.tree-item-self') as HTMLElement | null;

	const isFolderClick = closestTreeItemSelf !== null
		&& (closestTreeItemSelf.classList.contains('nav-folder-title')
			|| closestTreeItemSelf.closest('.tree-item')?.classList.contains('nav-folder') === true);

	const isTreeItem = !isFolderClick
		&& (closestTreeItemSelf !== null
			|| target.closest('.nav-file-title') !== null);

	const isSearchResult = target.closest('.search-result-file-match') !== null
		|| target.closest('.search-result-file-title') !== null;

	if (!isInternalLink && !isTreeItem && !isSearchResult) {
		return null;
	}

	const clickTarget = (isInternalLink
		? (target.classList.contains('internal-link') ? target : target.closest('.internal-link'))
		: target.closest('.tree-item-self') ?? target.closest('.nav-file-title')
			?? target.closest('.search-result-file-match') ?? target.closest('.search-result-file-title')
	) as HTMLElement | null;

	if (!clickTarget) {
		return null;
	}

	const { path, subpath } = extractTargetFromElement(clickTarget);
	const source = detectSource(clickTarget);

	logger.debug('detected context', { source, path, subpath });

	return { source, targetPath: path, subpath };
};
