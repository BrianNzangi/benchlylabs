import {createContext, useCallback, useContext, useEffect, useMemo, useRef, type PropsWithChildren} from 'react';
import {openPdfDocument, type OpenPdfDocument} from '@/lib/pdf-preview';

type PdfPreviewContextValue = {
    getDocument: (file: File) => Promise<OpenPdfDocument>;
};

const PdfPreviewContext = createContext<PdfPreviewContextValue | null>(null);

export function PdfPreviewProvider({children}: PropsWithChildren) {
    const cache = useRef(new Map<File, Promise<OpenPdfDocument>>());

    useEffect(() => {
        const documents = cache.current;

        return () => {
            documents.forEach(promise => {
                void promise.then(document => document.destroy()).catch(() => {});
            });
            documents.clear();
        };
    }, []);

    const getDocument = useCallback((file: File) => {
        const cached = cache.current.get(file);

        if (cached) {
            return cached;
        }

        const promise = openPdfDocument(file).catch(error => {
            cache.current.delete(file);
            throw error;
        });
        cache.current.set(file, promise);

        return promise;
    }, []);

    const value = useMemo(() => ({getDocument}), [getDocument]);

    return <PdfPreviewContext.Provider value={value}>{children}</PdfPreviewContext.Provider>;
}

/** Optional access for components that can fall back to a local document. */
export function useOptionalPdfPreview(): PdfPreviewContextValue | null {
    return useContext(PdfPreviewContext);
}

export function usePdfPreview(): PdfPreviewContextValue {
    const context = useContext(PdfPreviewContext);

    if (!context) {
        throw new Error('usePdfPreview must be used within a PdfPreviewProvider');
    }

    return context;
}
