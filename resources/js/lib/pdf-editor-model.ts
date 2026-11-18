import type {CreatePdfLimits} from '@/types';

export type PdfElementType = 'text' | 'date' | 'time' | 'highlight' | 'blackout' | 'rectangle' | 'ellipse' | 'line' | 'check' | 'image';
export type PdfAlign = 'left' | 'center' | 'right';
export type PdfPageSize = 'a4' | 'letter';
export type PdfOrientation = 'portrait' | 'landscape';

export type PdfElement = {
    id: string;
    type: PdfElementType;
    x: number;
    y: number;
    width: number;
    height: number;
    opacity: number;
    text?: string;
    fontFamily?: string;
    fontSize?: number;
    bold?: boolean;
    italic?: boolean;
    color?: string;
    align?: PdfAlign;
    lineHeight?: number;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    imageIndex?: number;
};

export type PdfPage = {id: string; elements: PdfElement[]};
export type PdfDocument = {name: string; pageSize: PdfPageSize; orientation: PdfOrientation; pages: PdfPage[]};
export type PdfImageAsset = {file: File; url: string; width: number; height: number};

export const HELVETICA_WIDTHS: Record<string, number> = {
    ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
    '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
    ...Object.fromEntries(Array.from({length: 10}, (_, index) => [String(index), 556])),
    ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556, '@': 1015,
    A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722,
    I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667,
    Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667,
    Y: 667, Z: 611, '[': 278, '\\': 278, ']': 278, '^': 469, _: 556, '`': 333,
    a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556,
    i: 222, j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556,
    q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500,
    y: 500, z: 500, '{': 334, '|': 260, '}': 334, '~': 584,
};

const FALLBACK_WIDTH = 556;
const MIN_SIZE = 8;

const WINANSI_PATTERN = /^[\u0020-\u007E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201A\u201C\u201D\u201E\u2020\u2021\u2022\u2026\u2030\u2039\u203A\u20AC\u2122\n\t]+$/u;

