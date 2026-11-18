import {Calendar, Check, Circle, Clock, Highlighter, ImagePlus, Magnet, Maximize2, Minus, MoreHorizontal, MousePointer2, Pin, PinOff, Redo2, Square, Trash2, Type, Undo2, ZoomIn, ZoomOut} from 'lucide-react';
import {useState, type ReactNode} from 'react';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {ToolToolbarButton} from '@/components/tools/tool-toolbar';
import {CreatePdfLayoutPicker} from '@/components/tools/pdf/create-pdf-layout-picker';
import {useMediaQuery} from '@/hooks/use-media-query';
import {PDF_TOOLBAR_PROMOTION_THRESHOLD, usePdfToolbarPreferences} from '@/hooks/use-pdf-toolbar-preferences';
import type {PdfElementType, PdfLayoutId} from '@/lib/pdf-editor-model';

type Props = {
    canUndo: boolean;
    canRedo: boolean;
    hasSelection: boolean;
    zoom: number;
    elementCount: number;
    snapEnabled: boolean;
    onAddElement: (type: PdfElementType) => void;
    onAddImage: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onFit: () => void;
    onDelete: () => void;
    onApplyLayout: (layout: PdfLayoutId) => void;
    onToggleSnap: () => void;
};

type InsertTool = {
    id: PdfElementType;
    label: string;
    icon: ReactNode;
    pinnable: boolean;
};

const insertTools: InsertTool[] = [
    {id: 'text', label: 'Text', icon: <Type aria-hidden="true" size={16}/>, pinnable: false},
    {id: 'highlight', label: 'Highlight', icon: <Highlighter aria-hidden="true" size={16}/>, pinnable: true},
    {id: 'blackout', label: 'Blackout', icon: <Square aria-hidden="true" size={16} fill="currentColor"/>, pinnable: true},
    {id: 'rectangle', label: 'Rectangle', icon: <Square aria-hidden="true" size={16}/>, pinnable: true},
    {id: 'ellipse', label: 'Ellipse', icon: <Circle aria-hidden="true" size={16}/>, pinnable: true},
    {id: 'line', label: 'Line', icon: <Minus aria-hidden="true" size={16}/>, pinnable: true},
    {id: 'check', label: 'Check', icon: <Check aria-hidden="true" size={16}/>, pinnable: true},
    {id: 'date', label: 'Date', icon: <Calendar aria-hidden="true" size={16}/>, pinnable: true},
    {id: 'time', label: 'Time', icon: <Clock aria-hidden="true" size={16}/>, pinnable: true},
];

const insertToolsById = Object.fromEntries(insertTools.map(tool => [tool.id, tool])) as Record<PdfElementType, InsertTool>;

