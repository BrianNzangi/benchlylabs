import {useRef, useState, type RefObject} from 'react';
import type {PdfDocument, PdfElement, PdfImageAsset} from '@/lib/pdf-editor-model';
import type {PdfSelection} from '@/hooks/use-pdf-document-editor';
import type {FlowFormatState} from '@/lib/pdf-flow';
import {CreatePdfElementView} from '@/components/tools/pdf/create-pdf-element';
import {CreatePdfFlowEditor, type CreatePdfFlowEditorHandle} from '@/components/tools/pdf/create-pdf-flow-editor';
import {CreatePdfHeaderFooter, type HeaderFooterBand, type HeaderFooterFieldKey, type HeaderFooterScope} from '@/components/tools/pdf/create-pdf-header-footer';
import {CreatePdfRuler} from '@/components/tools/pdf/create-pdf-ruler';

type Props = {
    document: PdfDocument;
    pageIndex: number;
    pageWidth: number;
    pageHeight: number;
    scale: number;
    selection: PdfSelection;
    images: PdfImageAsset[];
    snapEnabled: boolean;
    flowEditorRef: RefObject<CreatePdfFlowEditorHandle | null>;
    onSelect: (selection: PdfSelection) => void;
    onBeginTransaction: () => void;
    onEndTransaction: () => void;
    onUpdate: (pageIndex: number, elementId: string, patch: Partial<PdfElement>, record?: boolean) => void;
    onBodyChange: (pageIndex: number, html: string, record?: boolean) => void;
    onFlowFocus: (pageIndex: number) => void;
    onFlowFormatChange: (format: FlowFormatState) => void;
    nextPageBody?: string;
    initialCaretOffset?: number | null;
    onCaretApplied?: () => void;
    onOverflow: (pageIndex: number, keepHtml: string, overflowHtml: string, caretOffsetInOverflow: number | null) => boolean;
    onPullFromNext: (pageIndex: number, nextBody: string) => void;
    onHeaderFooterChange: (scope: HeaderFooterScope, band: HeaderFooterBand, zone: 'left' | 'center' | 'right', value: string) => void;
    onHeaderFooterFocus: (key: HeaderFooterFieldKey) => void;
    onHeaderFooterBlur: () => void;
    onHeaderFooterImageClick: (scope: HeaderFooterScope, band: HeaderFooterBand) => void;
    onUndo: () => void;
    onRedo: () => void;
};

type Guides = {x: number | null; y: number | null};

const SNAP_THRESHOLD = 4;

function snapAxis(start: number, size: number, targets: number[]): {position: number; guide: number | null} {
    const edges = [start, start + size / 2, start + size];
    let best: {delta: number; target: number} | null = null;

    for (const target of targets) {
        for (const edge of edges) {
            const delta = target - edge;
            if (Math.abs(delta) <= SNAP_THRESHOLD && (best === null || Math.abs(delta) < Math.abs(best.delta))) {
                best = {delta, target};
            }
        }
    }

    return best === null ? {position: start, guide: null} : {position: start + best.delta, guide: best.target};
}

const HANDLES: {direction: string; className: string}[] = [
    {direction: 'nw', className: '-top-1 -left-1 cursor-nwse-resize'},
    {direction: 'n', className: '-top-1 left-1/2 -translate-x-1/2 cursor-ns-resize'},
    {direction: 'ne', className: '-top-1 -right-1 cursor-nesw-resize'},
    {direction: 'e', className: 'top-1/2 -right-1 -translate-y-1/2 cursor-ew-resize'},
    {direction: 'se', className: '-right-1 -bottom-1 cursor-nwse-resize'},
    {direction: 's', className: '-bottom-1 left-1/2 -translate-x-1/2 cursor-ns-resize'},
    {direction: 'sw', className: '-bottom-1 -left-1 cursor-nesw-resize'},
    {direction: 'w', className: 'top-1/2 -left-1 -translate-y-1/2 cursor-ew-resize'},
];

