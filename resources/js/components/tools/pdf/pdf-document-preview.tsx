import {ChevronLeft, ChevronRight, LoaderCircleIcon, Maximize2, Minimize2, Minus, Plus, X} from '@/components/icons';
import {usePdfPreview} from '@/components/tools/pdf/pdf-preview-provider';
import {renderPdfPage} from '@/lib/pdf-preview';
import type {PDFDocumentProxy} from 'pdfjs-dist';
import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';

const BASE_WIDTH = 780;
const ZOOM_STEPS = [50, 75, 100, 125, 150, 200] as const;

export function PdfDocumentPreview({file, initialPage, onClose}: {file: File; initialPage?: number; onClose: () => void}) {
    const {getDocument} = usePdfPreview();
    const overlay = useRef<HTMLDivElement>(null);
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const [pageCount, setPageCount] = useState(0);
    const [page, setPage] = useState(Math.max(1, initialPage ?? 1));
    const [pageInput, setPageInput] = useState(String(Math.max(1, initialPage ?? 1)));
    const [zoomIndex, setZoomIndex] = useState(2);
    const [source, setSource] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [fullscreen, setFullscreen] = useState(false);
    const zoom = ZOOM_STEPS[zoomIndex] ?? 100;

    useEffect(() => {
        let cancelled = false;
        const startPage = Math.max(1, initialPage ?? 1);
        setPdf(null);
        setPageCount(0);
        setFailed(false);
        setLoading(true);
        setPage(startPage);
        setPageInput(String(startPage));

        getDocument(file)
            .then(document => {
                if (cancelled) {
                    return;
                }

                const nextPage = Math.min(startPage, document.pdf.numPages);
                setPdf(document.pdf);
                setPageCount(document.pdf.numPages);
                setPage(nextPage);
                setPageInput(String(nextPage));
            })
            .catch(() => {
                if (!cancelled) {
                    setFailed(true);
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [file, getDocument, initialPage]);

    useEffect(() => {
        if (!pdf) {
            return;
        }

        let cancelled = false;
        setSource(null);
        setLoading(true);
        setFailed(false);

        renderPdfPage(pdf, page, Math.round(BASE_WIDTH * zoom / 100))
            .then(rendered => {
                if (!cancelled) {
                    setSource(rendered);
                    setLoading(false);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setFailed(true);
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [page, pdf, zoom]);

    useEffect(() => {
        setPageInput(String(page));
    }, [page]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            } else if (event.key === 'ArrowLeft') {
                setPage(current => Math.max(1, current - 1));
            } else if (event.key === 'ArrowRight') {
                setPage(current => Math.min(pageCount || 1, current + 1));
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, [onClose, pageCount]);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    useEffect(() => {
        const onFullscreenChange = () => setFullscreen(document.fullscreenElement === overlay.current);
        document.addEventListener('fullscreenchange', onFullscreenChange);

        return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
    }, []);

    const goToPage = (value: number) => {
        const next = Math.max(1, Math.min(pageCount || 1, Math.round(Number.isFinite(value) ? value : page)));
        setPage(next);
        setPageInput(String(next));
    };

    const toggleFullscreen = () => {
        if (document.fullscreenElement === overlay.current) {
            void document.exitFullscreen();

            return;
        }

        void overlay.current?.requestFullscreen?.();
    };

    return createPortal(
        <div ref={overlay} role="dialog" aria-modal="true" aria-label={`Preview ${file.name}`} className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 text-white backdrop-blur-sm" onClick={onClose}>
            <div className="flex h-14 shrink-0 items-center gap-2 border-b border-white/10 px-3 sm:px-5" onClick={event => event.stopPropagation()}>
                <p className="mr-auto min-w-0 truncate text-sm font-medium text-white/80" title={file.name}>{file.name}</p>
                <div className="flex shrink-0 items-center gap-1">
                    <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => goToPage(page - 1)} className="grid size-9 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-30">
                        <ChevronLeft aria-hidden="true" size={18}/>
                    </button>
                    <input
                        aria-label="Page number"
                        type="number"
                        min={1}
                        max={pageCount || 1}
                        value={pageInput}
                        onChange={event => {
                            setPageInput(event.target.value);
                            const next = Number(event.target.value);
                            if (Number.isInteger(next) && next >= 1 && next <= pageCount) {
                                setPage(next);
                            }
                        }}
                        onBlur={() => goToPage(Number(pageInput))}
                        className="h-9 w-14 rounded-lg border border-white/20 bg-white/10 px-2 text-center text-sm font-semibold text-white outline-none focus:border-white/60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [appearance:textfield]"
                    />
                    <span className="whitespace-nowrap px-1 text-sm text-white/75">of {pageCount || '…'}</span>
                    <button type="button" aria-label="Next page" disabled={pageCount > 0 && page >= pageCount} onClick={() => goToPage(page + 1)} className="grid size-9 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-30">
                        <ChevronRight aria-hidden="true" size={18}/>
                    </button>
                    <span aria-hidden="true" className="mx-1 h-6 w-px bg-white/15"/>
                    <button type="button" aria-label="Zoom out" disabled={zoomIndex === 0} onClick={() => setZoomIndex(index => Math.max(0, index - 1))} className="grid size-9 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-30">
                        <Minus aria-hidden="true" size={17}/>
                    </button>
                    <span className="w-12 text-center text-sm font-medium tabular-nums">{zoom}%</span>
                    <button type="button" aria-label="Zoom in" disabled={zoomIndex === ZOOM_STEPS.length - 1} onClick={() => setZoomIndex(index => Math.min(ZOOM_STEPS.length - 1, index + 1))} className="grid size-9 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-30">
                        <Plus aria-hidden="true" size={17}/>
                    </button>
                    <span aria-hidden="true" className="mx-1 h-6 w-px bg-white/15"/>
                    <button type="button" aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} onClick={toggleFullscreen} className="grid size-9 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                        {fullscreen ? <Minimize2 aria-hidden="true" size={17}/> : <Maximize2 aria-hidden="true" size={17}/>}
                    </button>
                    <button type="button" aria-label="Close preview" onClick={onClose} className="grid size-9 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                        <X aria-hidden="true" size={18}/>
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto p-6" onClick={event => event.stopPropagation()}>
                <div className="mx-auto flex min-h-full justify-center">
                    {failed ? <p className="self-center rounded-lg bg-white/10 px-4 py-3 text-sm text-white/80">Preview unavailable.</p>
                        : source && !loading ? <img src={source} alt={`Page ${page} of ${file.name}`} style={{width: `${Math.round(BASE_WIDTH * zoom / 100)}px`}} className="h-auto max-w-none self-start bg-white shadow-2xl"/>
                            : <div className="grid place-items-center self-center"><LoaderCircleIcon aria-hidden="true" size={28} className="animate-spin text-white/80"/></div>}
                </div>
            </div>
        </div>,
        document.body,
    );
}
