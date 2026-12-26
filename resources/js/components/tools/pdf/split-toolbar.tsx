import {Files, Redo2, Scissors, Trash2, Undo2, X, ZoomIn, ZoomOut} from '@/components/icons';
import {cn} from '@/lib/utils';
import type {ReactNode} from 'react';

export const maxSplitZoom = 5;

function ToolbarButton({label, onClick, disabled = false, pressed, children}: {label: string; onClick?: () => void; disabled?: boolean; pressed?: boolean; children: ReactNode}) {
    return <button
        type="button"
        aria-label={label}
        title={label}
        aria-pressed={pressed}
        onClick={onClick}
        disabled={disabled}
        className={cn(
            'grid size-8 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30',
            pressed && 'bg-brand-soft text-brand-ink',
        )}
    >
        {children}
    </button>;
}

function ToolbarDivider() {
    return <span aria-hidden="true" className="mx-1 h-5 w-px bg-slate-200"/>;
}

export function SplitToolbar({
    selectedCount,
    onDeleteSelected,
    onClearSelection,
    onSplitEveryPage,
    onRemoveAllCuts,
    canSplitEveryPage,
    canRemoveCuts,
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
    onDeleteSelected: () => void;
    onClearSelection: () => void;
    onSplitEveryPage: () => void;
    onRemoveAllCuts: () => void;
    canSplitEveryPage: boolean;
    canRemoveCuts: boolean;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    zoomLevel: number;
    onZoomOut: () => void;
    onZoomIn: () => void;
    disabled?: boolean;
}) {
    return <div role="toolbar" aria-label="Split tools" className="mx-auto mb-4 flex w-fit max-w-full flex-wrap items-center justify-center gap-0.5 rounded-xl border bg-white p-1.5 shadow-sm">
        {selectedCount > 0 && <span className="mr-1 inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-soft px-2 text-xs font-semibold text-brand-ink">
            <span className="grid size-5 place-items-center rounded-full bg-brand-secondary text-[10px] font-bold text-white">{selectedCount}</span>
            {selectedCount} {selectedCount === 1 ? 'page' : 'pages'} selected
        </span>}

        <ToolbarButton label="Delete selected pages" onClick={onDeleteSelected} disabled={disabled || selectedCount === 0}><Trash2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Deselect all pages" onClick={onClearSelection} disabled={disabled || selectedCount === 0}><X aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarDivider/>

        <ToolbarButton label="Put every page on its own file" onClick={onSplitEveryPage} disabled={disabled || !canSplitEveryPage}><Files aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Remove every cut" onClick={onRemoveAllCuts} disabled={disabled || !canRemoveCuts}>
            <span aria-hidden="true" className="relative inline-grid place-items-center">
                <Scissors size={16} strokeWidth={2}/>
                <X size={9} strokeWidth={3} className="absolute -bottom-1 -right-1 rounded-full bg-current text-white"/>
            </span>
        </ToolbarButton>

        <ToolbarDivider/>

        <ToolbarButton label="Undo" onClick={onUndo} disabled={disabled || !canUndo}><Undo2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Redo" onClick={onRedo} disabled={disabled || !canRedo}><Redo2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarDivider/>

        <ToolbarButton label="Zoom out" onClick={onZoomOut} disabled={disabled || zoomLevel <= 0}><ZoomOut aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Zoom in" onClick={onZoomIn} disabled={disabled || zoomLevel >= maxSplitZoom}><ZoomIn aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
    </div>;
}
