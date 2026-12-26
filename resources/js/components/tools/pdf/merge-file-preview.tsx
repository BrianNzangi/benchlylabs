import {FileText} from '@/components/icons';
import {useEffect, useRef, useState} from 'react';
import {usePdfPreview} from '@/components/tools/pdf/pdf-preview-provider';
import {renderPdfPage} from '@/lib/pdf-preview';

export function MergeFilePreview({file, width = 260}: {file: File; width?: number}) {
    const {getDocument} = usePdfPreview();
    const frame = useRef<HTMLDivElement>(null);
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
        }, {rootMargin: '200px'});

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!visible) {
            return;
        }

        let cancelled = false;
        getDocument(file)
            .then(document => renderPdfPage(document.pdf, 1, width))
            .then(thumbnail => { if (!cancelled) setSource(thumbnail); })
            .catch(() => { if (!cancelled) setFailed(true); });

        return () => { cancelled = true; };
    }, [visible, file, getDocument, width]);

    return <div ref={frame} className="grid aspect-[3/4] place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
        {source
            ? <img src={source} alt={`First page of ${file.name}`} loading="lazy" className="h-full w-full object-contain"/>
            : failed
                ? <span className="grid place-items-center gap-1 px-2 text-center text-slate-400"><FileText aria-hidden="true" size={22}/><span className="text-[10px] font-semibold uppercase tracking-wide">No preview</span></span>
                : <span className="size-6 animate-pulse rounded bg-slate-200"/>}
    </div>;
}
