import { EXTENDED_LATIN_PATTERN, textWidth } from '@/lib/pdf-text-metrics';
import type {PdfAlign, PdfElement, PdfLayoutId} from '@/lib/pdf-editor-model';

export const FONT_FAMILY_LABELS: Record<string, string> = {
    helvetica: 'Helvetica',
    inter: 'Inter',
    lora: 'Lora',
    'jetbrains-mono': 'JetBrains Mono',
};

export function fontFamilyFromValue(value: string | null | undefined): string {
    const normalized = (value ?? '').toLowerCase();
    if (normalized.includes('inter')) {
        return 'inter';
    }
    if (normalized.includes('lora')) {
        return 'lora';
    }
    if (normalized.includes('jetbrains')) {
        return 'jetbrains-mono';
    }

    return 'helvetica';
}

export type FlowBlockStyle = 'title' | 'subtitle' | 'heading' | 'body' | 'small';

export type FlowBlockConfig = {
    label: string;
    fontSize: number;
    bold: boolean;
    italic: boolean;
    color: string;
    lineHeight: number;
    marginTop: number;
    marginBottom: number;
};

export const FLOW_BLOCK_STYLES: Record<FlowBlockStyle, FlowBlockConfig> = {
    title: {label: 'Title', fontSize: 28, bold: true, italic: false, color: '#111827', lineHeight: 1.2, marginTop: 0, marginBottom: 8},
    subtitle: {label: 'Subtitle', fontSize: 16, bold: false, italic: false, color: '#6b7280', lineHeight: 1.35, marginTop: 0, marginBottom: 12},
    heading: {label: 'Heading', fontSize: 18, bold: true, italic: false, color: '#111827', lineHeight: 1.25, marginTop: 8, marginBottom: 6},
    body: {label: 'Body', fontSize: 12, bold: false, italic: false, color: '#111827', lineHeight: 1.55, marginTop: 0, marginBottom: 8},
    small: {label: 'Small', fontSize: 10, bold: false, italic: false, color: '#6b7280', lineHeight: 1.4, marginTop: 0, marginBottom: 6},
};

export const FLOW_BLOCK_STYLE_IDS = Object.keys(FLOW_BLOCK_STYLES) as FlowBlockStyle[];
export const FLOW_MARGIN_X = 56;
export const FLOW_MARGIN_TOP = 64;
export const FLOW_MARGIN_BOTTOM = 56;

const ALLOWED_COLORS = new Set([
    '#111827', '#374151', '#6b7280', '#9ca3af', '#ffffff', '#000000',
    '#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#0891b2', '#2563eb',
    '#7c3aed', '#db2777', '#f59e0b', '#10b981',
]);

export type FlowFormatState = {
    block: FlowBlockStyle;
    fontFamily: string;
    fontSize: number;
    bold: boolean;
    italic: boolean;
    color: string;
    align: PdfAlign;
    hasSelection: boolean;
};

export const DEFAULT_FLOW_FORMAT: FlowFormatState = {
    block: 'body',
    fontFamily: 'helvetica',
    fontSize: FLOW_BLOCK_STYLES.body.fontSize,
    bold: false,
    italic: false,
    color: FLOW_BLOCK_STYLES.body.color,
    align: 'left',
    hasSelection: false,
};

function formatDate(): string {
    return new Date().toLocaleDateString(undefined, {year: 'numeric', month: 'short', day: 'numeric'});
}