export function newId(): string {
    return typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function pageDimensions(document: PdfDocument, limits: CreatePdfLimits): {width: number; height: number} {
    const size = limits.pageSizes.find(candidate => candidate.id === document.pageSize) ?? limits.pageSizes[0];
    const width = Number(size?.width ?? 595.276);
    const height = Number(size?.height ?? 841.89);

    return document.orientation === 'landscape' ? {width: height, height: width} : {width, height};
}

export function textWidth(text: string, fontSize: number): number {
    let total = 0;
    for (const character of text) {
        if (character === '\t') {
            total += (HELVETICA_WIDTHS[' '] ?? FALLBACK_WIDTH) * 4;
            continue;
        }

        let width = HELVETICA_WIDTHS[character];
        if (width == null) {
            const base = character.normalize('NFKD')[0] ?? '';
            width = HELVETICA_WIDTHS[base] ?? FALLBACK_WIDTH;
        }
        total += width;
    }

    return (total * fontSize) / 1000;
}

export function wrapText(text: string, fontSize: number, maxWidth: number): string[] {
    const lines: string[] = [];
    const safeWidth = Math.max(1, maxWidth);

    for (const paragraph of text.split('\n')) {
        if (paragraph === '') {
            lines.push('');
            continue;
        }

        let current = '';
        for (const originalWord of paragraph.split(' ')) {
            let word = originalWord;
            const candidate = current === '' ? word : `${current} ${word}`;
            if (textWidth(candidate, fontSize) <= safeWidth) {
                current = candidate;
                continue;
            }

            if (current !== '') {
                lines.push(current);
            }

            while (textWidth(word, fontSize) > safeWidth && word.length > 1) {
                let cut = Math.max(1, Math.floor((word.length * safeWidth) / Math.max(textWidth(word, fontSize), 1)));
                while (cut > 1 && textWidth(word.slice(0, cut), fontSize) > safeWidth) {
                    cut--;
                }
                lines.push(word.slice(0, cut));
                word = word.slice(cut);
            }

            current = word;
        }

        if (current !== '' || lines.length === 0 || lines[lines.length - 1] !== '') {
            lines.push(current);
        }
    }

    return lines;
}

export function createPdfDocument(limits: CreatePdfLimits): PdfDocument {
    return {
        name: 'Untitled document',
        pageSize: limits.pageSizes[0]?.id ?? 'a4',
        orientation: 'portrait',
        pages: [{id: newId(), elements: []}],
    };
}

function dateText(): string {
    return new Date().toLocaleDateString(undefined, {year: 'numeric', month: 'short', day: 'numeric'});
}

function timeText(): string {
    return new Date().toLocaleTimeString(undefined, {hour: '2-digit', minute: '2-digit'});
}

export function createElement(type: PdfElementType, pageWidth: number, pageHeight: number, limits: CreatePdfLimits, offset = 0, asset?: PdfImageAsset, imageIndex?: number): PdfElement {
    const nudge = (offset % 6) * 10;
    const base = {id: newId(), type, opacity: 1, x: 72 + nudge, y: 72 + nudge, width: 200, height: 48};

    switch (type) {
        case 'text':
            return {...base, width: Math.min(320, pageWidth - 144), height: 48, text: 'Text', fontFamily: limits.fonts[0] ?? 'helvetica', fontSize: 18, bold: false, italic: false, color: '#111827', align: 'left', lineHeight: 1.3};
        case 'date':
            return {...base, x: 72 + nudge, y: pageHeight - 120, width: 180, height: 28, text: dateText(), fontFamily: limits.fonts[0] ?? 'helvetica', fontSize: 14, bold: false, italic: false, color: '#374151', align: 'left', lineHeight: 1.3};
        case 'time':
            return {...base, x: 300 + nudge, y: pageHeight - 120, width: 140, height: 28, text: timeText(), fontFamily: limits.fonts[0] ?? 'helvetica', fontSize: 14, bold: false, italic: false, color: '#374151', align: 'left', lineHeight: 1.3};
        case 'highlight':
            return {...base, y: 400 + nudge, width: Math.min(260, pageWidth - 144), height: 24, opacity: 0.35, fill: limits.highlightColor};
        case 'blackout':
            return {...base, y: 440 + nudge, width: Math.min(200, pageWidth - 144), height: 24, fill: limits.blackoutColor};
        case 'rectangle':
            return {...base, y: 200 + nudge, width: Math.min(160, pageWidth - 144), height: 100, fill: 'none', stroke: '#111827', strokeWidth: 2};
        case 'ellipse':
            return {...base, x: 260 + nudge, y: 200 + nudge, width: Math.min(150, pageWidth - 332), height: 100, fill: 'none', stroke: '#111827', strokeWidth: 2};
        case 'line':
            return {...base, y: 340 + nudge, width: Math.min(260, pageWidth - 144), height: 60, stroke: '#111827', strokeWidth: 2};
        case 'check':
            return {...base, x: pageWidth - 120 - nudge, y: 200 + nudge, width: 44, height: 44, stroke: '#16a34a', strokeWidth: 3};
        case 'image': {
            if (!asset || imageIndex == null) {
                return {...base, width: 120, height: 80};
            }

            const scale = Math.min(320 / asset.width, 320 / asset.height, 1);
            const width = Math.max(40, asset.width * scale);
            const height = Math.max(40, asset.height * scale);

            return {...base, x: 72 + nudge, y: forPage(500 + nudge, pageHeight, height), width, height, imageIndex};
        }
    }
}

function forPage(value: number, pageSize: number, elementSize: number): number {
    return Math.max(0, Math.min(value, pageSize - elementSize));
}

export type PdfLayoutId = 'blank' | 'title' | 'report' | 'two-column' | 'letter' | 'checklist' | 'invoice';

export type PdfLayoutDefinition = {
    id: PdfLayoutId;
    name: string;
    description: string;
    build: (pageWidth: number, pageHeight: number, limits: CreatePdfLimits) => PdfElement[];
};

type LayoutTextOptions = {
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
    fontSize?: number;
    bold?: boolean;
    italic?: boolean;
    color?: string;
    align?: PdfAlign;
    lineHeight?: number;
};

function layoutText(limits: CreatePdfLimits, options: LayoutTextOptions): PdfElement {
    return {
        id: newId(),
        type: 'text',
        opacity: 1,
        fontFamily: limits.fonts[0] ?? 'helvetica',
        fontSize: 14,
        bold: false,
        italic: false,
        color: '#111827',
        align: 'left',
        lineHeight: 1.35,
        ...options,
    };
}

function layoutLine(x: number, y: number, width: number, height = 1, stroke = '#9ca3af'): PdfElement {
    return {id: newId(), type: 'line', x, y, width, height, opacity: 1, stroke, strokeWidth: 1};
}

function layoutCheck(x: number, y: number, size = 20): PdfElement {
    return {id: newId(), type: 'check', x, y, width: size, height: size, opacity: 1, stroke: '#16a34a', strokeWidth: 2.5};
}

function layoutDateText(): string {
    return new Date().toLocaleDateString(undefined, {year: 'numeric', month: 'short', day: 'numeric'});
}

export const PDF_LAYOUTS: PdfLayoutDefinition[] = [
    {
        id: 'blank',
        name: 'Blank page',
        description: 'Clear the current page.',
        build: () => [],
    },
    {
        id: 'title',
        name: 'Title page',
        description: 'Centered title, subtitle and date.',
        build: (width, height, limits) => {
            const content = Math.max(160, width - 112);

            return [
                layoutText(limits, {text: 'Document title', x: 56, y: height * 0.3, width: content, height: 90, fontSize: 36, bold: true, align: 'center', lineHeight: 1.15}),
                layoutText(limits, {text: 'Subtitle or short description', x: 56, y: height * 0.3 + 100, width: content, height: 36, fontSize: 16, color: '#6b7280', align: 'center', lineHeight: 1.3}),
                layoutLine(width / 2 - 80, height * 0.3 + 150, 160, 1, '#2563eb'),
                layoutText(limits, {text: layoutDateText(), x: 56, y: height - 104, width: content, height: 28, fontSize: 11, color: '#6b7280', align: 'center', lineHeight: 1.3}),
            ];
        },
    },
    {
        id: 'report',
        name: 'Report',
        description: 'Title, headings and report body sections.',
        build: (width, height, limits) => {
            const content = Math.max(160, width - 112);
            const secondHeading = Math.min(Math.max(330, height * 0.55), height - 230);

            return [
                layoutText(limits, {text: 'Report title', x: 56, y: 52, width: content - 210, height: 40, fontSize: 24, bold: true, lineHeight: 1.2}),
                layoutText(limits, {text: layoutDateText(), x: width - 236, y: 58, width: 180, height: 24, fontSize: 11, color: '#6b7280', align: 'right', lineHeight: 1.3}),
                layoutLine(56, 106, content, 1),
                layoutText(limits, {text: 'Section heading', x: 56, y: 128, width: content, height: 28, fontSize: 16, bold: true, lineHeight: 1.25}),
                layoutText(limits, {text: 'Write your report content here. Double-click any text element to edit it, or use the toolbar to add images, shapes and highlights.', x: 56, y: 164, width: content, height: Math.max(90, secondHeading - 190), fontSize: 12, lineHeight: 1.55}),
                layoutText(limits, {text: 'Next section', x: 56, y: secondHeading, width: content, height: 28, fontSize: 16, bold: true, lineHeight: 1.25}),
                layoutText(limits, {text: 'Add the next part of your report here. Every layout can be edited freely after it is applied.', x: 56, y: secondHeading + 36, width: content, height: Math.max(80, height - secondHeading - 136), fontSize: 12, lineHeight: 1.55}),
                layoutLine(56, height - 74, content, 1),
                layoutText(limits, {text: 'Benchly Labs', x: 56, y: height - 62, width: content, height: 24, fontSize: 10, color: '#9ca3af', lineHeight: 1.2}),
            ];
        },
    },
    {
        id: 'two-column',
        name: 'Two columns',
        description: 'Title with two balanced text columns.',
        build: (width, height, limits) => {
            const content = Math.max(160, width - 112);
            const gap = 24;
            const columnWidth = (content - gap) / 2;
            const bodyHeight = Math.max(100, height - 218);

            return [
                layoutText(limits, {text: 'Two-column page', x: 56, y: 52, width: content, height: 40, fontSize: 24, bold: true, lineHeight: 1.2}),
                layoutLine(56, 106, content, 1),
                layoutText(limits, {text: 'Column one', x: 56, y: 128, width: columnWidth, height: 28, fontSize: 14, bold: true, lineHeight: 1.25}),
                layoutText(limits, {text: 'Add your first column content here. This column is ready for notes, comparisons or supporting details.', x: 56, y: 164, width: columnWidth, height: bodyHeight, fontSize: 12, lineHeight: 1.55}),
                layoutText(limits, {text: 'Column two', x: 56 + columnWidth + gap, y: 128, width: columnWidth, height: 28, fontSize: 14, bold: true, lineHeight: 1.25}),
                layoutText(limits, {text: 'Add your second column content here. Use the rulers and snap guides to keep both columns visually aligned.', x: 56 + columnWidth + gap, y: 164, width: columnWidth, height: bodyHeight, fontSize: 12, lineHeight: 1.55}),
            ];
        },
    },
    {
        id: 'letter',
        name: 'Letter',
        description: 'Sender, recipient, date, body and signature.',
        build: (width, height, limits) => {
            const content = Math.max(160, width - 112);
            const bodyHeight = Math.max(110, height - 440);

            return [
                layoutText(limits, {text: 'Your Name\nYour Address\nCity, Country', x: 56, y: 52, width: 240, height: 78, fontSize: 11, color: '#6b7280', lineHeight: 1.4}),
                layoutText(limits, {text: layoutDateText(), x: width - 236, y: 52, width: 180, height: 24, fontSize: 11, color: '#6b7280', align: 'right', lineHeight: 1.3}),
                layoutText(limits, {text: 'Recipient Name\nCompany\nAddress', x: 56, y: 158, width: 260, height: 78, fontSize: 11, lineHeight: 1.4}),
                layoutText(limits, {text: 'Dear Recipient,', x: 56, y: 268, width: content, height: 28, fontSize: 12, lineHeight: 1.3}),
                layoutText(limits, {text: 'Write your letter here. Double-click this text to replace it with your message, then adjust the spacing with the rulers and snap guides.', x: 56, y: 306, width: content, height: bodyHeight, fontSize: 12, lineHeight: 1.6}),
                layoutText(limits, {text: 'Sincerely,', x: 56, y: height - 122, width: content, height: 28, fontSize: 12, lineHeight: 1.3}),
                layoutLine(56, height - 78, 220, 1),
                layoutText(limits, {text: 'Your name', x: 56, y: height - 66, width: 220, height: 24, fontSize: 10, color: '#9ca3af', lineHeight: 1.2}),
            ];
        },
    },
    {
        id: 'checklist',
        name: 'Checklist',
        description: 'A title and five checkable rows.',
        build: (width, height, limits) => {
            const content = Math.max(160, width - 112);
            const start = 146;
            const rowHeight = Math.min(46, Math.max(34, (height - start - 100) / 5));
            const elements: PdfElement[] = [
                layoutText(limits, {text: 'Checklist', x: 56, y: 52, width: content, height: 40, fontSize: 24, bold: true, lineHeight: 1.2}),
                layoutLine(56, 106, content, 1),
                layoutText(limits, {text: layoutDateText(), x: width - 236, y: 58, width: 180, height: 24, fontSize: 11, color: '#6b7280', align: 'right', lineHeight: 1.3}),
            ];

            for (let index = 0; index < 5; index++) {
                const y = start + index * rowHeight;
                elements.push(layoutCheck(56, y));
                elements.push(layoutText(limits, {text: `Checklist item ${index + 1}`, x: 88, y: y - 2, width: content - 32, height: Math.min(32, rowHeight), fontSize: 12, lineHeight: 1.35}));
                if (index < 4) {
                    elements.push(layoutLine(56, y + rowHeight - 7, content, 1));
                }
            }

            return elements;
        },
    },
    {
        id: 'invoice',
        name: 'Invoice',
        description: 'Invoice header, bill-to block, line items and total.',
        build: (width, height, limits) => {
            const content = Math.max(160, width - 112);
            const rowStart = 286;
            const rowHeight = Math.min(42, Math.max(30, (height - rowStart - 170) / 3));
            const amountX = width - 196;
            const quantityX = width - 276;
            const totalY = Math.min(height - 116, rowStart + rowHeight * 3 + 40);
            const elements: PdfElement[] = [
                layoutText(limits, {text: 'INVOICE', x: 56, y: 52, width: 300, height: 46, fontSize: 30, bold: true, lineHeight: 1.1}),
                layoutText(limits, {text: `Invoice #: INV-001\nDate: ${layoutDateText()}\nDue: On receipt`, x: width - 256, y: 52, width: 200, height: 74, fontSize: 11, color: '#6b7280', align: 'right', lineHeight: 1.5}),
                layoutLine(56, 136, content, 1),
                layoutText(limits, {text: 'Bill to\nClient name\nClient address', x: 56, y: 156, width: 260, height: 78, fontSize: 11, lineHeight: 1.4}),
                layoutText(limits, {text: 'Description', x: 56, y: 246, width: quantityX - 72, height: 24, fontSize: 10, bold: true, color: '#6b7280', lineHeight: 1.2}),
                layoutText(limits, {text: 'Qty', x: quantityX, y: 246, width: 60, height: 24, fontSize: 10, bold: true, color: '#6b7280', align: 'right', lineHeight: 1.2}),
                layoutText(limits, {text: 'Amount', x: amountX, y: 246, width: 140, height: 24, fontSize: 10, bold: true, color: '#6b7280', align: 'right', lineHeight: 1.2}),
                layoutLine(56, 274, content, 1),
            ];

            for (let index = 0; index < 3; index++) {
                const y = rowStart + index * rowHeight;
                elements.push(layoutText(limits, {text: `Service or item ${index + 1}`, x: 56, y, width: quantityX - 72, height: Math.min(28, rowHeight), fontSize: 11, lineHeight: 1.3}));
                elements.push(layoutText(limits, {text: '1', x: quantityX, y, width: 60, height: 24, fontSize: 11, align: 'right', lineHeight: 1.3}));
                elements.push(layoutText(limits, {text: '0.00', x: amountX, y, width: 140, height: 24, fontSize: 11, align: 'right', lineHeight: 1.3}));
            }

            elements.push(layoutLine(56, totalY - 12, content, 1));
            elements.push(layoutText(limits, {text: 'Total: 0.00', x: width - 276, y: totalY, width: 220, height: 32, fontSize: 16, bold: true, align: 'right', lineHeight: 1.3}));
            elements.push(layoutText(limits, {text: 'Thank you for your business.', x: 56, y: height - 64, width: content, height: 24, fontSize: 10, color: '#9ca3af', lineHeight: 1.2}));

            return elements;
        },
    },
];

export function clampElement(element: PdfElement, pageWidth: number, pageHeight: number): PdfElement {
    const isLine = element.type === 'line';
    const width = isLine ? Math.max(0, Math.min(element.width, pageWidth)) : Math.max(MIN_SIZE, Math.min(element.width, pageWidth));
    const height = isLine ? Math.max(0, Math.min(element.height, pageHeight)) : Math.max(MIN_SIZE, Math.min(element.height, pageHeight));
    const x = Math.max(0, Math.min(element.x, pageWidth - width));
    const y = Math.max(0, Math.min(element.y, pageHeight - height));

    return {...element, x, y, width, height};
}

/** Coordinates below this point are PDF points measured from the top-left of the page. */
export function toServerDocument(document: PdfDocument): Record<string, unknown> {
    return {
        name: document.name,
        pageSize: document.pageSize,
        orientation: document.orientation,
        pages: document.pages.map(page => ({
            elements: page.elements.map(element => {
                const {id: _id, imageIndex, ...rest} = element;

                return element.type === 'image' ? {...rest, image: imageIndex ?? 0} : rest;
            }),
        })),
    };
}

export function validateDocument(document: PdfDocument, images: PdfImageAsset[], limits: CreatePdfLimits): string[] {
    const errors: string[] = [];
    const name = document.name.trim();

    if (name === '' || name.length > limits.maxNameLength) {
        errors.push(`Enter a document name of ${limits.maxNameLength} characters or fewer.`);
    }

    if (document.pages.length < 1 || document.pages.length > limits.maxPages) {
        errors.push(`The document must have between 1 and ${limits.maxPages} pages.`);
    }

    const elements = document.pages.flatMap(page => page.elements);
    if (elements.length > limits.maxElements) {
        errors.push(`The document has too many elements (maximum ${limits.maxElements}).`);
    }

    if (document.pages.some(page => page.elements.length > limits.maxElementsPerPage)) {
        errors.push(`A page has too many elements (maximum ${limits.maxElementsPerPage}).`);
    }

    for (const element of elements) {
        if (['text', 'date', 'time'].includes(element.type)) {
            const text = (element.text ?? '').trim();
            if (text === '') {
                errors.push('Remove or fill in every text element before downloading.');
                break;
            }
            if (text.length > limits.maxTextLength) {
                errors.push(`Text elements must be ${limits.maxTextLength} characters or fewer.`);
                break;
            }
            if (!WINANSI_PATTERN.test(text)) {
                errors.push('Use printable Latin-1 letters, numbers, spaces and punctuation only.');
                break;
            }
        }

        if (element.type === 'image' && !images[element.imageIndex ?? -1]) {
            errors.push('Re-add the image that could not be restored from your draft.');
            break;
        }
    }

    if (images.length > limits.maxImages) {
        errors.push(`You can add up to ${limits.maxImages} images.`);
    }

    const payloadSize = new Blob([JSON.stringify(toServerDocument(document))]).size;
    if (payloadSize > limits.maxPayloadBytes) {
        errors.push('The document is too large. Reduce its content and try again.');
    }

    return Array.from(new Set(errors));
}
