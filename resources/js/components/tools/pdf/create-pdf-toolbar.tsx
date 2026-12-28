import {Bold, Check, ChevronDown, Circle, Highlighter, ImagePlus, Italic, Magnet, Maximize2, Minus, MoreHorizontal, Pin, PinOff, Redo2, Square, TextAlignCenter, TextAlignEnd, TextAlignStart, Trash2, Undo2, ZoomIn, ZoomOut} from '@/components/icons';
import {useState, type ReactNode} from 'react';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {useMediaQuery} from '@/hooks/use-media-query';
import {PDF_TOOLBAR_PROMOTION_THRESHOLD, usePdfToolbarPreferences} from '@/hooks/use-pdf-toolbar-preferences';
import {FLOW_BLOCK_STYLE_IDS, FLOW_BLOCK_STYLES, FONT_FAMILY_LABELS, type FlowBlockStyle, type FlowFormatState} from '@/lib/pdf-flow';
import {cn} from '@/lib/utils';
import type {PdfAlign, PdfElementType} from '@/lib/pdf-editor-model';

type Props = {
    canUndo: boolean;
    canRedo: boolean;
    hasSelection: boolean;
    zoom: number;
    elementCount: number;
    pageNumber: number;
    pageCount: number;
    snapEnabled: boolean;
    format: FlowFormatState;
    fontFamilies: string[];
    fontSizes: number[];
    colors: string[];
    formatDisabled?: boolean;
    onFontFamilyChange: (family: string) => void;
    onStyleChange: (style: FlowBlockStyle) => void;
    onFontSizeChange: (size: number) => void;
    onToggleBold: () => void;
    onToggleItalic: () => void;
    onAlignChange: (align: PdfAlign) => void;
    onColorChange: (color: string) => void;
    onAddElement: (type: PdfElementType) => void;
    onAddImage: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onFit: () => void;
    onDelete: () => void;
    onToggleSnap: () => void;
};

type InsertTool = {
    id: PdfElementType;
    label: string;
    icon: ReactNode;
    pinnable: boolean;
};

const insertTools: InsertTool[] = [
    {id: 'highlight', label: 'Highlight', icon: <Highlighter aria-hidden="true" size={16} strokeWidth={2}/>, pinnable: true},
    {id: 'blackout', label: 'Blackout', icon: <Square aria-hidden="true" size={16} strokeWidth={2} fill="currentColor"/>, pinnable: true},
    {id: 'rectangle', label: 'Rectangle', icon: <Square aria-hidden="true" size={16} strokeWidth={2}/>, pinnable: true},
    {id: 'ellipse', label: 'Ellipse', icon: <Circle aria-hidden="true" size={16} strokeWidth={2}/>, pinnable: true},
    {id: 'line', label: 'Line', icon: <Minus aria-hidden="true" size={16} strokeWidth={2}/>, pinnable: true},
    {id: 'check', label: 'Check', icon: <Check aria-hidden="true" size={16} strokeWidth={2}/>, pinnable: true},
];

const insertToolsById = Object.fromEntries(insertTools.map(tool => [tool.id, tool])) as Record<string, InsertTool>;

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