export function CreatePdfCanvas({document, pageIndex, pageWidth, pageHeight, scale, selection, images, snapEnabled, flowEditorRef, onSelect, onBeginTransaction, onEndTransaction, onUpdate, onBodyChange, onFlowFocus, onFlowFormatChange, nextPageBody, initialCaretOffset, onCaretApplied, onOverflow, onPullFromNext, onHeaderFooterChange, onHeaderFooterFocus, onHeaderFooterBlur, onHeaderFooterImageClick, onUndo, onRedo}: Props) {
    const page = document.pages[pageIndex] ?? document.pages[0];
    const dragging = useRef(false);
    const [guides, setGuides] = useState<Guides>({x: null, y: null});

    const startMove = (event: React.PointerEvent, element: PdfElement) => {
        if (event.button !== 0 || dragging.current) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        dragging.current = true;
        onSelect({pageIndex, elementId: element.id});

        const startX = event.clientX;
        const startY = event.clientY;
        let moved = false;
        const others = page?.elements.filter(candidate => candidate.id !== element.id) ?? [];
        const xTargets = [pageWidth / 2, ...others.flatMap(candidate => [candidate.x, candidate.x + candidate.width / 2, candidate.x + candidate.width])];
        const yTargets = [pageHeight / 2, ...others.flatMap(candidate => [candidate.y, candidate.y + candidate.height / 2, candidate.y + candidate.height])];

        const move = (moveEvent: PointerEvent) => {
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;
            if (!moved && Math.hypot(dx, dy) < 3) {
                return;
            }
            if (!moved) {
                moved = true;
                onBeginTransaction();
            }

            const rawX = element.x + dx / scale;
            const rawY = element.y + dy / scale;
            const snappedX = snapEnabled ? snapAxis(rawX, element.width, xTargets) : {position: rawX, guide: null};
            const snappedY = snapEnabled ? snapAxis(rawY, element.height, yTargets) : {position: rawY, guide: null};

            setGuides({x: snappedX.guide, y: snappedY.guide});
            onUpdate(pageIndex, element.id, {x: snappedX.position, y: snappedY.position}, false);
        };

        const finish = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', finish);
            window.removeEventListener('pointercancel', finish);
            dragging.current = false;
            setGuides({x: null, y: null});
            if (moved) {
                onEndTransaction();
            }
        };

        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', finish);
    };

    const startResize = (event: React.PointerEvent, element: PdfElement, direction: string) => {
        if (event.button !== 0 || dragging.current) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        dragging.current = true;
        setGuides({x: null, y: null});
        onSelect({pageIndex, elementId: element.id});
        onBeginTransaction();

        const startX = event.clientX;
        const startY = event.clientY;

        const move = (moveEvent: PointerEvent) => {
            const dx = (moveEvent.clientX - startX) / scale;
            const dy = (moveEvent.clientY - startY) / scale;
            let x = element.x;
            let y = element.y;
            let width = element.width;
            let height = element.height;

            if (direction.includes('e')) {
                width = element.width + dx;
            }
            if (direction.includes('s')) {
                height = element.height + dy;
            }
            if (direction.includes('w')) {
                width = element.width - dx;
                x = element.x + dx;
            }
            if (direction.includes('n')) {
                height = element.height - dy;
                y = element.y + dy;
            }

            const minimum = 12;
            if (width < minimum) {
                if (direction.includes('w')) {
                    x = element.x + element.width - minimum;
                }
                width = minimum;
            }
            if (height < minimum) {
                if (direction.includes('n')) {
                    y = element.y + element.height - minimum;
                }
                height = minimum;
            }

            width = Math.min(width, pageWidth);
            height = Math.min(height, pageHeight);
            x = Math.max(0, Math.min(x, pageWidth - width));
            y = Math.max(0, Math.min(y, pageHeight - height));

            onUpdate(pageIndex, element.id, {x, y, width, height}, false);
        };

        const finish = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', finish);
            window.removeEventListener('pointercancel', finish);
            dragging.current = false;
            setGuides({x: null, y: null});
            onEndTransaction();
        };

        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', finish);
    };

    return <div className="flex justify-center">
        <div className="relative pl-5 pr-5 pt-5">
            <div className="absolute left-5 top-0">
                <CreatePdfRuler orientation="horizontal" length={pageWidth} scale={scale}/>
            </div>
            <div className="absolute left-0 top-5">
                <CreatePdfRuler orientation="vertical" length={pageHeight} scale={scale}/>
            </div>
            <div className="absolute left-0 top-0 size-5 border-b border-r border-slate-200 bg-slate-100" aria-hidden="true"/>

            <div
                className="paper-surface relative shrink-0 overflow-hidden bg-white"
                style={{width: pageWidth * scale, height: pageHeight * scale}}
                aria-label="Document page canvas"
                onPointerDown={event => {
                    if (event.target === event.currentTarget) {
                        onSelect(null);
                    }
                }}
            >
                <div className="absolute left-0 top-0 origin-top-left" style={{width: pageWidth, height: pageHeight, transform: `scale(${scale})`}}>
                    <CreatePdfFlowEditor
                        key={page?.id ?? pageIndex}
                        ref={flowEditorRef}
                        pageIndex={pageIndex}
                        pageId={page?.id ?? `page-${pageIndex}`}
                        bodyHtml={page?.body ?? ''}
                        pageHeight={pageHeight}
                        nextPageBody={nextPageBody}
                        initialCaretOffset={initialCaretOffset}
                        onCaretApplied={onCaretApplied}
                        onBodyChange={onBodyChange}
                        onBeginTransaction={onBeginTransaction}
                        onEndTransaction={onEndTransaction}
                        onUndo={onUndo}
                        onRedo={onRedo}
                        onFocusPage={() => onFlowFocus(pageIndex)}
                        onFormatChange={onFlowFormatChange}
                        onOverflow={onOverflow}
                        onPullFromNext={onPullFromNext}
                    />
                    <CreatePdfHeaderFooter
                        document={document}
                        pageIndex={pageIndex}
                        images={images}
                        onFieldChange={onHeaderFooterChange}
                        onFieldFocus={onHeaderFooterFocus}
                        onFieldBlur={onHeaderFooterBlur}
                        onImageClick={onHeaderFooterImageClick}
                    />
                </div>

                {page?.elements.map(element => {
                    const selected = selection?.pageIndex === pageIndex && selection.elementId === element.id;

                    return <div
                        key={element.id}
                        className={selected ? 'absolute outline-2 outline-offset-1 outline-brand-secondary' : 'absolute'}
                        style={{
                            left: element.x * scale,
                            top: element.y * scale,
                            width: element.width * scale,
                            height: element.height * scale,
                            pointerEvents: 'auto',
                            cursor: 'move',
                            touchAction: 'none',
                        }}
                        onPointerDown={event => startMove(event, element)}
                    >
                        <CreatePdfElementView
                            element={{...element, x: 0, y: 0}}
                            scale={scale}
                            imageUrl={element.type === 'image' ? images[element.imageIndex ?? -1]?.url : undefined}
                        />

                        {selected && HANDLES.map(handle => <button
                            key={handle.direction}
                            type="button"
                            aria-label={`Resize ${handle.direction}`}
                            className={`absolute z-10 size-2.5 rounded-sm border border-brand-secondary bg-white ${handle.className}`}
                            onPointerDown={event => startResize(event, element, handle.direction)}
                        />)}
                    </div>;
                })}

                {guides.x !== null && <div data-guide="vertical" className="pointer-events-none absolute inset-y-0 w-px bg-brand-secondary/80" style={{left: guides.x * scale}}/>}
                {guides.y !== null && <div data-guide="horizontal" className="pointer-events-none absolute inset-x-0 h-px bg-brand-secondary/80" style={{top: guides.y * scale}}/>}
            </div>
        </div>
    </div>;
}
