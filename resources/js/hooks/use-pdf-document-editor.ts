import {useCallback, useEffect, useRef, useState} from 'react';
import type {CreatePdfLimits} from '@/types';
import {clampElement, createElement, createPdfDocument, DEFAULT_PDF_LAYOUT, newId, pageDimensions, PDF_LAYOUTS, type PdfDocument, type PdfElement, type PdfElementType, type PdfImageAsset, type PdfLayoutId, type PdfOrientation, type PdfPageSize} from '@/lib/pdf-editor-model';
import {FLOW_MARGIN_BOTTOM, FLOW_MARGIN_TOP, flowPlainText, flowTemplate, legacyTextElementsToFlowHtml} from '@/lib/pdf-flow';
import {createHeaderFooter, headerFooterHasContent, sanitizeHeaderFooter, type PdfHeaderFooter} from '@/lib/pdf-header-footer';

const DRAFT_KEY = 'benchly:create-pdf-draft';
const MAX_HISTORY = 50;

export type PdfSelection = {pageIndex: number; elementId: string} | null;

type StoredDraft = {document?: PdfDocument};

function loadDraft(limits: CreatePdfLimits): PdfDocument | null {
    if (typeof window === 'undefined') {
        return null;
    }

    try {
        const raw = window.localStorage.getItem(DRAFT_KEY);
        if (!raw) {
            return null;
        }

        const parsed = JSON.parse(raw) as StoredDraft;
        const candidate = parsed.document;
        if (!candidate || !Array.isArray(candidate.pages) || candidate.pages.length === 0) {
            return null;
        }

        const pageSize = limits.pageSizes.some(size => size.id === candidate.pageSize) ? candidate.pageSize : limits.pageSizes[0]?.id ?? 'a4';
        const orientation: PdfOrientation = candidate.orientation === 'landscape' ? 'landscape' : 'portrait';
        const pages = candidate.pages.slice(0, limits.maxPages).map(page => {
            const rawElements = Array.isArray(page.elements) ? page.elements : [];
            const hasStoredBody = typeof (page as {body?: unknown}).body === 'string';
            const legacyText = rawElements.filter(element => element && ['text', 'date', 'time'].includes(element.type));
            const elements = rawElements
                .filter(element => element && element.type !== 'image' && !['text', 'date', 'time'].includes(element.type))
                .slice(0, limits.maxElementsPerPage)
                .map(element => ({...element, id: newId()}));
            const body = hasStoredBody
                ? String((page as {body?: string}).body ?? '')
                : legacyTextElementsToFlowHtml(legacyText as Array<{type: string; text?: string; fontSize?: number; bold?: boolean; italic?: boolean; color?: string; align?: string; x?: number; y?: number}>);
            const storedLayout = (page as {layout?: string}).layout;
            const layout = PDF_LAYOUTS.some(candidateLayout => candidateLayout.id === storedLayout) ? storedLayout as PdfLayoutId : DEFAULT_PDF_LAYOUT;

            return {id: newId(), elements, body, layout};
        });

        const documentName = String(candidate.name ?? 'Untitled document').slice(0, limits.maxNameLength);
        const headerFooter = sanitizeHeaderFooter((candidate as {headerFooter?: PdfHeaderFooter}).headerFooter);
        const hasContent = pages.some(page => page.elements.length > 0 || flowPlainText(page.body).trim() !== '') || headerFooterHasContent(headerFooter.header) || headerFooterHasContent(headerFooter.footer) || headerFooterHasContent(headerFooter.firstHeader) || headerFooterHasContent(headerFooter.firstFooter) || documentName !== 'Untitled document';

        return hasContent ? {
            name: documentName,
            pageSize,
            orientation,
            pages: pages.length > 0 ? pages : [{id: newId(), elements: [], body: flowTemplate(DEFAULT_PDF_LAYOUT, 595.276, 841.89), layout: DEFAULT_PDF_LAYOUT}],
            headerFooter,
        } : null;
    } catch {
        return null;
    }
}
export function usePdfDocumentEditor(limits: CreatePdfLimits) {
    const [restoredDraft] = useState(() => loadDraft(limits));
    const [document, setDocument] = useState<PdfDocument>(() => restoredDraft ?? createPdfDocument(limits));
    const [images, setImages] = useState<PdfImageAsset[]>([]);
    const [selection, setSelection] = useState<PdfSelection>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [zoom, setZoom] = useState(1);
    const [draftRestored, setDraftRestored] = useState(Boolean(restoredDraft));
    const [dirty, setDirty] = useState(false);
    const [historyVersion, setHistoryVersion] = useState(0);

    const documentRef = useRef(document);
    const imagesRef = useRef<PdfImageAsset[]>(images);
    const past = useRef<PdfDocument[]>([]);
    const future = useRef<PdfDocument[]>([]);
    const transaction = useRef<PdfDocument | null>(null);

    useEffect(() => {
        documentRef.current = document;
    }, [document]);

    useEffect(() => {
        imagesRef.current = images;
    }, [images]);

    useEffect(() => {
        if (!dirty) {
            return;
        }

        const timer = window.setTimeout(() => {
            try {
                window.localStorage.setItem(DRAFT_KEY, JSON.stringify({document}));
            } catch {
                // Draft persistence is best effort.
            }
        }, 600);

        return () => window.clearTimeout(timer);
    }, [dirty, document]);

    const apply = useCallback((next: PdfDocument, record = true) => {
        if (record) {
            past.current = [...past.current.slice(-(MAX_HISTORY - 1)), documentRef.current];
            future.current = [];
            setHistoryVersion(version => version + 1);
            setDirty(true);
        }
        documentRef.current = next;
        setDocument(next);
    }, []);

    const beginTransaction = useCallback(() => {
        if (transaction.current === null) {
            transaction.current = documentRef.current;
        }
    }, []);

    const endTransaction = useCallback(() => {
        const start = transaction.current;
        transaction.current = null;
        if (start === null || JSON.stringify(start) === JSON.stringify(documentRef.current)) {
            return;
        }

        past.current = [...past.current.slice(-(MAX_HISTORY - 1)), start];
        future.current = [];
        setHistoryVersion(version => version + 1);
    }, []);

    const updateTransient = useCallback((updater: (document: PdfDocument) => PdfDocument) => {
        const next = updater(documentRef.current);
        documentRef.current = next;
        setDocument(next);
        setDirty(true);
    }, []);

    const dimensions = pageDimensions(document, limits);
    const selectedElement = selection
        ? document.pages[selection.pageIndex]?.elements.find(element => element.id === selection.elementId) ?? null
        : null;

    const resize = useCallback((pageSize: PdfPageSize, orientation: PdfOrientation) => {
        const next = {...documentRef.current, pageSize, orientation};
        const nextDimensions = pageDimensions(next, limits);
        apply({
            ...next,
            pages: next.pages.map(page => ({...page, elements: page.elements.map(element => clampElement(element, nextDimensions.width, nextDimensions.height))})),
        });
    }, [apply, limits]);

    const setName = useCallback((name: string) => {
        apply({...documentRef.current, name: name.slice(0, limits.maxNameLength)});
    }, [apply, limits]);

    const addPage = useCallback((): number => {
        if (documentRef.current.pages.length >= limits.maxPages) {
            return -1;
        }

        const pages = [...documentRef.current.pages, {id: newId(), elements: [], body: '', layout: 'blank' as PdfLayoutId}];
        apply({...documentRef.current, pages});
        setSelection(null);

        return pages.length - 1;
    }, [apply, limits]);

    const duplicatePage = useCallback((index: number): number => {
        const current = documentRef.current;
        const page = current.pages[index];
        if (!page || current.pages.length >= limits.maxPages) {
            return -1;
        }

        const copy = {id: newId(), body: page.body ?? '', layout: page.layout ?? DEFAULT_PDF_LAYOUT, elements: page.elements.map(element => ({...element, id: newId()}))};
        const pages = [...current.pages];
        pages.splice(index + 1, 0, copy);
        apply({...current, pages});
        setSelection(null);

        return index + 1;
    }, [apply, limits]);

    const deletePage = useCallback((index: number) => {
        const current = documentRef.current;
        if (!current.pages[index]) {
            return;
        }

        const pages = current.pages.length === 1
            ? [{id: current.pages[0].id, elements: [], body: flowTemplate(DEFAULT_PDF_LAYOUT, dimensions.width, dimensions.height), layout: DEFAULT_PDF_LAYOUT}]
            : current.pages.filter((_, position) => position !== index);
        apply({...current, pages});
        setSelection(null);
        setEditingId(null);
    }, [apply, dimensions.height, dimensions.width, limits]);

    const movePage = useCallback((from: number, to: number) => {
        const current = documentRef.current;
        if (from === to || from < 0 || to < 0 || from >= current.pages.length || to >= current.pages.length) {
            return;
        }

        const pages = [...current.pages];
        const [page] = pages.splice(from, 1);
        pages.splice(to, 0, page);
        apply({...current, pages});
        setSelection(null);
    }, [apply]);

    const applyLayout = useCallback((layoutId: PdfLayoutId, pageIndex: number) => {
        const current = documentRef.current;
        if (!current.pages[pageIndex]) {
            return;
        }

        const nextDimensions = pageDimensions(current, limits);
        const pages = current.pages.map((page, index) => index === pageIndex
            ? {...page, elements: [], body: flowTemplate(layoutId, nextDimensions.width, nextDimensions.height), layout: layoutId}
            : page);
        apply({...current, pages});
        setSelection(null);
        setEditingId(null);
    }, [apply, limits]);

    const updatePageBody = useCallback((pageIndex: number, body: string, record = false) => {
        const current = documentRef.current;
        if (!current.pages[pageIndex]) {
            return;
        }

        const pages = current.pages.map((page, index) => index === pageIndex ? {...page, body} : page);
        if (record) {
            apply({...current, pages});
        } else {
            updateTransient(document => ({...document, pages}));
        }
    }, [apply, updateTransient]);

    const applyPageOverflow = useCallback((pageIndex: number, keepHtml: string, overflowHtml: string): {pageIndex: number; pageId: string} | null => {
        const current = documentRef.current;
        if (!current.pages[pageIndex]) {
            return null;
        }

        const pages = [...current.pages];
        const page = pages[pageIndex];
        const dimensions = pageDimensions(current, limits);
        const boundaryY = dimensions.height - FLOW_MARGIN_BOTTOM;
        const movingElements = page.elements.filter(element => element.y + element.height / 2 >= boundaryY - 12);
        const stayingElements = page.elements.filter(element => !movingElements.includes(element));
        const shiftedElements = movingElements.map(element => ({
            ...element,
            y: Math.max(FLOW_MARGIN_TOP, Math.min(dimensions.height - element.height, FLOW_MARGIN_TOP + Math.max(0, element.y - (boundaryY - 12)))),
        }));
        pages[pageIndex] = {...page, body: keepHtml, elements: stayingElements};
        const nextIndex = pageIndex + 1;

        if (pages[nextIndex]) {
            pages[nextIndex] = {
                ...pages[nextIndex],
                body: overflowHtml + (pages[nextIndex].body ?? ''),
                elements: [...shiftedElements, ...pages[nextIndex].elements],
            };
        } else if (pages.length < limits.maxPages) {
            const newPage = {id: newId(), elements: shiftedElements, body: overflowHtml, layout: 'document' as PdfLayoutId};
            pages.push(newPage);
            pages[nextIndex] = newPage;
        } else {
            pages[pageIndex] = page;
            return null;
        }

        updateTransient(document => ({...document, pages}));

        return {pageIndex: nextIndex, pageId: pages[nextIndex].id};
    }, [limits, updateTransient]);

    const updateHeaderFooter = useCallback((updater: (current: PdfHeaderFooter) => PdfHeaderFooter, record = false) => {
        const current = documentRef.current;
        const headerFooter = updater(current.headerFooter ?? createHeaderFooter());
        const next = {...current, headerFooter};
        if (record) {
            apply(next);
        } else {
            updateTransient(() => next);
        }
    }, [apply, updateTransient]);

    const updateNextPageAfterPull = useCallback((pageIndex: number, nextBody: string) => {
        const current = documentRef.current;
        const next = current.pages[pageIndex + 1];
        if (!next) {
            return;
        }

        const pages = [...current.pages];
        if (flowPlainText(nextBody).trim() === '' && next.elements.length === 0 && pages.length > 1) {
            pages.splice(pageIndex + 1, 1);
        } else {
            pages[pageIndex + 1] = {...next, body: nextBody};
        }

        updateTransient(document => ({...document, pages}));
    }, [updateTransient]);

    const addElement = useCallback((type: PdfElementType, pageIndex: number, asset?: PdfImageAsset, imageIndex?: number): PdfElement | null => {
        const current = documentRef.current;
        const page = current.pages[pageIndex] ?? current.pages[0];
        if (!page) {
            return null;
        }

        const resolvedIndex = current.pages.indexOf(page);
        const totalElements = current.pages.flatMap(candidate => candidate.elements).length;
        if (page.elements.length >= limits.maxElementsPerPage || totalElements >= limits.maxElements) {
            return null;
        }

        const element = createElement(type, dimensions.width, dimensions.height, limits, page.elements.length, asset, imageIndex);
        const pages = current.pages.map((candidate, index) => index === resolvedIndex ? {...candidate, elements: [...candidate.elements, element]} : candidate);
        apply({...current, pages});
        setSelection({pageIndex: resolvedIndex, elementId: element.id});
        setEditingId(type === 'text' ? element.id : null);

        return element;
    }, [apply, dimensions, limits]);

    const updateElement = useCallback((pageIndex: number, elementId: string, patch: Partial<PdfElement>, record = true) => {
        const current = documentRef.current;
        const nextDimensions = pageDimensions(current, limits);
        const pages = current.pages.map((page, index) => {
            if (index !== pageIndex) {
                return page;
            }

            return {...page, elements: page.elements.map(element => element.id === elementId ? clampElement({...element, ...patch}, nextDimensions.width, nextDimensions.height) : element)};
        });

        if (record) {
            apply({...current, pages});
        } else {
            updateTransient(document => ({...document, pages}));
        }
    }, [apply, limits, updateTransient]);

    const removeElement = useCallback((pageIndex: number, elementId: string) => {
        const current = documentRef.current;
        apply({...current, pages: current.pages.map((page, index) => index === pageIndex ? {...page, elements: page.elements.filter(element => element.id !== elementId)} : page)});
        setSelection(null);
        setEditingId(null);
    }, [apply]);

    const moveLayer = useCallback((direction: 'forward' | 'backward') => {
        if (!selection) {
            return;
        }

        const current = documentRef.current;
        const pages = current.pages.map((page, index) => {
            if (index !== selection.pageIndex) {
                return page;
            }

            const position = page.elements.findIndex(element => element.id === selection.elementId);
            const target = direction === 'forward' ? position + 1 : position - 1;
            if (position < 0 || target < 0 || target >= page.elements.length) {
                return page;
            }

            const elements = [...page.elements];
            [elements[position], elements[target]] = [elements[target], elements[position]];

            return {...page, elements};
        });
        apply({...current, pages});
    }, [apply, selection]);

    const undo = useCallback(() => {
        const previous = past.current.pop();
        if (!previous) {
            return;
        }

        future.current.push(documentRef.current);
        documentRef.current = previous;
        setDocument(previous);
        setSelection(null);
        setEditingId(null);
        setHistoryVersion(version => version + 1);
    }, []);

    const redo = useCallback(() => {
        const next = future.current.pop();
        if (!next) {
            return;
        }

        past.current.push(documentRef.current);
        documentRef.current = next;
        setDocument(next);
        setSelection(null);
        setEditingId(null);
        setHistoryVersion(version => version + 1);
    }, []);

    const addImage = useCallback(async (file: File): Promise<{asset: PdfImageAsset; index: number}> => {
        if (imagesRef.current.length >= limits.maxImages) {
            throw new Error(`You can add up to ${limits.maxImages} images.`);
        }
        if (file.size > limits.maxImageSizeBytes) {
            throw new Error(`Each image must be ${Math.round(limits.maxImageSizeBytes / (1024 * 1024))} MB or smaller.`);
        }
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            throw new Error('Use JPEG or PNG images only.');
        }

        const url = URL.createObjectURL(file);
        try {
            const source = await new Promise<HTMLImageElement>((resolve, reject) => {
                const image = new window.Image();
                image.onload = () => resolve(image);
                image.onerror = () => reject(new Error('That image could not be read.'));
                image.src = url;
            });

            if (source.naturalWidth * source.naturalHeight > limits.maxImagePixels) {
                throw new Error('That image is too large to process safely.');
            }

            const asset: PdfImageAsset = {file, url, width: source.naturalWidth, height: source.naturalHeight};
            const index = imagesRef.current.length;
            const next = [...imagesRef.current, asset];
            imagesRef.current = next;
            setImages(next);

            return {asset, index};
        } catch (error) {
            URL.revokeObjectURL(url);
            throw error instanceof Error ? error : new Error('That image could not be read.');
        }
    }, [limits]);

    const reset = useCallback(() => {
        images.forEach(image => URL.revokeObjectURL(image.url));
        imagesRef.current = [];
        past.current = [];
        future.current = [];
        transaction.current = null;
        setImages([]);
        setSelection(null);
        setEditingId(null);
        setZoom(1);
        setDraftRestored(false);
        setDirty(false);
        setHistoryVersion(version => version + 1);
        apply(createPdfDocument(limits), false);
        try {
            window.localStorage.removeItem(DRAFT_KEY);
        } catch {
            // Draft persistence is best effort.
        }
    }, [apply, images, limits]);

    const discardDraft = useCallback(() => {
        setDraftRestored(false);
        try {
            window.localStorage.removeItem(DRAFT_KEY);
        } catch {
            // Draft persistence is best effort.
        }
    }, []);

    const select = useCallback((next: PdfSelection) => {
        setSelection(next);
        if (!next || next.elementId !== editingId) {
            setEditingId(null);
        }
    }, [editingId]);

    const zoomIn = useCallback(() => setZoom(value => Math.min(2, Math.round((value + 0.1) * 10) / 10)), []);
    const zoomOut = useCallback(() => setZoom(value => Math.max(0.5, Math.round((value - 0.1) * 10) / 10)), []);
    const fitZoom = useCallback(() => setZoom(1), []);

    return {
        document,
        images,
        selection,
        selectedElement,
        editingId,
        zoom,
        dimensions,
        draftRestored,
        canUndo: past.current.length > 0,
        canRedo: future.current.length > 0,
        historyVersion,
        setName,
        setPageSize: (pageSize: PdfPageSize) => resize(pageSize, documentRef.current.orientation),
        setOrientation: (orientation: PdfOrientation) => resize(documentRef.current.pageSize, orientation),
        addPage,
        duplicatePage,
        deletePage,
        movePage,
        applyLayout,
        updatePageBody,
        applyPageOverflow,
        updateNextPageAfterPull,
        updateHeaderFooter,
        addElement,
        updateElement,
        updateTransient,
        removeElement,
        moveLayer,
        beginTransaction,
        endTransaction,
        addImage,
        undo,
        redo,
        reset,
        discardDraft,
        select,
        setEditingId,
        zoomIn,
        zoomOut,
        fitZoom,
    };
}
