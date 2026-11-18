import type {PDFDocumentProxy} from 'pdfjs-dist';
import {useEffect, useRef, useState} from 'react';
import {renderPdfPage} from '@/lib/pdf-preview';

export function MergePageThumbnail({pdf, pageNumber, fileName}: {pdf: PDFDocumentProxy; pageNumber: number; fileName: string}) {
    const frame = useRef<HTMLLIElement>(null);
    const [visible, setVisible] = useState(false);
    const [source, setSource] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const element = frame.current;

        if (!element) {
            return;
        }

        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                setVisible(true);
                observer.disconnect();
            }
        }, {rootMargin: '300px'});

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!visible) {
            return;
        }

        let cancelled = false;
        renderPdfPage(pdf, pageNumber)
            .then(thumbnail => { if (!cancelled) setSource(thumbnail); })
            .catch(() => { if (!cancelled) setFailed(true); });

        return () => { cancelled = true; };
    }, [visible, pdf, pageNumber]);

    return <li ref={frame} className="min-w-0">
        <div className="grid aspect-[3/4] place-items-center overflow-hidden rounded-lg border bg-white">
            {source
                ? <img src={source} alt={`${fileName}, page ${pageNumber}`} loading="lazy" className="h-full w-full object-contain"/>
                : failed
                    ? <span className="px-2 text-center text-[11px] text-slate-400">Preview unavailable</span>
                    : <span className="size-6 animate-pulse rounded bg-slate-200"/>}
        </div>
        <p className="mt-1.5 text-center text-[11px] font-semibold text-slate-500">Page {pageNumber}</p>
    </li>;
}
