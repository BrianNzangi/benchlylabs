import {FileText} from '@/components/icons';
import {useCallback, useEffect, useRef, useState, type CSSProperties} from 'react';
import {useOptionalPdfPreview} from '@/components/tools/pdf/pdf-preview-provider';
import {cn} from '@/lib/utils';
import {openPdfDocument, renderPdfPage, type OpenPdfDocument} from '@/lib/pdf-preview';

type Props = {
    file: File | null;
    format?: string | null;
    rotation?: number;
    className?: string;
    alt?: string;
    /** Page number to render. Defaults to the first page. */
    page?: number;
};

/**
 * Lazy first-page preview shared by the single-file workbench tools. DOCX and
 * other non-PDF inputs fall back to a document icon instead of attempting a
 * PDF.js render.
 */
export function ToolFilePreview({file, format, rotation = 0, className, alt, page = 1}: Props) {
    const preview = useOptionalPdfPreview();
    const frame = useRef<HTMLDivElement>(null);
    const localDocument = useRef<{file: File; promise: Promise<OpenPdfDocument>} | null>(null);
    const [visible, setVisible] = useState(false);
    const [source, setSource] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);
    const isPdf = Boolean(file && (format === 'pdf' || file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')));

    const openLocally = useCallback((next: File) => {
        if (localDocument.current?.file === next) {
            return localDocument.current.promise;
        }

        if (localDocument.current) {
            const previous = localDocument.current.promise;
            localDocument.current = null;
            void previous.then(document => document.destroy()).catch(() => {});
        }

        const promise = openPdfDocument(next);
        localDocument.current = {file: next, promise};

        return promise;
    }, []);

    useEffect(() => () => {
        if (localDocument.current) {
            const {promise} = localDocument.current;
            localDocument.current = null;
            void promise.then(document => document.destroy()).catch(() => {});
        }
    }, []);

    useEffect(() => {
        setSource(null);
        setFailed(false);
        setVisible(false);
    }, [file, page]);

    useEffect(() => {
        const element = frame.current;

        if (!element || !isPdf) {
            return;
        }

        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                setVisible(true);
                observer.disconnect();
            }
        }, {rootMargin: '200px'});

        observer.observe(element);

        return () => observer.disconnect();
    }, [file, isPdf, page]);

    useEffect(() => {
        if (!visible || !file || !isPdf) {
            return;
        }

        let cancelled = false;
        const documentPromise = preview ? preview.getDocument(file) : openLocally(file);
        documentPromise
            .then(document => renderPdfPage(document.pdf, page, 320))
            .then(thumbnail => { if (!cancelled) setSource(thumbnail); })
            .catch(() => { if (!cancelled) setFailed(true); });

        return () => { cancelled = true; };
    }, [visible, file, preview, openLocally, isPdf, page]);

    const style: CSSProperties | undefined = rotation === 0 ? undefined : {transform: `rotate(${rotation}deg)`};

    return <div ref={frame} data-tool-file-preview className={cn('grid aspect-[3/4] place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white', className)}>
        {source
            ? <img src={source} alt={alt ?? `Page ${page} of ${file?.name ?? 'file'}`} loading="lazy" style={style} className="h-full w-full object-contain transition-transform"/>
            : failed || !isPdf
                ? <span className="grid place-items-center gap-1 px-2 text-center text-slate-400"><FileText aria-hidden="true" size={28}/><span className="text-[10px] font-semibold uppercase tracking-wide">{file ? format?.toUpperCase() ?? 'File' : 'No file'}</span>{!isPdf && file && <span className="text-[10px]">No preview</span>}</span>
                : <span className="size-6 animate-pulse rounded bg-slate-200"/>}
    </div>;
}
