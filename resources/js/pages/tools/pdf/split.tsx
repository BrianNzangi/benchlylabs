import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {SplitModeTabs, type SplitMode, type SplitRange} from '@/components/tools/pdf/split-mode-tabs';
import {SplitPageEditor} from '@/components/tools/pdf/split-page-editor';
import {maxSplitZoom, SplitToolbar} from '@/components/tools/pdf/split-toolbar';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolSidebar, ToolSidebarFileSummary, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize, formatNoteFileSize} from '@/lib/format-file-size';
import {fileStem} from '@/lib/file-name';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import {parsePageRange} from '@/lib/page-range';
import {track} from '@/lib/analytics';
import {useSingleFileToolPersistence} from '@/lib/tool-persistence';
import type {AdConfig, Seo, SplitInspection, SplitLimits, SplitResult, Tool} from '@/types';

type SplitProcess = {operation: string; capability: string; mode: SplitMode | 'parts'; output_name: string; selection: string; ranges: SplitRange[]; parts: number[][]};
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: SplitLimits; flash?: {splitInspection?: SplitInspection | null; splitResult?: SplitResult | null}};

const toolId = 'split-pdf';
const zoomWidths = [148, 188, 236, 296, 368, 456] as const;
const initialRange = (pageCount: number) => [Array.from({length: pageCount}, (_, index) => index + 1)];
const serializePages = (pages: number[]): string => {
    if (pages.length === 0) {
        return '';
    }
    const sorted = [...pages].sort((first, second) => first - second);
    const chunks: string[] = [];
    let start = sorted[0];
    let previous = start;
    for (let index = 1; index < sorted.length; index += 1) {
        const page = sorted[index];
        if (page === previous + 1) {
            previous = page;
            continue;
        }
        chunks.push(start === previous ? String(start) : `${start}-${previous}`);
        start = previous = page;
    }
    chunks.push(start === previous ? String(start) : `${start}-${previous}`);

    return chunks.join(', ');
};
const expandRanges = (ranges: SplitRange[], pageCount: number): number[][] => {
    const used = new Set<number>();
    const parts: number[][] = [];
    for (const range of ranges) {
        if (range.from < 1 || range.to > pageCount || range.from > range.to) {
            continue;
        }
        const pages: number[] = [];
        for (let page = range.from; page <= range.to; page += 1) {
            if (! used.has(page)) {
                used.add(page);
                pages.push(page);
            }
        }
        if (pages.length > 0) {
            parts.push(pages);
        }
    }

    return parts;
};
const rangesOverlap = (ranges: SplitRange[], pageCount: number): boolean => {
    const valid = ranges
        .filter(range => range.from >= 1 && range.to <= pageCount && range.from <= range.to)
        .sort((first, second) => first.from - second.from);
    for (let index = 1; index < valid.length; index += 1) {
        if (valid[index].from <= valid[index - 1].to) {
            return true;
        }
    }

    return false;
};
const deriveRanges = (parts: number[][]): SplitRange[] | null => {
    const ranges: SplitRange[] = [];
    for (const part of parts) {
        if (part.length === 0) {
            return null;
        }
        for (let index = 1; index < part.length; index += 1) {
            if (part[index] !== part[index - 1] + 1) {
                return null;
            }
        }
        ranges.push({from: part[0], to: part[part.length - 1]});
    }

    return ranges;
};
const withParts = (data: SplitProcess, nextParts: number[][]): SplitProcess => {
    const base = {...data, parts: nextParts};
    if (nextParts.length === 0) {
        return base;
    }
    if (nextParts.every(part => part.length === 1) && (nextParts.length > 1 || data.mode === 'every')) {
        return {...base, mode: 'every'};
    }
    if (nextParts.length === 1) {
        return {...base, mode: 'extract', selection: serializePages(nextParts[0])};
    }
    const derived = deriveRanges(nextParts);

    return {...base, mode: 'ranges', ranges: derived ?? nextParts.map(part => ({from: part[0], to: part[part.length - 1]}))};
};

