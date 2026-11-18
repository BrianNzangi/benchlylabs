import {useRef, useState} from 'react';
import type {PdfDocument, PdfElement, PdfImageAsset} from '@/lib/pdf-editor-model';
import type {PdfSelection} from '@/hooks/use-pdf-document-editor';
import {CreatePdfElementView} from '@/components/tools/pdf/create-pdf-element';
import {CreatePdfRuler} from '@/components/tools/pdf/create-pdf-ruler';

type Props = {
    document: PdfDocument;
    pageIndex: number;
    pageWidth: number;
    pageHeight: number;
    scale: number;
    selection: PdfSelection;
    editingId: string | null;
    images: PdfImageAsset[];
    snapEnabled: boolean;
    onSelect: (selection: PdfSelection) => void;
    onBeginTransaction: () => void;
    onEndTransaction: () => void;
    onUpdate: (pageIndex: number, elementId: string, patch: Partial<PdfElement>, record?: boolean) => void;
    onEdit: (elementId: string) => void;
    onEditingDone: () => void;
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

export function CreatePdfCanvas({document, pageIndex, pageWidth, pageHeight, scale, selection, editingId, images, snapEnabled, onSelect, onBeginTransaction, onEndTransaction, onUpdate, onEdit, onEditingDone}: Props) {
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
        onBeginTransaction();

        const startX = event.clientX;
        const startY = event.clientY;
        const others = page?.elements.filter(candidate => candidate.id !== element.id) ?? [];
        const xTargets = [pageWidth / 2, ...others.flatMap(candidate => [candidate.x, candidate.x + candidate.width / 2, candidate.x + candidate.width])];
        const yTargets = [pageHeight / 2, ...others.flatMap(candidate => [candidate.y, candidate.y + candidate.height / 2, candidate.y + candidate.height])];

        const move = (moveEvent: PointerEvent) => {
            const rawX = element.x + (moveEvent.clientX - startX) / scale;
            const rawY = element.y + (moveEvent.clientY - startY) / scale;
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
            onEndTransaction();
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
        <div className="relative pl-5 pt-5">
            <div className="absolute left-5 top-0">
                <CreatePdfRuler orientation="horizontal" length={pageWidth} scale={scale}/>
            </div>
            <div className="absolute left-0 top-5">
                <CreatePdfRuler orientation="vertical" length={pageHeight} scale={scale}/>
            </div>
            <div className="absolute left-0 top-0 size-5 border-b border-r border-slate-200 bg-slate-100" aria-hidden="true"/>

            <div
                className="relative shrink-0 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.18)]"
                style={{width: pageWidth * scale, height: pageHeight * scale, touchAction: 'none'}}
                onPointerDown={event => {
                    if (event.target === event.currentTarget) {
                        onSelect(null);
                    }
                }}
                aria-label="Document page canvas"
            >
            {page?.elements.length === 0 && <div className="pointer-events-none absolute inset-0 grid place-items-center p-8 text-center">
                <div>
                    <p className="text-sm font-semibold text-slate-500">Your page is blank</p>
                    <p className="mt-1 text-xs text-slate-400">Use the toolbar to add text, shapes, images or annotations.</p>
                </div>
            </div>}

            {page?.elements.map(element => {
                const selected = selection?.pageIndex === pageIndex && selection.elementId === element.id;
                const editing = editingId === element.id;

                return <div
                    key={element.id}
                    className={selected ? 'absolute outline-2 outline-offset-1 outline-brand-secondary' : 'absolute'}
                    style={{
                        left: element.x * scale,
                        top: element.y * scale,
                        width: element.width * scale,
                        height: element.height * scale,
                        pointerEvents: 'auto',
                        cursor: editing ? 'text' : 'move',
                        touchAction: editing ? 'auto' : 'none',
                    }}
                    onPointerDown={event => {
                        if (!editing) {
                            startMove(event, element);
                        }
                    }}
                    onDoubleClick={event => {
                        event.stopPropagation();
                        if (['text', 'date', 'time'].includes(element.type)) {
                            onBeginTransaction();
                            onEdit(element.id);
                        }
                    }}
                >
                    <CreatePdfElementView
                        element={{...element, x: 0, y: 0}}
                        scale={scale}
                        imageUrl={element.type === 'image' ? images[element.imageIndex ?? -1]?.url : undefined}
                        editing={editing}
                        onTextChange={text => onUpdate(pageIndex, element.id, {text}, false)}
                        onTextBlur={onEditingDone}
                    />

                    {selected && !editing && HANDLES.map(handle => <button
                        key={handle.direction}
                        type="button"
                        aria-label={`Resize ${handle.direction}`}
                        className={`absolute z-10 size-2.5 rounded-sm border border-brand-secondary bg-white shadow-sm ${handle.className}`}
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
