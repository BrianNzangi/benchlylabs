import {forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState} from 'react';
import {FLOW_BLOCK_STYLES, FLOW_MARGIN_BOTTOM, flowPlainText, fontFamilyFromValue, normalizeHexColor, type FlowBlockStyle, type FlowFormatState, DEFAULT_FLOW_FORMAT} from '@/lib/pdf-flow';
import type {PdfAlign} from '@/lib/pdf-editor-model';

export type CreatePdfFlowEditorHandle = {
    applyBlockStyle: (style: FlowBlockStyle) => void;
    applyFontFamily: (family: string) => void;
    applyFontSize: (size: number) => void;
    toggleBold: () => void;
    toggleItalic: () => void;
    applyAlign: (align: PdfAlign) => void;
    applyColor: (color: string) => void;
};

type Props = {
    pageIndex: number;
    pageId: string;
    bodyHtml: string;
    pageHeight: number;
    nextPageBody?: string;
    initialCaretOffset?: number | null;
    disabled?: boolean;
    onCaretApplied?: () => void;
    onBodyChange: (pageIndex: number, html: string, record?: boolean) => void;
    onBeginTransaction: () => void;
    onEndTransaction: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onFocusPage: () => void;
    onFormatChange: (format: FlowFormatState) => void;
    onOverflow: (pageIndex: number, keepHtml: string, overflowHtml: string, caretOffsetInOverflow: number | null) => boolean;
    onPullFromNext: (pageIndex: number, nextBody: string) => void;
};

const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'BLOCKQUOTE']);

function isBlockElement(node: Node | null): node is HTMLElement {
    return node instanceof HTMLElement && BLOCK_TAGS.has(node.tagName.toUpperCase());
}

function defaultParagraphHtml(): string {
    return '<p data-block="body"><br></p>';
}

function closestBlock(node: Node | null, surface: HTMLElement): HTMLElement | null {
    let current = node instanceof HTMLElement ? node : node?.parentElement ?? null;

    while (current && current !== surface) {
        if (isBlockElement(current) && current.parentElement === surface) {
            return current;
        }
        current = current.parentElement;
    }

    return null;
}

function normalizeBlockStyles(surface: HTMLElement): void {
    const elementChildren = Array.from(surface.children).filter((child): child is HTMLElement => child instanceof HTMLElement);
    if (elementChildren.length === 0) {
        const paragraph = document.createElement('p');
        paragraph.dataset.block = 'body';
        while (surface.firstChild) {
            paragraph.appendChild(surface.firstChild);
        }
        if (!paragraph.firstChild) {
            paragraph.innerHTML = '<br>';
        }
        surface.appendChild(paragraph);
        return;
    }

    for (const child of elementChildren) {
        if (!BLOCK_TAGS.has(child.tagName.toUpperCase())) {
            continue;
        }
        if (!child.dataset.block || !FLOW_BLOCK_STYLES[child.dataset.block as FlowBlockStyle]) {
            child.dataset.block = 'body';
        }
    }
}

function cleanEditorHtml(surface: HTMLElement): string {
    const text = flowPlainText(surface.innerHTML).trim();
    if (text === '') {
        return '';
    }

    return surface.innerHTML;
}

function parseFontSize(value: string): number {
    const numeric = Number.parseFloat(value);
    if (!Number.isFinite(numeric) || numeric <= 0) {
        return FLOW_BLOCK_STYLES.body.fontSize;
    }

    return Math.max(6, Math.min(96, Math.round(numeric)));
}

function blockAlign(block: HTMLElement | null): PdfAlign {
    const align = block?.dataset.align;
    if (align === 'center' || align === 'right') {
        return align;
    }

    return 'left';
}

function blocksInRange(range: Range, surface: HTMLElement): HTMLElement[] {
    const blocks = Array.from(surface.children).filter((child): child is HTMLElement => isBlockElement(child));
    if (range.collapsed) {
        const block = closestBlock(range.startContainer, surface);
        return block ? [block] : blocks.slice(0, 1);
    }

    const intersecting = blocks.filter(block => {
        try {
            return range.intersectsNode(block);
        } catch {
            return false;
        }
    });

    if (intersecting.length > 0) {
        return intersecting;
    }

    const block = closestBlock(range.startContainer, surface);
    return block ? [block] : [];
}

