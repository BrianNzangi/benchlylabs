import type {PDFDocumentProxy} from 'pdfjs-dist';
import {useEffect, useRef, useState} from 'react';
import {Check, FileText, LoaderCircleIcon} from '@/components/icons';
import {usePdfPreview} from '@/components/tools/pdf/pdf-preview-provider';
import {renderPdfPage} from '@/lib/pdf-preview';
import {cn} from '@/lib/utils';

const zoomMinWidths = [150, 190, 240, 300, 380, 500];

function WatermarkedPageCard({pdf, pageNumber, selected, watermarked, showSkipped, text, positionArea, rotation, fontSize, opacity, disabled, onSelect}: {
    pdf: PDFDocumentProxy;
    pageNumber: number;
    selected: boolean;
    watermarked: boolean;
    showSkipped: boolean;
    text: string;
    positionArea: string;
    rotation: number;
    fontSize: number;
    opacity: number;
    disabled: boolean;
    onSelect: () => void;
}) {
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
        renderPdfPage(pdf, pageNumber, 320)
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
    }, [visible, pdf, pageNumber]);

    return <li ref={frame} className="min-w-0">
        <div className={cn(
            'relative overflow-hidden rounded-xl border bg-white p-1.5 shadow-sm transition',
            selected ? 'border-brand-secondary ring-2 ring-brand-secondary/60 ring-offset-2' : 'border-slate-200 hover:border-slate-300',
        )}>
            <button
                type="button"
                disabled={disabled}
                onClick={onSelect}
                aria-pressed={selected}
                aria-label={`${selected ? 'Deselect' : 'Select'} page ${pageNumber}`}
                className="block w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-60"
            >
                <span className={cn('paper-surface relative grid aspect-[3/4] place-items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50', !watermarked && 'opacity-70')}>
                    {source
                        ? <img src={source} alt={`Page ${pageNumber}`} loading="lazy" className="h-full w-full object-contain"/>
                        : failed
                            ? <span className="inline-flex flex-col items-center gap-1 px-2 text-center text-[11px] text-slate-400"><FileText aria-hidden="true" size={20}/>Preview unavailable</span>
                            : <LoaderCircleIcon aria-hidden="true" size={20} className="animate-spin text-brand-secondary"/>}
                    {watermarked && <span className={cn('pointer-events-none absolute inset-0 flex overflow-hidden p-3', positionArea)}>
                        <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-bold text-slate-800" style={{opacity, fontSize: `${Math.max(10, fontSize * 0.25)}px`, transform: `rotate(${rotation}deg)`}}>{text || 'CONFIDENTIAL'}</span>
                    </span>}
                    <span aria-hidden="true" className={cn(
                        'absolute left-2 top-2 grid size-5 place-items-center rounded-md border-2 transition-colors',
                        selected ? 'border-brand-secondary bg-brand-secondary text-white' : 'border-slate-300 bg-(--surface)/95 text-transparent',
                    )}>
                        <Check size={13} strokeWidth={3}/>
                    </span>
                    {showSkipped && !watermarked && <span className="absolute right-2 top-2 rounded-full bg-slate-700/85 px-2 py-0.5 text-[10px] font-semibold text-white">Skipped</span>}
                </span>
            </button>
        </div>
        <div className="mt-2 flex items-center justify-center gap-1.5">
            <span className="grid size-5 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white">{pageNumber}</span>
            <span className="text-[11px] font-medium text-slate-600">Page {pageNumber}</span>
        </div>
    </li>;
}

export function WatermarkPagesView({file, pageCount, selectedPages, watermarkedPages, showSkipped, text, positionArea, rotation, fontSize, opacity, zoomLevel, disabled = false, onSelect}: {
    file: File | null;
    pageCount: number;
    selectedPages: number[];
    watermarkedPages: number[];
    showSkipped: boolean;
    text: string;
    positionArea: string;
    rotation: number;
    fontSize: number;
    opacity: number;
    zoomLevel: number;
    disabled?: boolean;
    onSelect: (page: number) => void;
}) {
    const {getDocument} = usePdfPreview();
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!file) {
            setPdf(null);

            return;
        }
        let cancelled = false;
        setFailed(false);
        getDocument(file)
            .then(document => {
                if (!cancelled) {
                    setPdf(document.pdf);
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
    }, [file, getDocument]);

    const minWidth = zoomMinWidths[Math.min(zoomMinWidths.length - 1, Math.max(0, zoomLevel))];
    const gridStyle = {gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))`};
    const watermarkedSet = new Set(watermarkedPages);

    if (failed) {
        return <p className="mt-2 rounded-lg border bg-white p-4 text-sm text-slate-500">This PDF could not be previewed. It may be password protected; unlock it before adding a watermark.</p>;
    }

    if (!pdf) {
        return <div className="grid gap-3" style={gridStyle}>{Array.from({length: Math.min(pageCount, 8)}).map((_, index) => <div key={index} className="aspect-[3/4] animate-pulse rounded-lg border bg-white"/>)}</div>;
    }

    return <ol aria-label="PDF pages" className="grid gap-4" style={gridStyle}>
        {Array.from({length: pageCount}, (_, index) => {
            const page = index + 1;

            return <WatermarkedPageCard
                key={page}
                pdf={pdf}
                pageNumber={page}
                selected={selectedPages.includes(page)}
                watermarked={watermarkedSet.has(page)}
                showSkipped={showSkipped}
                text={text}
                positionArea={positionArea}
                rotation={rotation}
                fontSize={fontSize}
                opacity={opacity}
                disabled={disabled}
                onSelect={() => onSelect(page)}
            />;
        })}
    </ol>;
}
