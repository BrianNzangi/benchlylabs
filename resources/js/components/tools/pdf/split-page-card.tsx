import {Check, FileText, LoaderCircleIcon, Trash2, ZoomIn} from '@/components/icons';
import {PdfDocumentPreview} from '@/components/tools/pdf/pdf-document-preview';
import {usePdfPreview} from '@/components/tools/pdf/pdf-preview-provider';
import {renderPdfPage} from '@/lib/pdf-preview';
import {cn} from '@/lib/utils';
import {useEffect, useRef, useState} from 'react';

type Props = {
    file: File | null;
    pageNumber: number;
    position: number;
    partNumber: number;
    selected: boolean;
    disabled: boolean;
    canDelete: boolean;
    cardWidth: number;
    onSelect: () => void;
    onRemove: () => void;
};

export function SplitPageCard({file, pageNumber, position, partNumber, selected, disabled, canDelete, cardWidth, onSelect, onRemove}: Props) {
    const {getDocument} = usePdfPreview();
    const frame = useRef<HTMLLIElement>(null);
    const [visible, setVisible] = useState(false);
    const [source, setSource] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);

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
        if (!visible || !file) {
            return;
        }

        let cancelled = false;
        setFailed(false);
        getDocument(file)
            .then(document => renderPdfPage(document.pdf, pageNumber, Math.max(240, Math.round(cardWidth * 1.9))))
            .then(thumbnail => {
                if (!cancelled) {
                    setSource(thumbnail);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setFailed(true);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [visible, file, pageNumber, cardWidth, getDocument]);

    return <li ref={frame} style={{width: cardWidth}} className="relative flex shrink-0 flex-col pt-3">
        <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-secondary px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            Part {partNumber}
        </span>
        <div className={cn(
            'relative overflow-hidden rounded-xl border bg-white p-1.5 shadow-sm transition',
            selected ? 'border-brand-secondary ring-2 ring-brand-secondary/60 ring-offset-2' : 'border-slate-200',
        )}>
            <button
                type="button"
                onClick={onSelect}
                aria-pressed={selected}
                aria-label={`${selected ? 'Deselect' : 'Select'} page ${pageNumber}`}
                className="block w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
            >
                <span className="paper-surface relative grid aspect-[3/4] place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                    {source
                        ? <img src={source} alt={file ? `Page ${pageNumber} of ${file.name}` : `Page ${pageNumber}`} className="h-full w-full object-contain"/>
                        : failed
                            ? <span className="inline-flex flex-col items-center gap-1 px-2 text-center text-[11px] text-slate-400"><FileText aria-hidden="true" size={20}/>Preview unavailable</span>
                            : <LoaderCircleIcon aria-hidden="true" size={20} className="animate-spin text-brand-secondary"/>}
                    <span aria-hidden="true" className={cn(
                        'absolute left-2 top-2 grid size-5 place-items-center rounded-md border-2 transition-colors',
                        selected ? 'border-brand-secondary bg-brand-secondary text-white' : 'border-slate-300 bg-(--surface)/95 text-transparent',
                    )}>
                        <Check size={13} strokeWidth={3}/>
                    </span>
                </span>
            </button>
            <button
                type="button"
                disabled={disabled || !canDelete}
                onClick={onRemove}
                aria-label={`Delete page ${pageNumber}`}
                title={canDelete ? `Delete page ${pageNumber}` : 'Keep at least one page'}
                className="absolute right-2 top-2 grid size-7 place-items-center rounded-full border bg-(--surface)/95 text-slate-500 shadow-sm transition-colors hover:border-red-200 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40"
            >
                <Trash2 aria-hidden="true" size={14} strokeWidth={2}/>
            </button>
            {file && <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                aria-label={`Preview page ${pageNumber}`}
                title={`Preview page ${pageNumber}`}
                className="absolute bottom-2 right-2 grid size-8 place-items-center rounded-full border bg-(--surface)/95 text-slate-600 shadow-sm transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
            >
                <ZoomIn aria-hidden="true" size={15} strokeWidth={2}/>
            </button>}
        </div>
        <div className="mt-2 flex items-center justify-center gap-1.5">
            <span className="grid size-5 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white">{position}</span>
            <span className="text-[11px] font-medium text-slate-600">Page {pageNumber}</span>
        </div>
        {previewOpen && file && <PdfDocumentPreview file={file} initialPage={pageNumber} onClose={() => setPreviewOpen(false)}/>}
    </li>;
}