export default function Split({tool, relatedTools, seo, ads, limits, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const initialInspection = flash?.splitInspection ?? null;
    const initialPages = initialInspection ? initialRange(initialInspection.pageCount) : [];
    const process = useForm<SplitProcess>({
        operation: initialInspection?.operation ?? '',
        capability: initialInspection?.capability ?? '',
        mode: 'extract',
        output_name: '',
        selection: initialPages[0] ? serializePages(initialPages[0]) : '',
        ranges: [{from: 1, to: initialInspection?.pageCount ?? 1}],
        parts: initialPages,
    });
    const [inspection, setInspection] = useState<SplitInspection | null>(initialInspection);
    const [result, setResult] = useState<SplitResult | null>(flash?.splitResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [selectedPages, setSelectedPages] = useState<number[]>([]);
    const [undoStack, setUndoStack] = useState<number[][][]>([]);
    const [redoStack, setRedoStack] = useState<number[][][]>([]);
    const [zoomLevel, setZoomLevel] = useState(0);
    const [announcement, setAnnouncement] = useState('');
    const fileInput = useRef<HTMLInputElement>(null);
    const preserveOnInspect = useRef(false);

    useSingleFileToolPersistence({
        storageKey: 'tool:split',
        ttlMinutes: limits.ttlMinutes,
        upload, process, inspection, setInspection, result, setResult, setProgressOpen, sourceFormat, setSourceFormat,
    });

    useEffect(() => track('tool_viewed', {tool: 'pdf_split'}), []);
    useEffect(() => {
        const value = flash?.splitInspection;
        if (! value) {
            return;
        }

        const allPages = initialRange(value.pageCount);
        setInspection(value);
        if (preserveOnInspect.current) {
            preserveOnInspect.current = false;
            process.setData(data => ({
                ...data,
                operation: value.operation,
                capability: value.capability,
                output_name: data.output_name || fileStem(value.filename),
            }));

            return;
        }
        process.setData(data => ({
            ...data,
            operation: value.operation,
            capability: value.capability,
            mode: 'extract',
            output_name: data.output_name || fileStem(value.filename),
            selection: serializePages(allPages[0]),
            ranges: [{from: 1, to: value.pageCount}],
            parts: allPages,
        }));
        setSelectedPages([]);
        setUndoStack([]);
        setRedoStack([]);
    }, [flash?.splitInspection]);
    useEffect(() => { const value = flash?.splitResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.splitResult]);
    useEffect(() => {
        if (! inspection) {
            return;
        }

        if (process.data.mode === 'parts') {
            const nextParts = process.data.parts && process.data.parts.length > 0 ? process.data.parts : initialRange(inspection.pageCount);
            process.setData(data => withParts({
                ...data,
                mode: data.mode === 'parts' ? 'extract' : data.mode,
                selection: typeof data.selection === 'string' ? data.selection : serializePages(nextParts[0]),
                ranges: data.ranges && data.ranges.length > 0 ? data.ranges : [{from: 1, to: inspection.pageCount}],
            }, nextParts));
        }
    }, [inspection, process.data.mode, process.data.parts]);

    const activeMode: SplitMode = process.data.mode === 'ranges' || process.data.mode === 'every' ? process.data.mode : 'extract';
    const rawParts = process.data.parts && process.data.parts.length > 0 ? process.data.parts : [];
    const parts = rawParts.filter(part => part.length > 0);
    const remainingPages = parts.flat();
    const selection = process.data.selection ?? '';
    const ranges = process.data.ranges ?? (inspection ? [{from: 1, to: inspection.pageCount}] : []);
    const validRanges = inspection ? ranges.filter(range => range.from >= 1 && range.to <= inspection.pageCount && range.from <= range.to) : [];
    const extractedCount = inspection ? parsePageRange(selection, inspection.pageCount).length : 0;
    const hasUpload = Boolean(upload.data.file || inspection);
    const busy = upload.processing || process.processing;
    const cardWidth = zoomWidths[Math.min(maxSplitZoom, Math.max(0, zoomLevel))];
    const selectedCount = selectedPages.length;
    const canSplitEveryPage = remainingPages.length > 1 && parts.length < remainingPages.length;
    const canRemoveCuts = parts.length > 1;
    const displayFilename = inspection?.filename ?? upload.data.file?.name ?? 'Selected file';
    const modeReady = activeMode === 'extract'
        ? extractedCount > 0 && parts.length === 1
        : activeMode === 'ranges'
            ? ranges.length > 0 && validRanges.length === ranges.length && ! rangesOverlap(ranges, inspection?.pageCount ?? 0) && parts.length === validRanges.length
            : remainingPages.length > 0 && parts.length === remainingPages.length;

    const collectErrors = (values: Record<string, string>) => setErrors(Object.values(values).filter((item): item is string => typeof item === 'string'));
    const choose = (files: File[], format = 'pdf') => {
        const file = files[0];
        setErrors([]);
        setInspection(null);
        setResult(null);
        upload.setData('file', null);
        process.reset();
        process.setData('output_name', '');
        setSourceFormat(null);
        setSelectedPages([]);
        setUndoStack([]);
        setRedoStack([]);
        setZoomLevel(0);
        setAnnouncement('');
        preserveOnInspect.current = false;
        if (! file) {
            return;
        }
        if (file.size > limits.maxFileSizeBytes) {
            return setErrors([`The PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
        }
        if (file.type !== 'application/pdf' && ! file.name.toLowerCase().endsWith('.pdf')) {
            return setErrors(['Please choose a PDF file.']);
        }
        upload.setData('file', file);
        setSourceFormat(format);
        inspect(file);
    };
    const inspect = (file: File) => {
        setErrors([]);
        track('tool_started', {tool: 'pdf_split'});
        upload.transform(data => ({...data, file}));
        upload.post('/pdf/split/inspect', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: scrollToToolbar,
            onError: value => {
                preserveOnInspect.current = false;
                collectErrors(value);
                track('tool_failed', {tool: 'pdf_split'});
            },
        });
    };
    const split = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        if (! inspection || remainingPages.length === 0 || parts.length === 0 || ! modeReady) {
            return setErrors([activeMode === 'extract' ? 'Enter at least one valid page to extract.' : activeMode === 'ranges' ? 'Enter valid, non-overlapping ranges.' : 'Keep at least one page in the PDF.']);
        }
        if (parts.length > limits.maxOutputs) {
            return setErrors([`Splitting is limited to ${limits.maxOutputs} output files.`]);
        }
        setResult(null);
        setProgressOpen(true);
        setStage('processing');
        process.transform(data => ({...data, mode: 'parts', parts, output_name: data.output_name?.trim() || ''}));
        process.post('/pdf/split/process', {
            preserveScroll: true,
            onSuccess: page => {
                const value = (page.props.flash as {splitResult?: SplitResult}).splitResult;
                if (value) {
                    setResult(value);
                    track('tool_completed', {tool: 'pdf_split', output_count: String(value.files.length)});
                }
            },
            onError: value => {
                collectErrors(value);
                track('tool_failed', {tool: 'pdf_split'});
            },
            onFinish: () => setStage('idle'),
        });
    };
    const resetEditor = () => {
        setSelectedPages([]);
        setUndoStack([]);
        setRedoStack([]);
        setZoomLevel(0);
        setAnnouncement('');
    };
    const keepEditing = () => {
        setProgressOpen(false);
        setResult(null);
        setErrors([]);
        if (! upload.data.file) {
            reset();

            return;
        }
        preserveOnInspect.current = true;
        inspect(upload.data.file);
    };
    const reset = () => {
        upload.reset();
        upload.setData('file', null);
        process.reset();
        process.setData({operation: '', capability: '', mode: 'extract', output_name: '', selection: '', ranges: [{from: 1, to: 1}], parts: []});
        upload.clearErrors();
        process.clearErrors();
        setInspection(null);
        setResult(null);
        setErrors([]);
        setSourceFormat(null);
        setProgressOpen(false);
        setStage('idle');
        preserveOnInspect.current = false;
        resetEditor();
        if (fileInput.current) {
            fileInput.current.value = '';
        }
    };
    const closeDialog = () => {
        if (process.processing) {
            router.cancelAll();
            setProgressOpen(false);
            setStage('idle');
            setErrors([]);

            return;
        }
        if (result) {
            reset();

            return;
        }
        setProgressOpen(false);
        setErrors([]);
    };
    const download = (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        track('download_started', {tool: 'pdf_split'});
        const url = result?.downloadAllUrl ?? result?.files[0]?.downloadUrl;
        if (url) {
            const link = document.createElement('a');
            link.href = url;
            link.rel = 'noopener';
            document.body.appendChild(link);
            link.click();
            link.remove();
        }
    };
    const openPicker = () => fileInput.current?.click();

    const changeMode = (nextMode: SplitMode) => {
        if (nextMode === activeMode || busy) {
            return;
        }
        setSelectedPages([]);
        setErrors([]);
        setUndoStack([]);
        setRedoStack([]);
        if (! inspection) {
            process.setData('mode', nextMode);

            return;
        }
        if (nextMode === 'extract') {
            const nextSelection = selection !== '' ? selection : serializePages(initialRange(inspection.pageCount)[0]);
            const pages = parsePageRange(nextSelection, inspection.pageCount);
            process.setData(data => ({...data, mode: 'extract', selection: nextSelection, parts: pages.length > 0 ? [pages] : []}));

            return;
        }
        if (nextMode === 'ranges') {
            const nextRanges = ranges.length > 0 ? ranges : [{from: 1, to: inspection.pageCount}];
            process.setData(data => ({...data, mode: 'ranges', ranges: nextRanges, parts: expandRanges(nextRanges, inspection.pageCount)}));

            return;
        }
        process.setData(data => ({...data, mode: 'every', parts: initialRange(inspection.pageCount)[0].map(page => [page])}));
    };
    const changeSelection = (nextSelection: string) => {
        const pages = inspection ? parsePageRange(nextSelection, inspection.pageCount) : [];
        setSelectedPages([]);
        setErrors([]);
        setRedoStack([]);
        process.setData(data => ({...data, selection: nextSelection, parts: pages.length > 0 ? [pages] : []}));
    };
    const changeRanges = (nextRanges: SplitRange[]) => {
        const nextParts = inspection ? expandRanges(nextRanges, inspection.pageCount) : [];
        setSelectedPages([]);
        setErrors([]);
        setRedoStack([]);
        process.setData(data => ({...data, ranges: nextRanges, parts: nextParts}));
    };
    const commitParts = (nextParts: number[][], message?: string) => {
        setUndoStack(stack => [...stack.slice(-49), parts.map(part => [...part])]);
        setRedoStack([]);
        process.setData(data => withParts(data, nextParts));
        setSelectedPages([]);
        setErrors([]);
        if (message) {
            setAnnouncement(message);
        }
    };
    const undo = () => {
        if (undoStack.length === 0) {
            return;
        }
        const previous = undoStack[undoStack.length - 1];
        setUndoStack(stack => stack.slice(0, -1));
        setRedoStack(stack => [...stack, parts.map(part => [...part])]);
        process.setData(data => withParts(data, previous));
        setSelectedPages([]);
        setErrors([]);
        setAnnouncement('Undid the last split change.');
    };
    const redo = () => {
        if (redoStack.length === 0) {
            return;
        }
        const next = redoStack[redoStack.length - 1];
        setRedoStack(stack => stack.slice(0, -1));
        setUndoStack(stack => [...stack, parts.map(part => [...part])]);
        process.setData(data => withParts(data, next));
        setSelectedPages([]);
        setErrors([]);
        setAnnouncement('Redid the split change.');
    };
    const removePages = (pagesToRemove: number[], message: string) => {
        const removeSet = new Set(pagesToRemove);
        const nextParts = parts
            .map(part => part.filter(page => ! removeSet.has(page)))
            .filter(part => part.length > 0);
        if (nextParts.length === 0) {
            setErrors(['You must keep at least one page in the PDF.']);

            return;
        }
        commitParts(nextParts, message);
    };
    const deleteSelected = () => {
        if (selectedPages.length === 0) {
            return;
        }
        removePages(selectedPages, `${selectedPages.length} ${selectedPages.length === 1 ? 'page' : 'pages'} deleted.`);
    };
    const removePage = (page: number) => {
        if (remainingPages.length <= 1) {
            setErrors(['You must keep at least one page in the PDF.']);

            return;
        }
        removePages([page], `Page ${page} deleted.`);
    };
    const toggleSelect = (page: number) => setSelectedPages(current => current.includes(page) ? current.filter(item => item !== page) : [...current, page]);
    const clearSelection = () => setSelectedPages([]);
    const toggleCut = (boundary: number) => {
        const entries = parts.flatMap((part, partIndex) => part.map((page, indexInPart) => ({page, partIndex, indexInPart})));
        const left = entries[boundary];
        const right = entries[boundary + 1];
        if (! left || ! right) {
            return;
        }
        if (left.partIndex === right.partIndex) {
            const part = parts[left.partIndex];
            const splitAt = left.indexInPart + 1;
            commitParts([
                ...parts.slice(0, left.partIndex),
                part.slice(0, splitAt),
                part.slice(splitAt),
                ...parts.slice(left.partIndex + 1),
            ], `Cut added between page ${left.page} and page ${right.page}.`);
        } else if (right.partIndex === left.partIndex + 1) {
            commitParts([
                ...parts.slice(0, left.partIndex),
                [...parts[left.partIndex], ...parts[right.partIndex]],
                ...parts.slice(right.partIndex + 1),
            ], `Cut removed between page ${left.page} and page ${right.page}.`);
        }
    };
    const splitEveryPage = () => {
        if (remainingPages.length <= 1) {
            return;
        }
        if (remainingPages.length > limits.maxOutputs) {
            setErrors([`This PDF has ${remainingPages.length} pages. Splitting every page is limited to ${limits.maxOutputs} output files.`]);

            return;
        }
        commitParts(remainingPages.map(page => [page]), 'Every page is now in its own file.');
    };
    const removeEveryCut = () => {
        if (parts.length <= 1) {
            return;
        }
        commitParts([remainingPages], 'All cuts removed.');
    };

    const submitLabel = upload.processing ? 'Uploading…' : process.processing ? 'Splitting…' : 'Split PDF';
    const canSubmit = Boolean(inspection) && remainingPages.length > 0 && parts.length > 0 && parts.length <= limits.maxOutputs && modeReady && ! busy;
    const submitButton = <button type="submit" form="split-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        title: `Your ${result.files.length === 1 ? 'PDF is' : 'files are'} ready`,
        summary: `${result.files.length} PDF${result.files.length === 1 ? '' : 's'} · ${formatFileSize(result.totalSize)}`,
        filename: result.files.length === 1 ? result.files[0].filename : null,
        size: result.files.length === 1 ? result.files[0].fileSize : result.totalSize,
        metrics: [{label: 'Files', value: String(result.files.length)}],
        files: result.files.map(file => ({id: file.id, filename: file.filename, fileSize: file.fileSize, meta: `${file.pageCount} page${file.pageCount === 1 ? '' : 's'}`, downloadUrl: file.downloadUrl})),
        downloadUrl: result.downloadAllUrl ?? result.files[0]?.downloadUrl,
        downloadLabel: result.files.length === 1 ? 'Download PDF' : 'Download all',
        downloadAllUrl: result.downloadAllUrl,
        downloadAllLabel: result.files.length === 1 ? 'Download PDF' : 'Download all',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${remainingPages.length} ${remainingPages.length === 1 ? 'page' : 'pages'} · ${parts.length} ${parts.length === 1 ? 'output' : 'outputs'}` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && ! result && stage === 'idle' && ! busy;
    const sidebar = result && dialogResult ? <ToolResultSidebar
        tool={tool}
        toolId={toolId}
        result={dialogResult}
        relatedTools={relatedTools}
        ttlMinutes={limits.ttlMinutes}
        onDownload={download}
        onKeepEditing={keepEditing}
        onNewTask={reset}
        onDeleteFiles={reset}
    /> : <ToolSidebar
        title={tool.name}
        description="Extract pages or split a PDF into separate files."
        empty={! hasUpload}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={busy || Boolean(result)}
        actions={<>
            {! hasUpload ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Choose PDF</ToolSidebarPrimaryButton>
            </> : <>
                <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result) || upload.processing}>{submitLabel}</ToolSidebarPrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={busy || Boolean(result)}><FilePlus2 aria-hidden="true" size={15}/>Replace</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={busy}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                </div>
                {inspection && <ToolSidebarFileSummary filename={`${remainingPages.length} ${remainingPages.length === 1 ? 'page' : 'pages'} · ${parts.length} ${parts.length === 1 ? 'file' : 'files'}`}>Use the scissors between pages to add or remove cuts.</ToolSidebarFileSummary>}
            </>}
        </>}
    >
        {inspection && <>
            <ToolSidebarSection title="How should this PDF be split?">
                <SplitModeTabs
                    mode={activeMode}
                    pageCount={inspection.pageCount}
                    remainingPageCount={remainingPages.length}
                    selection={selection}
                    ranges={ranges}
                    maxOutputs={limits.maxOutputs}
                    disabled={busy}
                    onModeChange={changeMode}
                    onSelectionChange={changeSelection}
                    onRangesChange={changeRanges}
                />
            </ToolSidebarSection>
            <ToolSidebarSection title="Output file name">
                <label htmlFor="split-output-name" className="sr-only">Output file name</label>
                <div className="flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                    <input
                        id="split-output-name"
                        value={process.data.output_name ?? ''}
                        onChange={event => process.setData('output_name', event.target.value)}
                        maxLength={100}
                        placeholder={fileStem(inspection?.filename)}
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400"
                    />
                    <span className="border-l px-3 py-2 text-sm text-slate-500">.pdf</span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{parts.length > 1 ? 'Each PDF uses this name with a part number and downloads together as a ZIP.' : 'Name the PDF that downloads.'}</p>
            </ToolSidebarSection>
        </>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={displayFilename}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        hasTask={hasUpload}
        summary={inspection ? `${remainingPages.length} ${remainingPages.length === 1 ? 'page' : 'pages'} · ${parts.length} ${parts.length === 1 ? 'file' : 'files'}` : undefined}
        busy={busy}
        busyLabel={submitLabel}
        detail={displayFilename}
        progress={upload.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={busy}
        primaryAction={!inspection || result ? undefined : submitButton}
        onCancel={closeDialog}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/workspace/split" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Extract pages or split a PDF into separate files."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={! hasUpload}
            formId="split-form"
            onSubmit={split}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Splitting PDF"
                steps={[{title: 'Uploading PDF'}, {title: 'Splitting pages'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${remainingPages.length} ${remainingPages.length === 1 ? 'page' : 'pages'} · ${parts.length} ${parts.length === 1 ? 'output' : 'outputs'}`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={keepEditing}
                relatedTools={relatedTools}
                onDownload={download}
                readyTitle={`Your ${result?.files.length === 1 ? 'PDF is' : 'files are'} ready`}
                errorTitle="The PDF was not split"
            />
            ) : <>
            <PdfPreviewProvider>
                {! inspection ? <div className="w-full">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatNoteFileSize(limits.maxFileSizeBytes)} · max ${limits.maxOutputs} outputs · deleted after ${limits.ttlMinutes} min`} >
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <div className="w-full" data-split-editor>
                        <SplitToolbar
                            selectedCount={selectedCount}
                            onDeleteSelected={deleteSelected}
                            onClearSelection={clearSelection}
                            onSplitEveryPage={splitEveryPage}
                            onRemoveAllCuts={removeEveryCut}
                            canSplitEveryPage={canSplitEveryPage}
                            canRemoveCuts={canRemoveCuts}
                            canUndo={undoStack.length > 0}
                            canRedo={redoStack.length > 0}
                            onUndo={undo}
                            onRedo={redo}
                            zoomLevel={zoomLevel}
                            onZoomOut={() => setZoomLevel(level => Math.max(0, level - 1))}
                            onZoomIn={() => setZoomLevel(level => Math.min(maxSplitZoom, level + 1))}
                            disabled={busy}
                        />
                        {parts.length === 0 ? <div className="mx-auto max-w-xl rounded-xl border border-dashed border-slate-300 bg-(--surface)/70 p-10 text-center text-sm text-slate-500">
                            {activeMode === 'extract' ? 'Enter pages to extract in the sidebar to preview them here.' : 'Enter at least one valid range in the sidebar to preview parts here.'}
                        </div> : <SplitPageEditor
                            file={upload.data.file}
                            parts={parts}
                            selectedPages={selectedPages}
                            disabled={busy}
                            cardWidth={cardWidth}
                            onSelect={toggleSelect}
                            onRemove={removePage}
                            onToggleCut={toggleCut}
                        />}
                        <div className="mt-6 flex flex-col items-center gap-3">
                            <button type="submit" form="split-form" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </div>
                        {errors.length > 0 && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc space-y-1 pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                        <p aria-live="polite" className="sr-only">{announcement}</p>
                    </div>}
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
