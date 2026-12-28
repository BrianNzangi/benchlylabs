import type {CreatePdfLimits} from '@/types';
import {compileFlowPage, flowPlainText, flowTemplate, flowTextIsValid} from '@/lib/pdf-flow';
import {compileHeaderFooterPage, createHeaderFooter, sanitizeHeaderFooter, type PdfHeaderFooter} from '@/lib/pdf-header-footer';
import {EXTENDED_LATIN_PATTERN, WINANSI_PATTERN} from '@/lib/pdf-text-metrics';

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

export type PdfPage = {id: string; elements: PdfElement[]; body?: string; layout?: PdfLayoutId};
export type PdfDocument = {name: string; pageSize: PdfPageSize; orientation: PdfOrientation; pages: PdfPage[]; headerFooter?: PdfHeaderFooter};
export type PdfImageAsset = {file: File; url: string; width: number; height: number};

const MIN_SIZE = 8;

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

export function createPdfDocument(limits: CreatePdfLimits): PdfDocument {
    const pageSize = limits.pageSizes[0]?.id ?? 'a4';
    const size = limits.pageSizes[0];
    const width = Number(size?.width ?? 595.276);
    const height = Number(size?.height ?? 841.89);

    return {
        name: 'Untitled document',
        pageSize,
        orientation: 'portrait',
        pages: [{id: newId(), elements: [], body: flowTemplate(DEFAULT_PDF_LAYOUT, width, height), layout: DEFAULT_PDF_LAYOUT}],
        headerFooter: createHeaderFooter(),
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

export type PdfLayoutId = 'blank' | 'document' | 'title' | 'report' | 'two-column' | 'letter' | 'checklist' | 'invoice';

export const DEFAULT_PDF_LAYOUT: PdfLayoutId = 'document';

export type PdfLayoutDefinition = {
    id: PdfLayoutId;
    name: string;
    description: string;
};

export const PDF_LAYOUTS: PdfLayoutDefinition[] = [
    {id: 'blank', name: 'Blank page', description: 'Clear the current page.'},
    {id: 'document', name: 'Document', description: 'Title, date and editable body text.'},
    {id: 'title', name: 'Title page', description: 'Centered title, subtitle and date.'},
    {id: 'report', name: 'Report', description: 'Title, section headings and report body paragraphs.'},
    {id: 'two-column', name: 'Two columns', description: 'Title with two column sections.'},
    {id: 'letter', name: 'Letter', description: 'Sender, recipient, date, body and signature.'},
    {id: 'checklist', name: 'Checklist', description: 'A title and five checklist rows.'},
    {id: 'invoice', name: 'Invoice', description: 'Invoice header, bill-to block, line items and total.'},
];

export function layoutTemplate(layoutId: PdfLayoutId, pageWidth: number, pageHeight: number): string {
    return flowTemplate(layoutId, pageWidth, pageHeight);
}

export function clampElement(element: PdfElement, pageWidth: number, pageHeight: number): PdfElement {
    const isLine = element.type === 'line';
    const width = isLine ? Math.max(0, Math.min(element.width, pageWidth)) : Math.max(MIN_SIZE, Math.min(element.width, pageWidth));
    const height = isLine ? Math.max(0, Math.min(element.height, pageHeight)) : Math.max(MIN_SIZE, Math.min(element.height, pageHeight));
    const x = Math.max(0, Math.min(element.x, pageWidth - width));
    const y = Math.max(0, Math.min(element.y, pageHeight - height));

    return {...element, x, y, width, height};
}

/** Coordinates below this point are PDF points measured from the top-left of the page. */
export function toServerDocument(document: PdfDocument, limits: CreatePdfLimits): Record<string, unknown> {
    const dimensions = pageDimensions(document, limits);

    return {
        name: document.name,
        pageSize: document.pageSize,
        orientation: document.orientation,
        pages: document.pages.map((page, pageIndex) => {
            const flowElements = compileFlowPage(page.body ?? '', dimensions.width, dimensions.height).elements;
            const decorationElements = compileHeaderFooterPage(document, pageIndex, dimensions.width, dimensions.height);
            const elements = [...flowElements, ...decorationElements, ...page.elements].map(element => {
                const {id: _id, imageIndex, ...rest} = element;

                return element.type === 'image' ? {...rest, image: imageIndex ?? 0} : rest;
            });

            return {elements};
        }),
    };
}

export function validateDocument(document: PdfDocument, images: PdfImageAsset[], limits: CreatePdfLimits): string[] {
    const errors: string[] = [];
    const name = document.name.trim();
    const dimensions = pageDimensions(document, limits);

    if (name === '' || name.length > limits.maxNameLength) {
        errors.push(`Enter a document name of ${limits.maxNameLength} characters or fewer.`);
    }

    if (document.pages.length < 1 || document.pages.length > limits.maxPages) {
        errors.push(`The document must have between 1 and ${limits.maxPages} pages.`);
    }

    let totalElements = 0;
    document.pages.forEach((page, pageIndex) => {
        const flow = compileFlowPage(page.body ?? '', dimensions.width, dimensions.height);
        if (flow.overflow) {
            errors.push(`Page ${pageIndex + 1} has more text than fits. Add a page or shorten the text.`);
        }

        if (flowPlainText(page.body).trim() !== '' && !flowTextIsValid(page.body)) {
            errors.push('Use printable Latin-1 letters, numbers, spaces and punctuation only.');
        }

        const decorationElements = compileHeaderFooterPage(document, pageIndex, dimensions.width, dimensions.height);
        const pageElements = [...flow.elements, ...decorationElements, ...page.elements];
        if (pageElements.length > limits.maxElementsPerPage) {
            errors.push(`A page has too many elements (maximum ${limits.maxElementsPerPage}).`);
        }
        totalElements += pageElements.length;

        for (const element of pageElements) {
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
                const fontFamily = element.fontFamily ?? 'helvetica';
                if (!limits.fonts.includes(fontFamily)) {
                    errors.push('Choose a supported font.');
                    break;
                }
                if (fontFamily === 'helvetica' && !WINANSI_PATTERN.test(text)) {
                    errors.push('Use printable Latin-1 letters, numbers, spaces and punctuation only.');
                    break;
                }
                if (fontFamily !== 'helvetica' && !EXTENDED_LATIN_PATTERN.test(text)) {
                    errors.push('Use extended Latin letters, numbers, spaces and punctuation only.');
                    break;
                }
            }

            if (element.type === 'image' && !images[element.imageIndex ?? -1]) {
                errors.push('Re-add the image that could not be restored from your draft.');
                break;
            }
        }
    });

    if (totalElements > limits.maxElements) {
        errors.push(`The document has too many elements (maximum ${limits.maxElements}).`);
    }

    if (images.length > limits.maxImages) {
        errors.push(`You can add up to ${limits.maxImages} images.`);
    }

    const payloadSize = new Blob([JSON.stringify(toServerDocument(document, limits))]).size;
    if (payloadSize > limits.maxPayloadBytes) {
        errors.push('The document is too large. Reduce its content and try again.');
    }

    return Array.from(new Set(errors));
}
