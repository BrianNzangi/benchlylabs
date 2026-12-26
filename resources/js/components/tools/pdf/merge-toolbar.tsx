import {ArrowDownUp, Check, Copy, LayoutGrid, Layers, Redo2, Trash2, Undo2, X, ZoomIn, ZoomOut} from '@/components/icons';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {cn} from '@/lib/utils';
import type {ReactNode} from 'react';

type SortValue = 'name-asc' | 'name-desc' | 'size-asc' | 'size-desc';
type View = 'files' | 'pages';

const sortOptions: {value: SortValue; label: string}[] = [
    {value: 'name-asc', label: 'Name (A–Z)'},
    {value: 'name-desc', label: 'Name (Z–A)'},
    {value: 'size-asc', label: 'Size (smallest first)'},
    {value: 'size-desc', label: 'Size (largest first)'},
];

const maxZoom = 5;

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

export function MergeToolbar({
    selectedCount,
    onDuplicate,
    onDeleteSelected,
    onClearSelection,
    view,
    onViewChange,
    sortMode,
    sortOpen,
    onSortOpenChange,
    onSort,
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
    onDuplicate: () => void;
    onDeleteSelected: () => void;
    onClearSelection: () => void;
    view: View;
    onViewChange: (view: View) => void;
    sortMode: SortValue | '';
    sortOpen: boolean;
    onSortOpenChange: (open: boolean) => void;
    onSort: (value: SortValue) => void;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    zoomLevel: number;
    onZoomOut: () => void;
    onZoomIn: () => void;
    disabled?: boolean;
}) {
    return <div role="toolbar" aria-label="Merge tools" className="mx-auto mb-4 flex w-fit max-w-full flex-wrap items-center justify-center gap-0.5 rounded-xl border bg-white p-1.5 shadow-sm">
        {selectedCount > 0 && <span className="mr-1 inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-soft px-2 text-xs font-semibold text-brand-ink">
            <span className="grid size-5 place-items-center rounded-full bg-brand-secondary text-[10px] font-bold text-white">{selectedCount}</span>
            selected
        </span>}

        <ToolbarButton label="Duplicate selected files" onClick={onDuplicate} disabled={disabled || selectedCount === 0}><Copy aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Delete selected files" onClick={onDeleteSelected} disabled={disabled || selectedCount === 0}><Trash2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Deselect all files" onClick={onClearSelection} disabled={disabled || selectedCount === 0}><X aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarDivider/>

        <ToolbarButton label="Files view" pressed={view === 'files'} onClick={() => onViewChange('files')} disabled={disabled}><Layers aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Pages view" pressed={view === 'pages'} onClick={() => onViewChange('pages')} disabled={disabled}><LayoutGrid aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarDivider/>

        <Popover open={sortOpen} onOpenChange={onSortOpenChange}>
            <PopoverTrigger asChild>
                <button type="button" aria-label="File order" title="File order" aria-haspopup="dialog" aria-expanded={sortOpen} disabled={disabled} className="grid size-8 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30">
                    <ArrowDownUp aria-hidden="true" size={16} strokeWidth={2}/>
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-1" align="center">
                <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">File order</p>
                {sortOptions.map(option => <button key={option.value} type="button" onClick={() => { onSort(option.value); onSortOpenChange(false); }} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <span>{option.label}</span>
                    {sortMode === option.value && <Check aria-hidden="true" size={15} strokeWidth={2}/>}
                </button>)}
            </PopoverContent>
        </Popover>

        <ToolbarDivider/>

        <ToolbarButton label="Undo" onClick={onUndo} disabled={disabled || !canUndo}><Undo2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Redo" onClick={onRedo} disabled={disabled || !canRedo}><Redo2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarDivider/>

        <ToolbarButton label="Zoom out" onClick={onZoomOut} disabled={disabled || zoomLevel <= 0}><ZoomOut aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Zoom in" onClick={onZoomIn} disabled={disabled || zoomLevel >= maxZoom}><ZoomIn aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
    </div>;
}