function escapeHtml(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function block(style: FlowBlockStyle, text: string, align?: PdfAlign): string {
    const alignAttribute = align && align !== 'left' ? ` data-align="${align}"` : '';
    return `<p data-block="${style}"${alignAttribute}>${escapeHtml(text)}</p>`;
}

export function flowTemplate(layoutId: PdfLayoutId, _pageWidth: number, _pageHeight: number): string {
    const date = formatDate();

    switch (layoutId) {
        case 'blank':
            return '';
        case 'title':
            return [
                block('title', 'Document title', 'center'),
                block('subtitle', 'Subtitle or short description', 'center'),
                block('small', date, 'center'),
            ].join('');
        case 'report':
            return [
                block('title', 'Report title'),
                block('small', date),
                block('heading', 'Section heading'),
                block('body', 'Write your report content here. Select text to make it bold, italic or change its color and size, or press Enter to start a new paragraph.'),
                block('heading', 'Next section'),
                block('body', 'Add the next part of your report here. Choose a text style from the sidebar and update the page layout at any time.'),
                block('small', 'Benchly Labs'),
            ].join('');
        case 'two-column':
            return [
                block('title', 'Two-column page'),
                block('heading', 'Column one'),
                block('body', 'Add your first column content here. This column is ready for notes, comparisons or supporting details.'),
                block('heading', 'Column two'),
                block('body', 'Add your second column content here. Use text styles and formatting to keep both sections visually consistent.'),
            ].join('');
        case 'letter':
            return [
                block('small', 'Your Name\nYour Address\nCity, Country'),
                block('small', date, 'right'),
                block('body', 'Recipient Name\nCompany\nAddress'),
                block('body', 'Dear Recipient,'),
                block('body', 'Write your letter here. Select text to format your message, press Enter for a new paragraph, and change the page layout from the sidebar whenever needed.'),
                block('body', 'Sincerely,'),
                block('small', 'Your name'),
            ].join('');
        case 'checklist':
            return [
                block('title', 'Checklist'),
                block('small', date, 'right'),
                block('body', '• Checklist item 1'),
                block('body', '• Checklist item 2'),
                block('body', '• Checklist item 3'),
                block('body', '• Checklist item 4'),
                block('body', '• Checklist item 5'),
            ].join('');
        case 'invoice':
            return [
                block('title', 'INVOICE'),
                block('small', `Invoice #: INV-001\nDate: ${date}\nDue: On receipt`, 'right'),
                block('body', 'Bill to\nClient name\nClient address'),
                block('heading', 'Description · Qty · Amount'),
                block('body', 'Service or item 1 · 1 · 0.00'),
                block('body', 'Service or item 2 · 1 · 0.00'),
                block('body', 'Service or item 3 · 1 · 0.00'),
                block('heading', 'Total: 0.00', 'right'),
                block('small', 'Thank you for your business.'),
            ].join('');
        case 'document':
        default:
            return [
                block('title', 'Document title'),
                block('small', date),
                block('body', 'Click here and start typing your document. Select any text to make it bold, italic or change its color and size, press Enter for a new paragraph, or choose a layout from the sidebar.'),
            ].join('');
    }
}

export function normalizeHexColor(value: string | null | undefined, fallback = '#111827'): string {
    if (!value) {
        return fallback;
    }

    const input = value.trim().toLowerCase();
    let hex = '';

    if (input.startsWith('#')) {
        const raw = input.slice(1);
        if (raw.length === 3) {
            hex = `#${raw.split('').map(character => `${character}${character}`).join('')}`;
        } else if (/^[0-9a-f]{6}$/.test(raw)) {
            hex = `#${raw}`;
        }
    } else {
        const match = input.match(/^rgba?\(\s*([0-9.]+)[,\s]+([0-9.]+)[,\s]+([0-9.]+)/);
        if (match) {
            const channels = [match[1], match[2], match[3]].map(channel => Math.max(0, Math.min(255, Math.round(Number(channel)))));
            hex = `#${channels.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
        }
    }

    return ALLOWED_COLORS.has(hex) ? hex : fallback;
}

type RunStyle = {
    fontFamily: string;
    fontSize: number;
    bold: boolean;
    italic: boolean;
    color: string;
};

type FlowRun = {text: string; style: RunStyle};

type FlowParagraphStyle = RunStyle & {
    block: FlowBlockStyle;
    lineHeight: number;
    marginTop: number;
    marginBottom: number;
    align: PdfAlign;
};

type FlowParagraph = {style: FlowParagraphStyle; runs: FlowRun[]};

type BuildSegment = {text: string; style: RunStyle; width: number};
type BuildLine = {segments: BuildSegment[]; width: number; fontSize: number};

function blockStyleFromElement(element: Element): FlowBlockStyle {
    const declared = element.getAttribute('data-block') as FlowBlockStyle | null;
    if (declared && FLOW_BLOCK_STYLES[declared]) {
        return declared;
    }

    const tag = element.tagName.toUpperCase();
    if (tag === 'H1') {
        return 'title';
    }
    if (tag === 'H2' || tag === 'H3' || tag === 'H4') {
        return 'heading';
    }

    return 'body';
}

function parseStyleDeclarations(style: string): Record<string, string> {
    const result: Record<string, string> = {};
    for (const part of style.split(';')) {
        const separator = part.indexOf(':');
        if (separator < 0) {
            continue;
        }
        result[part.slice(0, separator).trim().toLowerCase()] = part.slice(separator + 1).trim();
    }

    return result;
}

function parseStyleNumber(value: string | null | undefined): number | null {
    if (!value) {
        return null;
    }
    const match = value.match(/-?[0-9.]+/);
    if (!match) {
        return null;
    }
    const numeric = Number(match[0]);
    if (!Number.isFinite(numeric) || numeric <= 0) {
        return null;
    }

    return value.includes('pt') && !value.includes('px') ? numeric : Math.round(numeric);
}

function applyInlineOverrides(style: RunStyle, element: Element, tag: string): RunStyle {
    const next = {...style};
    const inline = parseStyleDeclarations(element.getAttribute('style') ?? '');

    if (tag === 'STRONG' || tag === 'B') {
        next.bold = true;
    }
    if (tag === 'EM' || tag === 'I') {
        next.italic = true;
    }
    if (inline['font-weight']) {
        const weight = inline['font-weight'].toLowerCase();
        next.bold = weight === 'bold' || weight === 'bolder' || Number(weight) >= 600;
    }
    if (inline['font-style']) {
        next.italic = inline['font-style'].toLowerCase() === 'italic';
    }
    if (element.getAttribute('data-font-family')) {
        next.fontFamily = fontFamilyFromValue(element.getAttribute('data-font-family'));
    } else if (inline['font-family']) {
        next.fontFamily = fontFamilyFromValue(inline['font-family']);
    }
    if (inline.color) {
        next.color = normalizeHexColor(inline.color, next.color);
    }
    if (element.getAttribute('color')) {
        next.color = normalizeHexColor(element.getAttribute('color'), next.color);
    }
    const datasetSize = element.getAttribute('data-font-size');
    if (datasetSize) {
        const size = Number(datasetSize);
        if (Number.isFinite(size)) {
            next.fontSize = Math.max(6, Math.min(96, Math.round(size)));
        }
    } else if (inline['font-size']) {
        const size = parseStyleNumber(inline['font-size']);
        if (size !== null) {
            next.fontSize = Math.max(6, Math.min(96, Math.round(size)));
        }
    }

    return next;
}

function collectRuns(node: Node, style: RunStyle, runs: FlowRun[]): void {
    if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent ?? '';
        if (text !== '') {
            runs.push({text, style: {...style}});
        }

        return;
    }

    if (!(node instanceof Element)) {
        return;
    }

    const tag = node.tagName.toUpperCase();
    if (tag === 'BR') {
        runs.push({text: '\n', style: {...style}});
        return;
    }

    if (tag === 'SCRIPT' || tag === 'STYLE') {
        return;
    }

    const nextStyle = applyInlineOverrides(style, node, tag);
    for (const child of Array.from(node.childNodes)) {
        collectRuns(child, nextStyle, runs);
    }
}

function parseFlowParagraphs(html: string): FlowParagraph[] {
    if (typeof DOMParser === 'undefined') {
        const text = stripHtmlFallback(html);
        if (text.trim() === '') {
            return [];
        }

        return [{style: paragraphStyle('body', 'left', '.pdf-flow-surface'), runs: [{text, style: baseRunStyle('body', '.pdf-flow-surface')}]}];
    }

    const parsed = new DOMParser().parseFromString(`<body>${html || ''}</body>`, 'text/html');
    const paragraphs: FlowParagraph[] = [];
    const pendingInlineNodes: Node[] = [];

    const flushInline = () => {
        if (pendingInlineNodes.length === 0) {
            return;
        }
        const runs: FlowRun[] = [];
        for (const node of pendingInlineNodes.splice(0)) {
            collectRuns(node, baseRunStyle('body', '.pdf-flow-surface'), runs);
        }
        if (runs.length > 0) {
            paragraphs.push({style: paragraphStyle('body', 'left', '.pdf-flow-surface'), runs});
        }
    };

    for (const child of Array.from(parsed.body.childNodes)) {
        if (child.nodeType === Node.TEXT_NODE) {
            if ((child.textContent ?? '').trim() !== '') {
                pendingInlineNodes.push(child);
            }
            continue;
        }

        if (!(child instanceof Element)) {
            continue;
        }

        const tag = child.tagName.toUpperCase();
        if (['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'BLOCKQUOTE'].includes(tag)) {
            flushInline();
            const blockStyle = blockStyleFromElement(child);
            const align = normalizeAlign(child.getAttribute('data-align') ?? parseStyleDeclarations(child.getAttribute('style') ?? '')['text-align']);
            const style = paragraphStyle(blockStyle, align, '.pdf-flow-surface', child);
            const runs: FlowRun[] = [];
            for (const inlineChild of Array.from(child.childNodes)) {
                collectRuns(inlineChild, baseRunStyle(blockStyle, '.pdf-flow-surface', child), runs);
            }
            paragraphs.push({style, runs});
            continue;
        }

        pendingInlineNodes.push(child);
    }

    flushInline();

    return paragraphs;
}

function normalizeAlign(value: string | null | undefined): PdfAlign {
    if (value === 'center' || value === 'right') {
        return value;
    }

    return 'left';
}

function baseRunStyle(blockStyle: FlowBlockStyle, _selector: string, element?: Element): RunStyle {
    const config = FLOW_BLOCK_STYLES[blockStyle];
    const style: RunStyle = {
        fontFamily: 'helvetica',
        fontSize: config.fontSize,
        bold: config.bold,
        italic: config.italic,
        color: config.color,
    };

    if (element) {
        const inline = parseStyleDeclarations(element.getAttribute('style') ?? '');
        if (element.getAttribute('data-font-family')) {
            style.fontFamily = fontFamilyFromValue(element.getAttribute('data-font-family'));
        } else if (inline['font-family']) {
            style.fontFamily = fontFamilyFromValue(inline['font-family']);
        }
        if (inline['font-size']) {
            const size = parseStyleNumber(inline['font-size']);
            if (size !== null) {
                style.fontSize = Math.max(6, Math.min(96, size));
            }
        }
        if (inline['font-weight']) {
            const weight = inline['font-weight'].toLowerCase();
            style.bold = weight === 'bold' || weight === 'bolder' || Number(weight) >= 600;
        }
        if (inline['font-style']) {
            style.italic = inline['font-style'].toLowerCase() === 'italic';
        }
        if (inline.color) {
            style.color = normalizeHexColor(inline.color, style.color);
        }
    }

    return style;
}

function paragraphStyle(blockStyle: FlowBlockStyle, align: PdfAlign, _selector: string, element?: Element): FlowParagraphStyle {
    const config = FLOW_BLOCK_STYLES[blockStyle];
    const base = baseRunStyle(blockStyle, _selector, element);

    return {
        ...base,
        block: blockStyle,
        lineHeight: config.lineHeight,
        marginTop: config.marginTop,
        marginBottom: config.marginBottom,
        align,
    };
}

function stripHtmlFallback(html: string): string {
    return html
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"');
}

function collectPlainText(node: Node, parts: string[]): void {
    if (node.nodeType === Node.TEXT_NODE) {
        parts.push((node.textContent ?? '').replace(/\u00a0/g, ' '));
        return;
    }

    if (!(node instanceof Element)) {
        return;
    }

    const tag = node.tagName.toUpperCase();
    if (tag === 'BR') {
        parts.push('\n');
        return;
    }
    if (tag === 'SCRIPT' || tag === 'STYLE') {
        return;
    }

    const block = ['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'BLOCKQUOTE'].includes(tag);
    for (const child of Array.from(node.childNodes)) {
        collectPlainText(child, parts);
    }
    if (block) {
        parts.push('\n');
    }
}

export function flowPlainText(html: string | undefined | null): string {
    if (!html) {
        return '';
    }

    if (typeof DOMParser === 'undefined') {
        return stripHtmlFallback(html);
    }

    const parsed = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
    const parts: string[] = [];
    collectPlainText(parsed.body, parts);

    return parts.join('');
}

export function hasFlowText(html: string | undefined | null): boolean {
    return flowPlainText(html).trim().length > 0;
}

export function countFlowWords(html: string | undefined | null): number {
    const text = flowPlainText(html).trim();
    if (text === '') {
        return 0;
    }

    return text.split(/\s+/).filter(Boolean).length;
}

export function countDocumentWords(document: {pages: Array<{body?: string; elements: Array<{type: string; text?: string}>}>}): number {
    return document.pages.reduce((total, page) => {
        const legacyText = page.elements.filter(element => ['text', 'date', 'time'].includes(element.type)).map(element => element.text ?? '').join(' ');
        return total + countFlowWords(page.body) + countFlowWords(legacyText);
    }, 0);
}

type Token = {type: 'word' | 'space' | 'newline'; text: string; style: RunStyle};

function tokenizeRuns(runs: FlowRun[]): Token[] {
    const tokens: Token[] = [];

    for (const run of runs) {
        let word = '';
        const flushWord = () => {
            if (word !== '') {
                tokens.push({type: 'word', text: word, style: run.style});
                word = '';
            }
        };

        for (const character of run.text.replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').replace(/\t/g, '    ')) {
            if (character === '\n') {
                flushWord();
                tokens.push({type: 'newline', text: '\n', style: run.style});
            } else if (character === ' ') {
                flushWord();
                tokens.push({type: 'space', text: ' ', style: run.style});
            } else {
                word += character;
            }
        }

        flushWord();
    }

    return tokens;
}

function appendSegment(line: BuildLine, text: string, style: RunStyle): void {
    if (text === '') {
        return;
    }
    const width = textWidth(text, style.fontSize, style.fontFamily, style.bold, style.italic);
    const previous = line.segments[line.segments.length - 1];
    if (previous && previous.style.fontSize === style.fontSize && previous.style.fontFamily === style.fontFamily && previous.style.bold === style.bold && previous.style.italic === style.italic && previous.style.color === style.color) {
        previous.text += text;
        previous.width += width;
    } else {
        line.segments.push({text, style: {...style}, width});
    }
    line.width += width;
    line.fontSize = Math.max(line.fontSize, style.fontSize);
}

function buildParagraphLines(runs: FlowRun[], paragraph: FlowParagraphStyle, maxWidth: number): BuildLine[] {
    const tokens = tokenizeRuns(runs);
    const lines: BuildLine[] = [];
    let current: BuildLine = {segments: [], width: 0, fontSize: paragraph.fontSize};

    const flush = () => {
        lines.push(current);
        current = {segments: [], width: 0, fontSize: paragraph.fontSize};
    };

    const appendToken = (token: Token) => {
        const tokenWidth = textWidth(token.text, token.style.fontSize, token.style.fontFamily, token.style.bold, token.style.italic);
        if (token.type === 'space') {
            if (current.width + tokenWidth <= maxWidth || current.segments.length === 0) {
                appendSegment(current, token.text, token.style);
                return;
            }
            flush();
            return;
        }

        if (current.width + tokenWidth <= maxWidth) {
            appendSegment(current, token.text, token.style);
            return;
        }

        if (current.segments.length > 0) {
            flush();
        }

        let remaining = token.text;
        while (remaining !== '') {
            const available = maxWidth - current.width;
            let cut = 0;
            let measured = 0;
            for (let index = 0; index < remaining.length; index += 1) {
                const nextWidth = textWidth(remaining[index], token.style.fontSize, token.style.fontFamily, token.style.bold, token.style.italic);
                if (cut > 0 && measured + nextWidth > available) {
                    break;
                }
                measured += nextWidth;
                cut = index + 1;
            }
            cut = Math.max(1, cut);
            appendSegment(current, remaining.slice(0, cut), token.style);
            remaining = remaining.slice(cut);
            if (remaining !== '') {
                flush();
            }
        }
    };

    if (tokens.length === 0) {
        return [{segments: [], width: 0, fontSize: paragraph.fontSize}];
    }

    for (const token of tokens) {
        if (token.type === 'newline') {
            flush();
            continue;
        }
        appendToken(token);
    }

    if (current.segments.length > 0 || lines.length === 0) {
        lines.push(current);
    }

    return lines;
}

function createFlowElementId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return crypto.randomUUID();
    }

    return `flow-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export type FlowCompileResult = {elements: PdfElement[]; overflow: boolean};

export function compileFlowPage(html: string | undefined | null, pageWidth: number, pageHeight: number): FlowCompileResult {
    const paragraphs = parseFlowParagraphs(html ?? '');
    const contentWidth = Math.max(40, pageWidth - FLOW_MARGIN_X * 2);
    const elements: PdfElement[] = [];
    let cursorY = FLOW_MARGIN_TOP;
    let maxBottom = FLOW_MARGIN_TOP;

    for (const paragraph of paragraphs) {
        cursorY += paragraph.style.marginTop;
        const lines = buildParagraphLines(paragraph.runs, paragraph.style, contentWidth);

        for (const line of lines) {
            const lineStep = Math.max(1, line.fontSize * paragraph.style.lineHeight);
            const offset = paragraph.style.align === 'center'
                ? Math.max(0, (contentWidth - line.width) / 2)
                : paragraph.style.align === 'right'
                    ? Math.max(0, contentWidth - line.width)
                    : 0;
            let cursorX = FLOW_MARGIN_X + offset;
            const verticalShift = Math.max(0, (lineStep - line.fontSize * 1.15) / 2);

            for (const segment of line.segments) {
                if (segment.text.trim() !== '') {
                    const fontSize = Math.max(6, Math.min(96, Math.round(segment.style.fontSize)));
                    elements.push({
                        id: createFlowElementId(),
                        type: 'text',
                        x: cursorX,
                        y: Math.min(cursorY + verticalShift, pageHeight - fontSize * 1.1),
                        width: segment.width + 1.5,
                        height: Math.max(fontSize * 1.2, lineStep - verticalShift),
                        opacity: 1,
                        text: segment.text,
                        fontFamily: segment.style.fontFamily,
                        fontSize,
                        bold: segment.style.bold,
                        italic: segment.style.italic,
                        color: normalizeHexColor(segment.style.color),
                        align: 'left',
                        lineHeight: 1.3,
                    });
                }
                cursorX += segment.width;
            }

            cursorY += lineStep;
            maxBottom = Math.max(maxBottom, cursorY);
        }

        cursorY += paragraph.style.marginBottom;
    }

    return {
        elements,
        overflow: maxBottom > pageHeight - FLOW_MARGIN_BOTTOM + 3,
    };
}

export function legacyTextElementsToFlowHtml(elements: Array<{type: string; text?: string; fontSize?: number; bold?: boolean; italic?: boolean; color?: string; align?: string; y?: number; x?: number}>): string {
    const textElements = elements
        .filter(element => ['text', 'date', 'time'].includes(element.type) && (element.text ?? '').trim() !== '')
        .sort((first, second) => (first.y ?? 0) - (second.y ?? 0) || (first.x ?? 0) - (second.x ?? 0));

    if (textElements.length === 0) {
        return '';
    }

    return textElements.map(element => {
        const size = element.fontSize ?? 12;
        const style: FlowBlockStyle = size >= 24 ? 'title' : size >= 16 ? (element.bold ? 'heading' : 'subtitle') : size <= 10 ? 'small' : 'body';
        const inlineStyles: string[] = [];
        if (element.color && normalizeHexColor(element.color, '') !== '') {
            inlineStyles.push(`color:${normalizeHexColor(element.color)}`);
        }
        if (size !== FLOW_BLOCK_STYLES[style].fontSize) {
            inlineStyles.push(`font-size:${size}px`);
        }
        if (element.bold && style !== 'title' && style !== 'heading') {
            inlineStyles.push('font-weight:700');
        }
        if (element.italic) {
            inlineStyles.push('font-style:italic');
        }
        const content = inlineStyles.length > 0 ? `<span style="${inlineStyles.join(';')}">${escapeHtml(element.text ?? '')}</span>` : escapeHtml(element.text ?? '');
        const align = element.align === 'center' || element.align === 'right' ? ` data-align="${element.align}"` : '';

        return `<p data-block="${style}"${align}>${content}</p>`;
    }).join('');
}

export function extractFlowTextForValidation(html: string | undefined | null): string {
    const text = flowPlainText(html).replace(/\u00a0/g, ' ').trim();

    return text;
}

export function flowTextIsValid(html: string | undefined | null): boolean {
    const text = extractFlowTextForValidation(html);
    if (text === '') {
        return true;
    }

    return EXTENDED_LATIN_PATTERN.test(text);
}
