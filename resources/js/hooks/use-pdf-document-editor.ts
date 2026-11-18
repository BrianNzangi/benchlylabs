import {useCallback, useEffect, useRef, useState} from 'react';
import type {CreatePdfLimits} from '@/types';
import {clampElement, createElement, createPdfDocument, newId, pageDimensions, PDF_LAYOUTS, type PdfDocument, type PdfElement, type PdfElementType, type PdfImageAsset, type PdfLayoutId, type PdfOrientation, type PdfPageSize} from '@/lib/pdf-editor-model';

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
        const pages = candidate.pages.slice(0, limits.maxPages).map(page => ({
            id: newId(),
            elements: (Array.isArray(page.elements) ? page.elements : [])
                .filter(element => element && element.type !== 'image')
                .slice(0, limits.maxElementsPerPage)
                .map(element => ({...element, id: newId()})),
        }));

        const documentName = String(candidate.name ?? 'Untitled document').slice(0, limits.maxNameLength);
        const hasContent = pages.some(page => page.elements.length > 0) || documentName !== 'Untitled document';

        return hasContent ? {
            name: documentName,
            pageSize,
            orientation,
            pages: pages.length > 0 ? pages : [{id: newId(), elements: []}],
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

        const pages = [...documentRef.current.pages, {id: newId(), elements: []}];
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

        const copy = {id: newId(), elements: page.elements.map(element => ({...element, id: newId()}))};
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
            ? [{id: current.pages[0].id, elements: []}]
            : current.pages.filter((_, position) => position !== index);
        apply({...current, pages});
        setSelection(null);
        setEditingId(null);
    }, [apply]);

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
        const layout = PDF_LAYOUTS.find(candidate => candidate.id === layoutId);
        const current = documentRef.current;
        if (!layout || !current.pages[pageIndex]) {
            return;
        }

        const nextDimensions = pageDimensions(current, limits);
        const elements = layout.build(nextDimensions.width, nextDimensions.height, limits)
            .slice(0, limits.maxElementsPerPage)
            .map(element => clampElement(element, nextDimensions.width, nextDimensions.height));
        const pages = current.pages.map((page, index) => index === pageIndex ? {...page, elements} : page);
        apply({...current, pages});
        setSelection(null);
        setEditingId(null);
    }, [apply, limits]);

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