function topLevelBlocks(surface: HTMLElement): HTMLElement[] {
    return Array.from(surface.children).filter((child): child is HTMLElement => isBlockElement(child));
}

function textOffsetInSurface(surface: HTMLElement, targetNode: Node, targetOffset: number): number {
    let total = 0;
    for (const block of topLevelBlocks(surface)) {
        const blockStart = total;
        const blockLength = (block.textContent ?? '').length;
        if (targetNode === block || block.contains(targetNode)) {
            if (targetNode === block) {
                let count = 0;
                const children = Array.from(block.childNodes);
                for (let index = 0; index < Math.min(targetOffset, children.length); index += 1) {
                    count += (children[index].textContent ?? '').length;
                }

                return blockStart + count;
            }

            const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
            let consumed = 0;
            let node = walker.nextNode();
            while (node) {
                if (node === targetNode) {
                    return blockStart + consumed + Math.min(targetOffset, (node.nodeValue ?? '').length);
                }
                consumed += (node.nodeValue ?? '').length;
                node = walker.nextNode();
            }

            return blockStart + blockLength;
        }
        total += blockLength + 1;
    }

    return total;
}

function placeCaretAtOffset(surface: HTMLElement, offset: number): Range | null {
    const blocks = topLevelBlocks(surface);
    let remaining = Math.max(0, offset);

    for (const block of blocks) {
        const textNodes: Text[] = [];
        const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        let blockLength = 0;
        while (node) {
            textNodes.push(node as Text);
            blockLength += (node.nodeValue ?? '').length;
            node = walker.nextNode();
        }

        if (remaining <= blockLength) {
            let consumed = 0;
            for (const textNode of textNodes) {
                const length = textNode.nodeValue?.length ?? 0;
                if (remaining <= consumed + length) {
                    const range = document.createRange();
                    range.setStart(textNode, Math.max(0, Math.min(length, remaining - consumed)));
                    range.collapse(true);
                    const selection = window.getSelection();
                    selection?.removeAllRanges();
                    selection?.addRange(range);

                    return range.cloneRange();
                }
                consumed += length;
            }

            const range = document.createRange();
            range.selectNodeContents(block);
            range.collapse(false);
            const selection = window.getSelection();
            selection?.removeAllRanges();
            selection?.addRange(range);

            return range.cloneRange();
        }

        remaining -= blockLength + 1;
    }

    const range = document.createRange();
    range.selectNodeContents(surface);
    range.collapse(false);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);

    return range.cloneRange();
}

function contentLimitPx(surface: HTMLElement, pageHeight: number): number {
    const rect = surface.getBoundingClientRect();
    const scale = rect.height / pageHeight;

    return rect.top + (pageHeight - FLOW_MARGIN_BOTTOM - surface.scrollTop) * scale;
}

function findOverflowBoundary(surface: HTMLElement, pageHeight: number): {blocks: HTMLElement[]; partialBlock: HTMLElement | null; limitPx: number} | null {
    const limitPx = contentLimitPx(surface, pageHeight);
    const blocks = topLevelBlocks(surface);

    for (let index = 0; index < blocks.length; index += 1) {
        const rect = blocks[index].getBoundingClientRect();
        if (rect.bottom > limitPx + 0.75) {
            return {
                blocks: blocks.slice(index),
                partialBlock: rect.top < limitPx - 0.75 ? blocks[index] : null,
                limitPx,
            };
        }
    }

    return null;
}

function textNodesInBlock(block: HTMLElement): Text[] {
    const nodes: Text[] = [];
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
        nodes.push(node as Text);
        node = walker.nextNode();
    }

    return nodes;
}

function pointAtBlockOffset(nodes: Text[], offset: number): {node: Text; offset: number} | null {
    if (nodes.length === 0) {
        return null;
    }

    let remaining = Math.max(0, offset);
    for (const node of nodes) {
        const length = node.nodeValue?.length ?? 0;
        if (remaining <= length) {
            return {node, offset: remaining};
        }
        remaining -= length;
    }

    const last = nodes[nodes.length - 1];

    return {node: last, offset: last.nodeValue?.length ?? 0};
}

