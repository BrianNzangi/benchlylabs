import {Check, FileOutput, Files, Plus, Scissors, Trash2} from '@/components/icons';
import {ToolInlineNotice, ToolSummaryLine} from '@/components/tools/tool-settings';
import {parsePageRange} from '@/lib/page-range';
import {cn} from '@/lib/utils';
import type {IconComponent} from '@/components/icons';

export type SplitMode = 'extract' | 'ranges' | 'every';
export type SplitRange = {from: number; to: number};

const modes: {value: SplitMode; label: string; Icon: IconComponent}[] = [
    {value: 'extract', label: 'Extract pages', Icon: FileOutput},
    {value: 'ranges', label: 'Split by ranges', Icon: Scissors},
    {value: 'every', label: 'Every page', Icon: Files},
];

type Props = {
    mode: SplitMode;
    pageCount: number;
    remainingPageCount: number;
    selection: string;
    ranges: SplitRange[];
    maxOutputs: number;
    disabled?: boolean;
    onModeChange: (mode: SplitMode) => void;
    onSelectionChange: (selection: string) => void;
    onRangesChange: (ranges: SplitRange[]) => void;
};

export function SplitModeTabs({mode, pageCount, remainingPageCount, selection, ranges, maxOutputs, disabled = false, onModeChange, onSelectionChange, onRangesChange}: Props) {
    const extractedCount = parsePageRange(selection, pageCount).length;
    const validRanges = ranges
        .filter(range => range.from >= 1 && range.to <= pageCount && range.from <= range.to)
        .sort((first, second) => first.from - second.from);
    const invalidRanges = ranges.length - validRanges.length;
    const overlappingRanges = validRanges.slice(1).some((range, index) => range.from <= validRanges[index].to);
    const everyTooMany = remainingPageCount > maxOutputs;

    return <>
        <div role="tablist" aria-label="Split mode" className="grid grid-cols-3 gap-2">
            {modes.map(item => {
                const active = item.value === mode;
                const Icon = item.Icon;

                return <button
                    key={item.value}
                    type="button"
                    role="tab"
                    id={`split-tab-${item.value}`}
                    aria-selected={active}
                    aria-controls={`split-panel-${item.value}`}
                    title={item.label}
                    disabled={disabled}
                    onClick={() => onModeChange(item.value)}
                    className={cn(
                        'relative flex min-h-[86px] flex-col items-center justify-center gap-2 rounded-xl border px-1.5 py-3 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40',
                        active
                            ? 'border-brand-secondary bg-white text-brand-heading shadow-sm ring-1 ring-brand-secondary/15'
                            : 'border-transparent bg-(--background) text-slate-500 hover:border-slate-200 hover:bg-white hover:text-brand-ink',
                    )}
                >
                    {active && <span aria-hidden="true" className="absolute left-2 top-2 grid size-4 place-items-center rounded-full bg-brand-secondary text-white">
                        <Check size={10} strokeWidth={3}/>
                    </span>}
                    <Icon aria-hidden="true" size={22} strokeWidth={2} className={active ? 'text-brand-secondary' : 'text-slate-400'}/>
                    <span className="text-[11px] font-semibold leading-tight">{item.label}</span>
                </button>;
            })}
        </div>

        <div role="tabpanel" id={`split-panel-${mode}`} aria-labelledby={`split-tab-${mode}`} className="mt-4">
            {mode === 'extract' && <div>
                <label htmlFor="split-selection" className="text-sm font-medium text-slate-800">Pages to extract</label>
                <div className="mt-1.5 flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                    <span aria-hidden="true" className="shrink-0 border-r bg-(--background) px-2.5 py-2 text-xs font-medium text-slate-500">Pages</span>
                    <input
                        id="split-selection"
                        value={selection}
                        onChange={event => onSelectionChange(event.target.value)}
                        placeholder="1, 3-5, 8"
                        disabled={disabled}
                        className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-slate-400"
                    />
                </div>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">Enter pages from 1–{pageCount}, separated by commas. {extractedCount} {extractedCount === 1 ? 'page' : 'pages'} selected.</p>
                <div className="mt-3"><ToolSummaryLine tone={extractedCount === 0 ? 'red' : 'brand'}>{extractedCount === 0 ? 'Enter at least one page to extract.' : `${extractedCount} ${extractedCount === 1 ? 'page' : 'pages'} selected · 1 output file will be created.`}</ToolSummaryLine></div>
            </div>}

            {mode === 'ranges' && <div>
                <div className="space-y-3">
                    {ranges.length === 0 && <p className="rounded-xl bg-(--background) p-3 text-sm text-slate-500">No ranges yet. Add a range to create a separate PDF.</p>}
                    {ranges.map((range, index) => <div key={index} className="rounded-xl border border-slate-200 bg-(--background)/60 p-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-heading">
                                <span className="grid size-5 place-items-center rounded-md bg-white px-1 text-[10px] font-bold text-brand-ink shadow-sm ring-1 ring-slate-200">{index + 1}</span>
                                Range {index + 1}
                            </span>
                            <button type="button" aria-label={`Remove range ${index + 1}`} disabled={disabled} onClick={() => onRangesChange(ranges.filter((_, index_) => index_ !== index))} className="grid size-7 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-30"><Trash2 aria-hidden="true" size={15}/></button>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            <label className="flex min-w-0 items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                                <span className="shrink-0 border-r bg-(--background) px-2 py-2 text-[11px] font-medium text-slate-500">From</span>
                                <input aria-label={`Range ${index + 1} from`} type="number" min="1" max={pageCount} value={range.from} disabled={disabled} onChange={event => onRangesChange(ranges.map((item, index_) => index_ === index ? {...item, from: Number(event.target.value)} : item))} className="min-w-0 w-full bg-transparent px-2 py-2 text-sm outline-none disabled:cursor-not-allowed"/>
                            </label>
                            <label className="flex min-w-0 items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                                <span className="shrink-0 border-r bg-(--background) px-2 py-2 text-[11px] font-medium text-slate-500">To</span>
                                <input aria-label={`Range ${index + 1} to`} type="number" min="1" max={pageCount} value={range.to} disabled={disabled} onChange={event => onRangesChange(ranges.map((item, index_) => index_ === index ? {...item, to: Number(event.target.value)} : item))} className="min-w-0 w-full bg-transparent px-2 py-2 text-sm outline-none disabled:cursor-not-allowed"/>
                            </label>
                        </div>
                    </div>)}
                    <button type="button" disabled={disabled || ranges.length >= maxOutputs} onClick={() => onRangesChange([...ranges, {from: 1, to: pageCount}])} className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 text-sm font-semibold text-brand-ink transition-colors hover:border-brand-secondary hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40"><Plus aria-hidden="true" size={16}/>Add range</button>
                </div>
                {invalidRanges > 0 && <ToolInlineNotice tone="red" className="mt-3">Ranges must stay within pages 1–{pageCount}, with From less than or equal to To.</ToolInlineNotice>}
                {overlappingRanges && <ToolInlineNotice tone="red" className="mt-3">Ranges cannot overlap. Adjust the From and To pages.</ToolInlineNotice>}
                <div className="mt-3"><ToolSummaryLine tone={validRanges.length === 0 || invalidRanges > 0 || overlappingRanges ? 'red' : 'brand'}>{validRanges.length} output {validRanges.length === 1 ? 'file' : 'files'} will be created.</ToolSummaryLine></div>
            </div>}

            {mode === 'every' && <div>
                <ToolInlineNotice tone={everyTooMany ? 'red' : 'brand'}>{everyTooMany ? `This PDF has ${remainingPageCount} pages. Splitting every page is limited to ${maxOutputs} output files.` : `This will create ${remainingPageCount} PDF files — one for each page.`}</ToolInlineNotice>
                <div className="mt-3"><ToolSummaryLine tone={everyTooMany ? 'red' : 'brand'}>{remainingPageCount} output {remainingPageCount === 1 ? 'file' : 'files'} will be created.</ToolSummaryLine></div>
            </div>}
        </div>
    </>;
}
