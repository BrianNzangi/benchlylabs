import {ListChecks, Redo2, Undo2, X, ZoomIn, ZoomOut} from '@/components/icons';
import type {ReactNode} from 'react';

const maxZoom = 5;

function ToolbarButton({label, onClick, disabled = false, children}: {label: string; onClick?: () => void; disabled?: boolean; children: ReactNode}) {
    return <button
        type="button"
        aria-label={label}
        title={label}
        onClick={onClick}
        disabled={disabled}
        className="grid size-8 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30"
    >
        {children}
    </button>;
}

function ToolbarDivider() {
    return <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-200"/>;
}

export function PageNumbersToolbar({
    selectedCount,
    totalPages,
    allSelected,
    onSelectAll,
    onClearSelection,
    canUndo,
    canRedo,
    onUndo,
    onRedo,
    zoomLevel,
    onZoomOut,
    onZoomIn,
    disabled = false,
}: {
    selectedCount: number;
    totalPages: number;
    allSelected: boolean;
    onSelectAll: () => void;
    onClearSelection: () => void;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    zoomLevel: number;
    onZoomOut: () => void;
    onZoomIn: () => void;
    disabled?: boolean;
}) {
    return <div role="toolbar" aria-label="Page numbers tools" className="mx-auto mb-4 flex w-fit max-w-full flex-wrap items-center justify-center gap-0.5 rounded-xl border bg-white p-1.5 shadow-sm">
        <span className="mr-1 inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-soft px-2 text-xs font-semibold text-brand-ink">
            {selectedCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand-secondary text-[10px] font-bold text-white">{selectedCount}</span>}
            {selectedCount > 0 ? 'selected · numbered only' : `All ${totalPages} ${totalPages === 1 ? 'page' : 'pages'} numbered`}
        </span>

        <ToolbarButton label={allSelected ? 'All pages selected' : 'Select all pages'} onClick={onSelectAll} disabled={disabled || allSelected || totalPages === 0}><ListChecks aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Deselect all pages" onClick={onClearSelection} disabled={disabled || selectedCount === 0}><X aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarDivider/>

        <ToolbarButton label="Undo" onClick={onUndo} disabled={disabled || !canUndo}><Undo2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Redo" onClick={onRedo} disabled={disabled || !canRedo}><Redo2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarDivider/>

        <ToolbarButton label="Zoom out" onClick={onZoomOut} disabled={disabled || zoomLevel <= 0}><ZoomOut aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Zoom in" onClick={onZoomIn} disabled={disabled || zoomLevel >= maxZoom}><ZoomIn aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
    </div>;
}

export {maxZoom as maxPageNumbersZoom};