function prefixRange(block: HTMLElement, nodes: Text[], offset: number): Range | null {
    const start = pointAtBlockOffset(nodes, 0);
    const end = pointAtBlockOffset(nodes, offset);
    if (!start || !end) {
        return null;
    }

    const range = document.createRange();
    range.setStart(start.node, start.offset);
    range.setEnd(block, block.childNodes.length);
    const actualEnd = pointAtBlockOffset(nodes, offset);
    if (!actualEnd) {
        return null;
    }
    range.setEnd(actualEnd.node, actualEnd.offset);

    return range;
}

function splitOverflowingBlock(block: HTMLElement, limitPx: number): HTMLElement | null {
    const nodes = textNodesInBlock(block);
    const totalLength = nodes.reduce((total, node) => total + (node.nodeValue?.length ?? 0), 0);
    if (totalLength === 0) {
        return null;
    }
    let low = 0;
    let high = totalLength;
    while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        const range = prefixRange(block, nodes, middle);
        if (!range) {
            break;
        }
        const rect = range.getBoundingClientRect();
        if (rect.height === 0 || rect.bottom <= limitPx + 0.75) {
            low = middle;
        } else {
            high = middle - 1;
        }
    }

    if (low <= 0 || low >= totalLength) {
        return null;
    }

    const splitPoint = pointAtBlockOffset(nodes, low);
    if (!splitPoint) {
        return null;
    }

    const suffix = document.createRange();
    suffix.setStart(splitPoint.node, splitPoint.offset);
    suffix.setEnd(block, block.childNodes.length);
    const fragment = suffix.extractContents();
    const remainder = block.cloneNode(false) as HTMLElement;
    remainder.appendChild(fragment);

    if ((remainder.textContent ?? '').trim() === '' && !remainder.querySelector('br')) {
        return null;
    }

    block.parentElement?.insertBefore(remainder, block.nextSibling);

    return remainder;
}

function stripFontSizes(root: ParentNode): void {
    root.querySelectorAll('[data-font-size]').forEach(node => {
        if (node instanceof HTMLElement) {
            delete node.dataset.fontSize;
            node.style.removeProperty('font-size');
        }
    });
}

function fontFamilyAt(node: Node, surface: HTMLElement): string {
    let current: Element | null = node instanceof HTMLElement ? node : node.parentElement;
    while (current && current !== surface) {
        if (current instanceof HTMLElement && current.dataset.fontFamily) {
            return fontFamilyFromValue(current.dataset.fontFamily);
        }
        current = current.parentElement;
    }

    return 'helvetica';
}

function readFormat(surface: HTMLElement, range: Range): FlowFormatState {
    const anchorNode = range.startContainer;
    const block = closestBlock(anchorNode, surface);
    const element = anchorNode instanceof HTMLElement ? anchorNode : anchorNode.parentElement;
    const computed = window.getComputedStyle(element ?? block ?? surface);
    const blockStyle = (block?.dataset.block as FlowBlockStyle | undefined) ?? 'body';
    const blockConfig = FLOW_BLOCK_STYLES[blockStyle] ?? FLOW_BLOCK_STYLES.body;
    const computedWeight = computed.fontWeight;
    const isBold = computedWeight === 'bold' || Number(computedWeight) >= 600;
    const isItalic = computed.fontStyle === 'italic';
    const selection = window.getSelection();
    const collapsed = range.collapsed;
    const bold = collapsed ? (document.queryCommandState('bold') || isBold) : isBold;
    const italic = collapsed ? (document.queryCommandState('italic') || isItalic) : isItalic;
    const color = normalizeHexColor(computed.color, blockConfig.color);

    return {
        block: blockStyle,
        fontFamily: fontFamilyAt(anchorNode, surface),
        fontSize: parseFontSize(computed.fontSize),
        bold,
        italic,
        color,
        align: blockAlign(block),
        hasSelection: Boolean(selection && !collapsed),
    };
}

function stripFontFamilies(root: ParentNode): void {
    root.querySelectorAll('[data-font-family]').forEach(node => {
        if (node instanceof HTMLElement) {
            delete node.dataset.fontFamily;
        }
    });
}