export function CreatePdfToolbar({canUndo, canRedo, hasSelection, zoom, elementCount, snapEnabled, onAddElement, onAddImage, onUndo, onRedo, onZoomIn, onZoomOut, onFit, onDelete, onApplyLayout, onToggleSnap}: Props) {
    const {preferences, recordUsage, togglePin, suppressTool, isPinned} = usePdfToolbarPreferences();
    const [moreOpen, setMoreOpen] = useState(false);
    const isWide = useMediaQuery('(min-width: 1280px)');
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const isTablet = useMediaQuery('(min-width: 768px)');
    const showZoom = isTablet;
    const maxPromoted = isWide ? 3 : isDesktop ? 2 : isTablet ? 1 : 0;

    const pinnable = insertTools.filter(tool => tool.pinnable);
    const pinnedIds = preferences.pinned.filter(id => insertToolsById[id as PdfElementType]?.pinnable);
    const autoPromoted = Object.entries(preferences.usage)
        .filter(([id, count]) => insertToolsById[id as PdfElementType]?.pinnable && count >= PDF_TOOLBAR_PROMOTION_THRESHOLD && !preferences.pinned.includes(id) && !preferences.suppressed.includes(id))
        .sort((first, second) => second[1] - first[1])
        .map(([id]) => id as PdfElementType);
    const promotedIds = Array.from(new Set([...pinnedIds, ...autoPromoted])).slice(0, maxPromoted) as PdfElementType[];
    const primaryInsertIds = new Set<string>(['text', ...promotedIds]);
    const moreInsertTools = pinnable.filter(tool => !primaryInsertIds.has(tool.id));
    const frequentTools = moreInsertTools
        .filter(tool => (preferences.usage[tool.id] ?? 0) > 0 || isPinned(tool.id))
        .sort((first, second) => {
            const pinnedDifference = Number(isPinned(second.id)) - Number(isPinned(first.id));

            return pinnedDifference !== 0 ? pinnedDifference : (preferences.usage[second.id] ?? 0) - (preferences.usage[first.id] ?? 0);
        })
        .slice(0, 4);
    const frequentIds = new Set(frequentTools.map(tool => tool.id));
    const remainingInsertTools = moreInsertTools.filter(tool => !frequentIds.has(tool.id));
    const moreCount = moreInsertTools.length + 3 + (showZoom ? 0 : 2);

    const invokeInsert = (tool: InsertTool) => {
        recordUsage(tool.id);
        onAddElement(tool.id);
        setMoreOpen(false);
    };

    const promotedButtons = promotedIds.map(id => {
        const tool = insertToolsById[id];
        if (!tool) {
            return null;
        }

        return <ToolToolbarButton key={id} icon={tool.icon} aria-label={tool.label} title={tool.label} onClick={() => invokeInsert(tool)}>
            <span className="hidden lg:inline">{tool.label}</span>
        </ToolToolbarButton>;
    });

    const renderMoreTool = (tool: InsertTool) => <div key={tool.id} className="flex items-center gap-1">
        <button
            type="button"
            onClick={() => invokeInsert(tool)}
            aria-label={tool.label}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
        >
            <span className="shrink-0 text-slate-500">{tool.icon}</span>
            <span className="truncate">{tool.label}</span>
            {(preferences.usage[tool.id] ?? 0) > 0 && <span className="ml-auto shrink-0 text-[10px] font-semibold tabular-nums text-slate-400">{preferences.usage[tool.id]}</span>}
        </button>
        <button
            type="button"
            onClick={() => togglePin(tool.id)}
            aria-label={isPinned(tool.id) ? `Unpin ${tool.label}` : `Pin ${tool.label} to the toolbar`}
            title={isPinned(tool.id) ? 'Unpin from toolbar' : 'Keep in toolbar'}
            className={`grid size-7 shrink-0 place-items-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${isPinned(tool.id) ? 'bg-brand-soft text-brand-ink' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}
        >
            <Pin aria-hidden="true" size={13} fill={isPinned(tool.id) ? 'currentColor' : 'none'}/>
        </button>
    </div>;

    const moreMenu = <Popover open={moreOpen} onOpenChange={setMoreOpen}>
        <PopoverTrigger asChild>
            <ToolToolbarButton icon={<MoreHorizontal aria-hidden="true" size={17}/>} aria-label="More tools" aria-expanded={moreOpen} className={moreOpen ? 'bg-(--surface) text-brand-ink shadow-sm' : ''}>
                <span className="hidden sm:inline">More</span>
                {moreCount > 0 && <span className="hidden rounded-full bg-slate-200 px-1.5 text-[10px] font-bold tabular-nums text-slate-600 sm:inline">{moreCount}</span>}
            </ToolToolbarButton>
        </PopoverTrigger>
        <PopoverContent className="max-h-[70vh] w-72 overflow-y-auto p-2" align="end">
            <div className="px-2 py-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">More tools</p>
                <p className="mt-1 text-xs text-slate-500">{elementCount} {elementCount === 1 ? 'element' : 'elements'} on this document</p>
            </div>

            {frequentTools.length > 0 && <>
                <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-brand-ink">Frequently used</p>
                {frequentTools.map(renderMoreTool)}
                <div className="my-1 h-px bg-slate-200"/>
            </>}

            {remainingInsertTools.length > 0 && <>
                <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">Insert</p>
                {remainingInsertTools.map(renderMoreTool)}
                <div className="my-1 h-px bg-slate-200"/>
            </>}

            {promotedIds.length > 0 && <>
                <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">In toolbar</p>
                {promotedIds.map(id => {
                    const tool = insertToolsById[id];
                    if (!tool) {
                        return null;
                    }

                    return <div key={`primary-${id}`} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-slate-600">
                        <span className="shrink-0 text-slate-400">{tool.icon}</span>
                        <span className="truncate">{tool.label}</span>
                        <button
                            type="button"
                            onClick={() => isPinned(id) ? togglePin(id) : suppressTool(id)}
                            aria-label={`Remove ${tool.label} from toolbar`}
                            title="Remove from toolbar"
                            className="ml-auto grid size-7 shrink-0 place-items-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                        >
                            <PinOff aria-hidden="true" size={13}/>
                        </button>
                    </div>;
                })}
                <div className="my-1 h-px bg-slate-200"/>
            </>}

            <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">Actions</p>
            <button type="button" onClick={() => { onToggleSnap(); setMoreOpen(false); }} aria-pressed={snapEnabled} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                <Magnet aria-hidden="true" size={16} className="text-slate-500"/><span>Snap guides</span><span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-slate-400">{snapEnabled ? 'On' : 'Off'}</span>
            </button>
            <button type="button" onClick={() => { onDelete(); setMoreOpen(false); }} disabled={!hasSelection} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40">
                <Trash2 aria-hidden="true" size={16}/><span>Delete selected</span>
            </button>
            <button type="button" onClick={() => { onFit(); setMoreOpen(false); }} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                <Maximize2 aria-hidden="true" size={16} className="text-slate-500"/><span>Fit to width</span>
            </button>

            {!showZoom && <>
                <div className="my-1 h-px bg-slate-200"/>
                <p className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">Zoom</p>
                <button type="button" onClick={() => { onZoomOut(); setMoreOpen(false); }} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <ZoomOut aria-hidden="true" size={16} className="text-slate-500"/><span>Zoom out</span><span className="ml-auto text-[10px] font-semibold tabular-nums text-slate-400">{Math.round(zoom * 100)}%</span>
                </button>
                <button type="button" onClick={() => { onZoomIn(); setMoreOpen(false); }} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                    <ZoomIn aria-hidden="true" size={16} className="text-slate-500"/><span>Zoom in</span>
                </button>
            </>}
        </PopoverContent>
    </Popover>;

    return <div data-toolbar="create-pdf" className="flex w-full min-w-0 items-center gap-1.5">
        <ToolToolbarButton icon={<MousePointer2 aria-hidden="true" size={16}/>} aria-label="Select" aria-pressed="true" className="bg-(--surface) text-brand-ink shadow-sm">
            <span className="hidden sm:inline">Select</span>
        </ToolToolbarButton>
        <ToolToolbarButton icon={<Type aria-hidden="true" size={16}/>} aria-label="Text" title="Text" onClick={() => invokeInsert(insertToolsById.text)}>
            <span className="hidden md:inline">Text</span>
        </ToolToolbarButton>
        <ToolToolbarButton icon={<ImagePlus aria-hidden="true" size={16}/>} aria-label="Image" title="Image" onClick={onAddImage}>
            <span className="hidden md:inline">Image</span>
        </ToolToolbarButton>
        <CreatePdfLayoutPicker onApply={onApplyLayout}/>
        {promotedButtons}
        <ToolToolbarButton icon={<Undo2 aria-hidden="true" size={16}/>} disabled={!canUndo} onClick={onUndo} aria-label="Undo">
            <span className="hidden xl:inline">Undo</span>
        </ToolToolbarButton>
        <ToolToolbarButton icon={<Redo2 aria-hidden="true" size={16}/>} disabled={!canRedo} onClick={onRedo} aria-label="Redo">
            <span className="hidden xl:inline">Redo</span>
        </ToolToolbarButton>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <span className="hidden whitespace-nowrap rounded-full bg-(--surface)/70 px-3 py-1.5 text-sm font-medium text-slate-500 xl:inline">{elementCount} {elementCount === 1 ? 'element' : 'elements'}</span>
            {showZoom && <div className="inline-flex h-9 items-center rounded-lg border bg-white">
                <button type="button" onClick={onZoomOut} aria-label="Zoom out" className="grid h-full w-8 place-items-center rounded-l-lg text-slate-600 hover:text-brand-secondary"><ZoomOut size={15}/></button>
                <span className="w-12 text-center text-xs font-semibold tabular-nums text-slate-600">{Math.round(zoom * 100)}%</span>
                <button type="button" onClick={onZoomIn} aria-label="Zoom in" className="grid h-full w-8 place-items-center rounded-r-lg text-slate-600 hover:text-brand-secondary"><ZoomIn size={15}/></button>
            </div>}
            {moreMenu}
        </div>
    </div>;
}
