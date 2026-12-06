/**
 * Presentation-only metadata for universal file actions. The manifest carries
 * labels and icon identifiers but no descriptions, so keep the copy centralized
 * here and fall back through the authoritative operation before using generic
 * text.
 */
export const INITIAL_ACTION_LIMIT = 6;

const actionDescriptions: Record<string, string> = {
    'compress-pdf': 'Reduce the file size',
    'delete-pdf-pages': 'Remove pages you do not need',
    'extract-pdf-pages': 'Save selected pages as a new PDF',
    'jpg-to-pdf': 'Turn images into a PDF',
    'merge-pdf': 'Combine documents into one PDF',
    'ocr-pdf': 'Make scanned text searchable',
    'pdf-page-numbers': 'Add numbers to PDF pages',
    'pdf-to-jpg': 'Turn pages into JPG images',
    'pdf-to-word': 'Create an editable Word file',
    'pdf-watermark': 'Add a text watermark',
    'protect-pdf': 'Add password protection',
    'rotate-pdf': 'Change page orientation',
    'split-pdf': 'Separate or extract pages',
    'unlock-pdf': 'Remove a password you know',
    'word-to-pdf': 'Convert Word into a PDF',
};

const operationDescriptions: Record<string, string> = {
    compress: 'Reduce the file size',
    convert: 'Convert to a new format',
    edit: 'Make changes to the file',
    intelligence: 'Extract more from the file',
    merge: 'Combine files into one',
    optimize: 'Optimize the file',
    recommended: 'A suggested next step',
    security: 'Control access to the file',
};

export function actionDescription(action: {toolId: string; operation: string}): string {
    return actionDescriptions[action.toolId] ?? operationDescriptions[action.operation] ?? 'Open this tool';
}

/**
 * Collapsed grids show the first manifest-ordered actions; the caller renders
 * the original groups when the catalogue is expanded, so nothing is duplicated.
 */
export function planInitialActions<T>(groups: ReadonlyArray<{actions: readonly T[]}>, limit = INITIAL_ACTION_LIMIT): {visible: T[]; total: number; hasMore: boolean} {
    const all = groups.flatMap(group => [...group.actions]);

    return {visible: all.slice(0, limit), total: all.length, hasMore: all.length > limit};
}