export const CreatePdfFlowEditor = forwardRef<CreatePdfFlowEditorHandle, Props>(function CreatePdfFlowEditor({
    pageId,
    pageIndex,
    bodyHtml,
    pageHeight,
    nextPageBody,
    initialCaretOffset = null,
    disabled = false,
    onCaretApplied,
    onBodyChange,
    onBeginTransaction,
    onEndTransaction,
    onUndo,
    onRedo,
    onFocusPage,
    onFormatChange,
    onOverflow,
    onPullFromNext,
}, ref) {
    const surfaceRef = useRef<HTMLDivElement>(null);
    const lastHtmlRef = useRef<string | null>(null);
    const savedRangeRef = useRef<Range | null>(null);
    const sessionActiveRef = useRef(false);
    const enterSourceRef = useRef<{block: HTMLElement | null; style: string | null} | null>(null);
    const reflowFrameRef = useRef<number | null>(null);
    const [empty, setEmpty] = useState(() => flowPlainText(bodyHtml).trim() === '');

    useLayoutEffect(() => {
        const surface = surfaceRef.current;
        if (!surface) {
            return;
        }

        const incoming = bodyHtml ?? '';
        if (lastHtmlRef.current === null || incoming !== lastHtmlRef.current) {
            surface.innerHTML = incoming === '' ? defaultParagraphHtml() : incoming;
            lastHtmlRef.current = incoming;
            savedRangeRef.current = null;
            setEmpty(flowPlainText(incoming).trim() === '');
            onFormatChange({...DEFAULT_FLOW_FORMAT});
        }

        if (initialCaretOffset !== null) {
            const range = placeCaretAtOffset(surface, initialCaretOffset);
            if (range) {
                savedRangeRef.current = range;
            }
            onCaretApplied?.();
        }
    }, [bodyHtml, pageId, initialCaretOffset]);

    useEffect(() => {
        const surface = surfaceRef.current;
        if (!surface) {
            return;
        }

        const handleSelectionChange = () => {
            const selection = window.getSelection();
            if (!selection || selection.rangeCount === 0) {
                return;
            }

            const range = selection.getRangeAt(0);
            if (!surface.contains(range.commonAncestorContainer)) {
                return;
            }

            savedRangeRef.current = range.cloneRange();
            onFormatChange(readFormat(surface, range));
        };

        document.addEventListener('selectionchange', handleSelectionChange);

        return () => document.removeEventListener('selectionchange', handleSelectionChange);
    }, [onFormatChange]);

    const finishSession = () => {
        if (!sessionActiveRef.current) {
            return;
        }

        sessionActiveRef.current = false;
        onEndTransaction();
    };

    const persistChange = (recordWhenIdle: boolean) => {
        const surface = surfaceRef.current;
        if (!surface) {
            return;
        }

        normalizeBlockStyles(surface);
        const html = cleanEditorHtml(surface);
        setEmpty(flowPlainText(html).trim() === '');
        if (html === lastHtmlRef.current) {
            const selection = window.getSelection();
            if (selection && selection.rangeCount > 0 && surface.contains(selection.getRangeAt(0).commonAncestorContainer)) {
                onFormatChange(readFormat(surface, selection.getRangeAt(0)));
            }
            return;
        }

        lastHtmlRef.current = html;
        if (sessionActiveRef.current) {
            onBodyChange(pageIndex, html, false);
        } else {
            onBodyChange(pageIndex, html, recordWhenIdle);
        }

        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0 && surface.contains(selection.getRangeAt(0).commonAncestorContainer)) {
            onFormatChange(readFormat(surface, selection.getRangeAt(0)));
        }
    };

    const ensureSelection = (): {surface: HTMLElement; selection: Selection; range: Range} | null => {
        const surface = surfaceRef.current;
        if (!surface) {
            return null;
        }

        let target: Range | null = null;
        const currentSelection = window.getSelection();
        if (currentSelection && currentSelection.rangeCount > 0) {
            const current = currentSelection.getRangeAt(0);
            if (surface.contains(current.commonAncestorContainer)) {
                target = current.cloneRange();
            }
        }

        const saved = savedRangeRef.current;
        if (saved && surface.contains(saved.commonAncestorContainer)) {
            if (target === null || (target.collapsed && !saved.collapsed)) {
                target = saved.cloneRange();
            }
        }

        if (target === null) {
            target = document.createRange();
            target.selectNodeContents(surface);
            target.collapse(false);
        }

        surface.focus();
        const selection = window.getSelection();
        if (!selection) {
            return null;
        }

        selection.removeAllRanges();
        selection.addRange(target);
        savedRangeRef.current = target.cloneRange();

        return {surface, selection, range: selection.getRangeAt(0)};
    };

    useImperativeHandle(ref, () => ({
        applyBlockStyle: style => {
            const context = ensureSelection();
            if (!context || !FLOW_BLOCK_STYLES[style]) {
                return;
            }

            for (const block of blocksInRange(context.range, context.surface)) {
                block.dataset.block = style;
                delete block.dataset.fontSize;
                block.style.removeProperty('font-size');
            }

            persistChange(true);
        },
        applyAlign: align => {
            const context = ensureSelection();
            if (!context) {
                return;
            }

            for (const block of blocksInRange(context.range, context.surface)) {
                if (align === 'left') {
                    delete block.dataset.align;
                } else {
                    block.dataset.align = align;
                }
            }

            persistChange(true);
        },
        applyFontFamily: family => {
            const context = ensureSelection();
            if (!context) {
                return;
            }

            const normalized = fontFamilyFromValue(family);
            const blocks = blocksInRange(context.range, context.surface);

            if (context.range.collapsed) {
                const block = closestBlock(context.range.startContainer, context.surface);
                if (block) {
                    block.dataset.fontFamily = normalized;
                }
            } else if (blocks.length === 1) {
                const range = context.range;
                const span = document.createElement('span');
                span.dataset.fontFamily = normalized;
                const fragment = range.extractContents();
                stripFontFamilies(fragment);
                span.appendChild(fragment);
                range.insertNode(span);
                const nextRange = document.createRange();
                nextRange.selectNodeContents(span);
                context.selection.removeAllRanges();
                context.selection.addRange(nextRange);
                savedRangeRef.current = nextRange.cloneRange();
            } else {
                for (const block of blocks) {
                    block.dataset.fontFamily = normalized;
                }
            }

            persistChange(true);
        },
        applyFontSize: size => {
            const context = ensureSelection();
            if (!context) {
                return;
            }

            const clamped = Math.max(6, Math.min(96, Math.round(size)));
            const blocks = blocksInRange(context.range, context.surface);

            if (context.range.collapsed) {
                const block = closestBlock(context.range.startContainer, context.surface);
                if (block) {
                    block.dataset.fontSize = String(clamped);
                    block.style.fontSize = `${clamped}px`;
                }
            } else if (blocks.length === 1) {
                const range = context.range;
                const span = document.createElement('span');
                span.dataset.fontSize = String(clamped);
                span.style.fontSize = `${clamped}px`;
                const fragment = range.extractContents();
                stripFontSizes(fragment);
                span.appendChild(fragment);
                range.insertNode(span);
                const nextRange = document.createRange();
                nextRange.selectNodeContents(span);
                context.selection.removeAllRanges();
                context.selection.addRange(nextRange);
                savedRangeRef.current = nextRange.cloneRange();
            } else {
                for (const block of blocks) {
                    block.dataset.fontSize = String(clamped);
                    block.style.fontSize = `${clamped}px`;
                }
            }

            persistChange(true);
        },
        toggleBold: () => {
            const context = ensureSelection();
            if (!context) {
                return;
            }

            document.execCommand('styleWithCSS', false, 'true');
            document.execCommand('bold');
            persistChange(true);
        },
        toggleItalic: () => {
            const context = ensureSelection();
            if (!context) {
                return;
            }

            document.execCommand('styleWithCSS', false, 'true');
            document.execCommand('italic');
            persistChange(true);
        },
        applyColor: color => {
            const context = ensureSelection();
            if (!context) {
                return;
            }

            const allowed = normalizeHexColor(color, '#111827');
            document.execCommand('styleWithCSS', false, 'true');
            document.execCommand('foreColor', false, allowed);
            persistChange(true);
        },
    }), [onBodyChange, pageIndex, onFormatChange, onEndTransaction]);

    const resolveOverflow = (): boolean => {
        const surface = surfaceRef.current;
        if (!surface) {
            return false;
        }

        const boundary = findOverflowBoundary(surface, pageHeight);
        if (!boundary) {
            return false;
        }

        const selection = window.getSelection();
        let caretGlobal: number | null = null;
        if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            if (surface.contains(range.commonAncestorContainer)) {
                caretGlobal = textOffsetInSurface(surface, range.startContainer, range.startOffset);
            }
        }

        const overflowBlocks = boundary.blocks;
        if (boundary.partialBlock) {
            const remainder = splitOverflowingBlock(boundary.partialBlock, boundary.limitPx);
            if (remainder) {
                overflowBlocks.shift();
                overflowBlocks.unshift(remainder);
            }
        }

        if (overflowBlocks.length === 0) {
            return false;
        }

        const container = document.createElement('div');
        overflowBlocks.forEach(node => container.appendChild(node));
        const overflowHtml = container.innerHTML;
        if (overflowHtml.trim() === '') {
            while (container.firstChild) {
                surface.appendChild(container.firstChild);
            }

            return false;
        }

        const keepHtml = cleanEditorHtml(surface);
        const keptLength = flowPlainText(keepHtml).length;
        let offsetInOverflow: number | null = null;
        let keptCaret: number | null = null;
        if (caretGlobal !== null) {
            if (caretGlobal >= keptLength) {
                offsetInOverflow = caretGlobal - keptLength;
            } else {
                keptCaret = caretGlobal;
            }
        }

        const accepted = onOverflow(pageIndex, keepHtml, overflowHtml, offsetInOverflow);
        if (!accepted) {
            while (container.firstChild) {
                surface.appendChild(container.firstChild);
            }
            if (caretGlobal !== null) {
                const range = placeCaretAtOffset(surface, caretGlobal);
                if (range) {
                    savedRangeRef.current = range;
                }
            }

            return false;
        }

        lastHtmlRef.current = keepHtml;
        setEmpty(flowPlainText(keepHtml).trim() === '');
        surface.scrollTop = 0;
        if (surface.children.length === 0) {
            surface.innerHTML = defaultParagraphHtml();
        }

        if (offsetInOverflow !== null) {
            finishSession();

            return true;
        }

        if (keptCaret !== null) {
            const range = placeCaretAtOffset(surface, keptCaret);
            if (range) {
                savedRangeRef.current = range;
                onFormatChange(readFormat(surface, range));
            }
        }

        return true;
    };

    const pullFromNextPage = () => {
        const surface = surfaceRef.current;
        if (!surface || !nextPageBody || flowPlainText(nextPageBody).trim() === '') {
            return;
        }

        const parsed = new DOMParser().parseFromString(`<body>${nextPageBody}</body>`, 'text/html');
        const candidates = Array.from(parsed.body.children).filter((child): child is HTMLElement => child instanceof HTMLElement);
        if (candidates.length === 0) {
            return;
        }

        const limitPx = contentLimitPx(surface, pageHeight);
        let moved = 0;
        let partialRemainder: string | null = null;
        let consumed = 0;

        for (let index = 0; index < candidates.length; index += 1) {
            const node = document.importNode(candidates[index], true) as HTMLElement;
            surface.appendChild(node);
            const blockOverflows = node.getBoundingClientRect().bottom > limitPx + 0.75;
            if (blockOverflows) {
                const remainder = splitOverflowingBlock(node, limitPx);
                if (remainder) {
                    partialRemainder = remainder.outerHTML;
                    remainder.remove();
                    moved += 1;
                    consumed = index + 1;
                    break;
                }
                surface.removeChild(node);
                consumed = index;
                break;
            }
            moved += 1;
            consumed = index + 1;
        }

        if (moved === 0) {
            return;
        }

        const remainingParts: string[] = [];
        if (partialRemainder) {
            remainingParts.push(partialRemainder);
        }
        candidates.slice(consumed).forEach(node => remainingParts.push(node.outerHTML));
        const nextRemaining = remainingParts.join('');
        const html = cleanEditorHtml(surface);
        lastHtmlRef.current = html;
        setEmpty(flowPlainText(html).trim() === '');
        onBodyChange(pageIndex, html, false);
        onPullFromNext(pageIndex, nextRemaining);

        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0 && surface.contains(selection.getRangeAt(0).commonAncestorContainer)) {
            savedRangeRef.current = selection.getRangeAt(0).cloneRange();
            onFormatChange(readFormat(surface, selection.getRangeAt(0)));
        }
    };

    const scheduleReflow = () => {
        if (reflowFrameRef.current !== null) {
            window.cancelAnimationFrame(reflowFrameRef.current);
        }

        reflowFrameRef.current = window.requestAnimationFrame(() => {
            reflowFrameRef.current = null;
            if (resolveOverflow()) {
                return;
            }
            pullFromNextPage();
        });
    };

    useEffect(() => {
        const frame = window.requestAnimationFrame(() => {
            resolveOverflow();
        });

        return () => {
            window.cancelAnimationFrame(frame);
            if (reflowFrameRef.current !== null) {
                window.cancelAnimationFrame(reflowFrameRef.current);
            }
        };
    }, [pageId]);

    useEffect(() => {
        if (!nextPageBody || flowPlainText(nextPageBody).trim() === '') {
            return;
        }

        const frame = window.requestAnimationFrame(() => {
            if (!resolveOverflow()) {
                pullFromNextPage();
            }
        });

        return () => window.cancelAnimationFrame(frame);
    }, [nextPageBody]);

    const handleInput = () => {
        const surface = surfaceRef.current;
        if (!surface) {
            return;
        }

        if (!sessionActiveRef.current) {
            sessionActiveRef.current = true;
            onBeginTransaction();
        }

        normalizeBlockStyles(surface);

        if (enterSourceRef.current) {
            const source = enterSourceRef.current;
            enterSourceRef.current = null;
            const selection = window.getSelection();
            const activeBlock = selection && selection.rangeCount > 0 ? closestBlock(selection.getRangeAt(0).startContainer, surface) : null;
            if (activeBlock && activeBlock !== source.block && ['title', 'subtitle', 'heading'].includes(source.style ?? '')) {
                activeBlock.dataset.block = 'body';
                delete activeBlock.dataset.align;
                activeBlock.style.removeProperty('font-size');
            }
        }

        const html = cleanEditorHtml(surface);
        setEmpty(flowPlainText(html).trim() === '');
        lastHtmlRef.current = html;
        onBodyChange(pageIndex, html, false);

        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0 && surface.contains(selection.getRangeAt(0).commonAncestorContainer)) {
            savedRangeRef.current = selection.getRangeAt(0).cloneRange();
            onFormatChange(readFormat(surface, selection.getRangeAt(0)));
        }

        scheduleReflow();
    };

    return <div className="relative h-full w-full select-text">
        <div
            ref={surfaceRef}
            className="pdf-flow-surface"
            contentEditable={!disabled}
            suppressContentEditableWarning
            spellCheck
            role="textbox"
            aria-multiline="true"
            aria-label="Document text"
            aria-disabled={disabled}
            onFocus={() => {
                document.execCommand('defaultParagraphSeparator', false, 'p');
                onFocusPage();
            }}
            onBlur={() => finishSession()}
            onBeforeInput={() => {
                if (!sessionActiveRef.current) {
                    sessionActiveRef.current = true;
                    onBeginTransaction();
                }
            }}
            onInput={handleInput}
            onKeyDown={event => {
                if (event.key === 'Enter' && surfaceRef.current) {
                    const selection = window.getSelection();
                    const block = selection && selection.rangeCount > 0 && surfaceRef.current.contains(selection.getRangeAt(0).commonAncestorContainer)
                        ? closestBlock(selection.getRangeAt(0).startContainer, surfaceRef.current)
                        : null;
                    enterSourceRef.current = {block, style: block?.dataset.block ?? null};
                }

                if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
                    event.preventDefault();
                    finishSession();
                    if (event.shiftKey) {
                        onRedo();
                    } else {
                        onUndo();
                    }

                    return;
                }

                if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y') {
                    event.preventDefault();
                    finishSession();
                    onRedo();
                }
            }}
            onPaste={event => {
                event.preventDefault();
                const text = event.clipboardData.getData('text/plain');
                if (text !== '') {
                    document.execCommand('insertText', false, text);
                }
            }}
        />
        {empty && !disabled && <p className="pointer-events-none absolute left-14 top-16 text-base text-slate-400">Start typing your document…</p>}
    </div>;
});
