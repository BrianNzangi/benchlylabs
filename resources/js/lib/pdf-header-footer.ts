import type {PdfDocument, PdfElement} from '@/lib/pdf-editor-model';
import {textWidth, WINANSI_PATTERN, wrapText} from '@/lib/pdf-text-metrics';

export type HeaderFooterZone = {
    left: string;
    center: string;
    right: string;
    leftImageIndex?: number | null;
    leftImageWidth?: number;
    leftImageHeight?: number;
};

export type PdfHeaderFooter = {
    header: HeaderFooterZone;
    footer: HeaderFooterZone;
    firstHeader: HeaderFooterZone;
    firstFooter: HeaderFooterZone;
    differentFirstPage: boolean;
};

export const HEADER_FOOTER_FONT_SIZE = 9;
export const HEADER_FOOTER_COLOR = '#6b7280';
export const HEADER_FOOTER_TOP = 18;
export const HEADER_FOOTER_BOTTOM_OFFSET = 42;

export function emptyHeaderFooterZone(): HeaderFooterZone {
    return {left: '', center: '', right: '', leftImageIndex: null};
}

export function createHeaderFooter(): PdfHeaderFooter {
    return {
        header: emptyHeaderFooterZone(),
        footer: emptyHeaderFooterZone(),
        firstHeader: emptyHeaderFooterZone(),
        firstFooter: emptyHeaderFooterZone(),
        differentFirstPage: false,
    };
}

export function sanitizeHeaderFooter(value: Partial<PdfHeaderFooter> | undefined | null): PdfHeaderFooter {
    const base = createHeaderFooter();
    if (!value || typeof value !== 'object') {
        return base;
    }

    const cleanZone = (zone: Partial<HeaderFooterZone> | undefined): HeaderFooterZone => ({
        left: typeof zone?.left === 'string' ? zone.left.slice(0, 200) : '',
        center: typeof zone?.center === 'string' ? zone.center.slice(0, 200) : '',
        right: typeof zone?.right === 'string' ? zone.right.slice(0, 200) : '',
        leftImageIndex: null,
    });

    return {
        header: cleanZone(value.header),
        footer: cleanZone(value.footer),
        firstHeader: cleanZone(value.firstHeader),
        firstFooter: cleanZone(value.firstFooter),
        differentFirstPage: Boolean(value.differentFirstPage),
    };
}

export function headerFooterHasContent(zone: HeaderFooterZone | undefined | null): boolean {
    return Boolean(zone && (zone.left.trim() !== '' || zone.center.trim() !== '' || zone.right.trim() !== '' || zone.leftImageIndex != null));
}

export function headerFooterContentForPage(document: PdfDocument, pageIndex: number): {header: HeaderFooterZone; footer: HeaderFooterZone} {
    const config = document.headerFooter ?? createHeaderFooter();
    if (config.differentFirstPage && pageIndex === 0) {
        return {header: config.firstHeader, footer: config.firstFooter};
    }

    return {header: config.header, footer: config.footer};
}

export function resolveHeaderFooterTokens(text: string, document: PdfDocument, pageIndex: number, pageCount: number, dateText: string): string {
    return text.replace(/\{(page|pages|title|date)\}/g, (_match, token: string) => {
        if (token === 'page') {
            return String(pageIndex + 1);
        }
        if (token === 'pages') {
            return String(pageCount);
        }
        if (token === 'title') {
            return document.name;
        }

        return dateText;
    });
}

export function headerFooterDateText(): string {
    return new Date().toLocaleDateString(undefined, {year: 'numeric', month: 'short', day: 'numeric'});
}

export function compileHeaderFooterPage(document: PdfDocument, pageIndex: number, pageWidth: number, pageHeight: number): PdfElement[] {
    const config = document.headerFooter;
    if (!config) {
        return [];
    }

    const zones = headerFooterContentForPage(document, pageIndex);
    const pageCount = document.pages.length;
    const dateText = headerFooterDateText();
    const elements: PdfElement[] = [];
    const contentWidth = Math.max(120, pageWidth - 112);
    const gap = 12;
    const columnWidth = (contentWidth - gap * 2) / 3;
    const positions = [56, 56 + columnWidth + gap, 56 + (columnWidth + gap) * 2];
    const columns: Array<{key: 'left' | 'center' | 'right'; align: 'left' | 'center' | 'right'}> = [
        {key: 'left', align: 'left'},
        {key: 'center', align: 'center'},
        {key: 'right', align: 'right'},
    ];
    let idCounter = 0;

    const addBand = (zone: HeaderFooterZone, isFooter: boolean) => {
        const bandY = isFooter ? pageHeight - HEADER_FOOTER_BOTTOM_OFFSET : HEADER_FOOTER_TOP;
        columns.forEach((column, columnIndex) => {
            if (column.key === 'left' && zone.leftImageIndex != null) {
                const imageWidth = Math.max(24, Math.min(columnWidth, zone.leftImageWidth ?? 64));
                const imageHeight = Math.max(12, Math.min(28, zone.leftImageHeight ?? 24));
                elements.push({
                    id: `hf-${pageIndex}-${isFooter ? 'f' : 'h'}-img-${idCounter++}`,
                    type: 'image',
                    x: positions[columnIndex],
                    y: isFooter ? pageHeight - 16 - imageHeight : 16,
                    width: imageWidth,
                    height: imageHeight,
                    opacity: 1,
                    imageIndex: zone.leftImageIndex,
                });

                return;
            }

            const raw = zone[column.key]?.trim() ?? '';
            if (raw === '') {
                return;
            }

            const resolved = resolveHeaderFooterTokens(raw, document, pageIndex, pageCount, dateText).trim();
            if (resolved === '') {
                return;
            }

            const lines = wrapText(resolved, HEADER_FOOTER_FONT_SIZE, columnWidth).slice(0, 2);
            lines.forEach((line, lineIndex) => {
                if (line === '') {
                    return;
                }
                const lineHeight = HEADER_FOOTER_FONT_SIZE * 1.25;
                elements.push({
                    id: `hf-${pageIndex}-${isFooter ? 'f' : 'h'}-${column.key}-${lineIndex}-${idCounter++}`,
                    type: 'text',
                    x: positions[columnIndex],
                    y: bandY + lineIndex * lineHeight,
                    width: columnWidth,
                    height: lineHeight,
                    opacity: 1,
                    text: line,
                    fontFamily: WINANSI_PATTERN.test(line) ? 'helvetica' : 'inter',
                    fontSize: HEADER_FOOTER_FONT_SIZE,
                    bold: false,
                    italic: false,
                    color: HEADER_FOOTER_COLOR,
                    align: column.align,
                    lineHeight: 1.25,
                });
            });
        });
    };

    addBand(zones.header, false);
    addBand(zones.footer, true);

    return elements;
}