export function CreatePdfToolbar({canUndo, canRedo, hasSelection, zoom, elementCount, pageNumber, pageCount, snapEnabled, format, fontFamilies, fontSizes, colors, formatDisabled = false, onFontFamilyChange, onStyleChange, onFontSizeChange, onToggleBold, onToggleItalic, onAlignChange, onColorChange, onAddElement, onAddImage, onUndo, onRedo, onZoomIn, onZoomOut, onFit, onDelete, onToggleSnap}: Props) {
    const {preferences, recordUsage, togglePin, suppressTool, isPinned} = usePdfToolbarPreferences();
    const [moreOpen, setMoreOpen] = useState(false);
    const [colorOpen, setColorOpen] = useState(false);
    const isWide = useMediaQuery('(min-width: 1280px)');
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const isTablet = useMediaQuery('(min-width: 768px)');
    const maxPromoted = isWide ? 3 : isDesktop ? 2 : isTablet ? 1 : 0;
    const availableFontSizes = fontSizes.includes(format.fontSize) ? fontSizes : [...fontSizes, format.fontSize].sort((first, second) => first - second);
    const selectTriggerClass = 'flex h-8 min-h-0 items-center justify-between gap-1 rounded-lg border bg-white px-2 py-0 text-xs font-semibold text-slate-700 shadow-none focus:ring-2 focus:ring-brand-secondary focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-40 [&>span]:truncate';

    const pinnable = insertTools.filter(tool => tool.pinnable);
    const pinnedIds = preferences.pinned.filter(id => insertToolsById[id]?.pinnable);
    const autoPromoted = Object.entries(preferences.usage)
        .filter(([id, count]) => insertToolsById[id]?.pinnable && count >= PDF_TOOLBAR_PROMOTION_THRESHOLD && !preferences.pinned.includes(id) && !preferences.suppressed.includes(id))
        .sort((first, second) => second[1] - first[1])
        .map(([id]) => id as PdfElementType);
    const promotedIds = Array.from(new Set([...pinnedIds, ...autoPromoted])).slice(0, maxPromoted) as PdfElementType[];
    const promotedSet = new Set<string>(promotedIds);
    const moreInsertTools = pinnable.filter(tool => !promotedSet.has(tool.id));
    const frequentTools = moreInsertTools
        .filter(tool => (preferences.usage[tool.id] ?? 0) > 0 || isPinned(tool.id))
        .sort((first, second) => {
            const pinnedDifference = Number(isPinned(second.id)) - Number(isPinned(first.id));

            return pinnedDifference !== 0 ? pinnedDifference : (preferences.usage[second.id] ?? 0) - (preferences.usage[first.id] ?? 0);
        })
        .slice(0, 4);
    const frequentIds = new Set(frequentTools.map(tool => tool.id));
    const remainingInsertTools = moreInsertTools.filter(tool => !frequentIds.has(tool.id));

    const invokeInsert = (tool: InsertTool) => {
        recordUsage(tool.id);
        onAddElement(tool.id as PdfElementType);
        setMoreOpen(false);
    };

    const promotedButtons = promotedIds.map(id => {
        const tool = insertToolsById[id];
        if (!tool) {
            return null;
        }

        return <ToolbarButton key={id} label={tool.label} onClick={() => invokeInsert(tool)}>{tool.icon}</ToolbarButton>;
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
            <button
                type="button"
                aria-label="More tools"
                title="More tools"
                aria-expanded={moreOpen}
                className={cn(
                    'grid size-8 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                    moreOpen && 'bg-brand-soft text-brand-ink',
                )}
            >
                <MoreHorizontal aria-hidden="true" size={17} strokeWidth={2}/>
            </button>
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
        </PopoverContent>
    </Popover>;

    const colorMenu = <Popover open={colorOpen} onOpenChange={setColorOpen}>
        <PopoverTrigger asChild>
            <button
                type="button"
                aria-label="Text color"
                title="Text color"
                aria-expanded={colorOpen}
                disabled={formatDisabled}
                className={cn(
                    'inline-flex h-8 items-center gap-1 rounded-lg px-2 text-slate-600 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30',
                    colorOpen && 'bg-brand-soft text-brand-ink',
                )}
            >
                <span aria-hidden="true" className="size-4 rounded-full border border-black/10" style={{backgroundColor: format.color}}/>
                <ChevronDown aria-hidden="true" size={12}/>
            </button>
        </PopoverTrigger>
        <PopoverContent className="w-48 p-2" align="center">
            <p className="px-1 pb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">Text color</p>
            <div className="flex flex-wrap gap-1.5">
                {colors.map(color => <button
                    key={color}
                    type="button"
                    aria-label={`Text color ${color}`}
                    aria-pressed={format.color === color.toLowerCase()}
                    title={color}
                    onClick={() => {
                        onColorChange(color);
                        setColorOpen(false);
                    }}
                    className={cn('size-6 rounded-full border border-black/10 transition-shadow', format.color === color.toLowerCase() && 'ring-2 ring-brand-secondary ring-offset-1')}
                    style={{backgroundColor: color}}
                />)}
            </div>
        </PopoverContent>
    </Popover>;

    return <div role="toolbar" aria-label="Create PDF tools" data-toolbar="create-pdf" className="mx-auto mb-4 flex w-fit max-w-full flex-wrap items-center justify-center gap-0.5 rounded-xl border bg-white p-1.5 shadow-sm">
        <span className="mr-1 inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-soft px-2 text-xs font-semibold text-brand-ink">Page {pageNumber} of {pageCount}</span>

        <ToolbarButton label="Add image" onClick={onAddImage}><ImagePlus aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        {(promotedButtons.length > 0) && <ToolbarDivider/>}
        {promotedButtons}

        <ToolbarDivider/>

        <Select value={format.fontFamily} onValueChange={onFontFamilyChange} disabled={formatDisabled}>
            <SelectTrigger aria-label="Font" className={cn(selectTriggerClass, 'w-[104px]')}><SelectValue/></SelectTrigger>
            <SelectContent>{fontFamilies.map(family => <SelectItem key={family} value={family}>{FONT_FAMILY_LABELS[family] ?? family}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={format.block} onValueChange={value => onStyleChange(value as FlowBlockStyle)} disabled={formatDisabled}>
            <SelectTrigger aria-label="Text style" className={cn(selectTriggerClass, 'w-[88px]')}><SelectValue/></SelectTrigger>
            <SelectContent>{FLOW_BLOCK_STYLE_IDS.map(style => <SelectItem key={style} value={style}>{FLOW_BLOCK_STYLES[style].label}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={String(format.fontSize)} onValueChange={value => onFontSizeChange(Number(value))} disabled={formatDisabled}>
            <SelectTrigger aria-label="Font size" className={cn(selectTriggerClass, 'w-[70px]')}><SelectValue/></SelectTrigger>
            <SelectContent>{availableFontSizes.map(size => <SelectItem key={size} value={String(size)}>{size} pt</SelectItem>)}</SelectContent>
        </Select>

        <ToolbarButton label="Bold" pressed={format.bold} disabled={formatDisabled} onClick={onToggleBold}><Bold aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Italic" pressed={format.italic} disabled={formatDisabled} onClick={onToggleItalic}><Italic aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarButton label="Align left" pressed={format.align === 'left'} disabled={formatDisabled} onClick={() => onAlignChange('left')}><TextAlignStart aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Align center" pressed={format.align === 'center'} disabled={formatDisabled} onClick={() => onAlignChange('center')}><TextAlignCenter aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Align right" pressed={format.align === 'right'} disabled={formatDisabled} onClick={() => onAlignChange('right')}><TextAlignEnd aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        {colorMenu}

        <ToolbarDivider/>

        <ToolbarButton label="Undo" onClick={onUndo} disabled={!canUndo}><Undo2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Redo" onClick={onRedo} disabled={!canRedo}><Redo2 aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarDivider/>

        <ToolbarButton label="Zoom out" onClick={onZoomOut} disabled={zoom <= 0.5}><ZoomOut aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>
        <ToolbarButton label="Zoom in" onClick={onZoomIn} disabled={zoom >= 2}><ZoomIn aria-hidden="true" size={16} strokeWidth={2}/></ToolbarButton>

        <ToolbarDivider/>

        {moreMenu}
    </div>;
}
