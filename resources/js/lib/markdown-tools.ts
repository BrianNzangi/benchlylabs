export type EditResult = {value: string; selectionStart: number; selectionEnd: number};

export type Alignment = 'start' | 'center' | 'end' | 'justify';

const ALIGNMENT_MARKER = /^\{[^}\n]*\.align-(?:start|center|end|justify)[^}\n]*\}$/;

/**
 * Wrap the current selection in inline Markdown delimiters. Falls back to the
 * placeholder when nothing is selected and keeps the placeholder selected.
 */
export function wrapInline(value: string, start: number, end: number, before: string, after = '', placeholder = ''): EditResult {
    const selected = value.slice(start, end) || placeholder;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);

    return {
        value: next,
        selectionStart: start + before.length,
        selectionEnd: start + before.length + selected.length,
    };
}

/**
 * Prefix the current line, or every non-empty line in the selection, with a
 * Markdown marker. Numbered lists pass a function that increments per line.
 */
export function prefixLines(value: string, start: number, end: number, prefix: string | ((index: number) => string)): EditResult {
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;

    if (start === end) {
        const marker = typeof prefix === 'function' ? prefix(0) : prefix;
        const next = value.slice(0, lineStart) + marker + value.slice(lineStart);

        return {
            value: next,
            selectionStart: start + marker.length,
            selectionEnd: start + marker.length,
        };
    }

    const lineBreak = value.indexOf('\n', end);
    const lineEnd = lineBreak === -1 ? value.length : lineBreak;
    let counter = 0;
    const block = value
        .slice(lineStart, lineEnd)
        .split('\n')
        .map(line => line.trim() === '' ? line : (typeof prefix === 'function' ? prefix(counter++) : prefix) + line)
        .join('\n');
    const next = value.slice(0, lineStart) + block + value.slice(lineEnd);

    return {
        value: next,
        selectionStart: lineStart,
        selectionEnd: lineStart + block.length,
    };
}

function insertBlock(value: string, start: number, end: number, block: string, selectionOffset: number, selectionLength: number): EditResult {
    const before = value.slice(0, start);
    const after = value.slice(end);
    const leading = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
    const trailing = after === '' || after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
    const blockStart = start + leading.length;

    return {
        value: before + leading + block + trailing + after,
        selectionStart: blockStart + selectionOffset,
        selectionEnd: blockStart + selectionOffset + selectionLength,
    };
}

/**
 * Insert a GitHub-flavoured Markdown table. The first header placeholder is
 * selected so the author can start typing immediately.
 */
export function insertTable(value: string, start: number, end: number, columns: number, rows: number): EditResult {
    const columnCount = Math.min(6, Math.max(2, Math.trunc(columns)));
    const rowCount = Math.min(6, Math.max(2, Math.trunc(rows)));
    const cells = (fill: (index: number) => string) => Array.from({length: columnCount}, (_, index) => fill(index));
    const block = [
        `| ${cells(index => `Column ${index + 1}`).join(' | ')} |`,
        `| ${cells(() => '---').join(' | ')} |`,
        ...Array.from({length: rowCount - 1}, () => `| ${cells(() => '').join(' | ')} |`),
    ].join('\n');

    return insertBlock(value, start, end, block, 2, 'Column 1'.length);
}

/**
 * Wrap the selection in a fenced code block, or insert an empty block at the
 * cursor with the placeholder selected.
 */
export function insertCodeBlock(value: string, start: number, end: number): EditResult {
    const selected = value.slice(start, end);
    const block = selected === '' ? '```\ncode\n```' : '```\n' + selected + '\n```';

    return insertBlock(value, start, end, block, 4, selected === '' ? 'code'.length : selected.length);
}

export function insertHorizontalRule(value: string, start: number, end: number): EditResult {
    return insertBlock(value, start, end, '---', 3, 0);
}

/**
 * Toggle a `{.align-*}` block attribute above the paragraph(s) in the current
 * selection. `start` removes any alignment marker.
 */
export function toggleAlignment(value: string, start: number, end: number, alignment: Alignment): EditResult {
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const lineBreak = value.indexOf('\n', end);
    const lineEnd = lineBreak === -1 ? value.length : lineBreak;

    const blockStarts: number[] = [];
    let offset = lineStart;
    let inBlock = false;

    for (const line of value.slice(lineStart, lineEnd).split('\n')) {
        if (line.trim() === '' || ALIGNMENT_MARKER.test(line)) {
            inBlock = false;
        } else if (!inBlock) {
            blockStarts.push(offset);
            inBlock = true;
        }

        offset += line.length + 1;
    }

    if (blockStarts.length === 0) {
        const marker = `{.align-${alignment}}\n`;
        const next = value.slice(0, lineStart) + marker + value.slice(lineStart);

        return {value: next, selectionStart: lineStart + marker.length, selectionEnd: lineStart + marker.length};
    }

    let next = value;
    let selectionStart = start;
    let selectionEnd = end;

    const shift = (position: number, at: number, delta: number) => position >= at ? position + delta : position;

    for (let index = blockStarts.length - 1; index >= 0; index--) {
        const blockStart = blockStarts[index];
        const hasMarker = blockStart > 0;
        const markerStart = hasMarker ? next.lastIndexOf('\n', blockStart - 2) + 1 : 0;
        const markerLine = hasMarker ? next.slice(markerStart, blockStart - 1) : '';

        if (!hasMarker || !ALIGNMENT_MARKER.test(markerLine)) {
            if (alignment === 'start') {
                continue;
            }

            const marker = `{.align-${alignment}}`;
            next = next.slice(0, blockStart) + marker + '\n' + next.slice(blockStart);
            const delta = marker.length + 1;
            selectionStart = shift(selectionStart, blockStart, delta);
            selectionEnd = shift(selectionEnd, blockStart, delta);

            continue;
        }

        if (alignment === 'start') {
            next = next.slice(0, markerStart) + next.slice(blockStart);
            const delta = markerStart - blockStart;
            selectionStart = shift(selectionStart, markerStart, delta);
            selectionEnd = shift(selectionEnd, markerStart, delta);

            continue;
        }

        const updated = markerLine.replace(/\.align-(?:start|center|end|justify)/, `.align-${alignment}`);
        next = next.slice(0, markerStart) + updated + next.slice(blockStart - 1);
        const delta = updated.length - markerLine.length;
        selectionStart = shift(selectionStart, markerStart, delta);
        selectionEnd = shift(selectionEnd, markerStart, delta);
    }

    return {value: next, selectionStart, selectionEnd};
}
