import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, Info, RotateCcw, X} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PageNumbersPagesView} from '@/components/tools/pdf/page-numbers-pages-view';
import {maxPageNumbersZoom, PageNumbersToolbar} from '@/components/tools/pdf/page-numbers-toolbar';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolField, ToolSelectField, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolSidebar, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {useSingleFileToolPersistence} from '@/lib/tool-persistence';
import {formatFileSize, formatNoteFileSize} from '@/lib/format-file-size';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import {parsePageRange} from '@/lib/page-range';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, PageNumbersInspection, PageNumbersLimits, PageNumbersResult, Seo, Tool} from '@/types';

type Scope = 'all' | 'selected';
type Position = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
type NumberFormat = 'number' | 'page-number' | 'number-of-total' | 'page-number-of-total';
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: PageNumbersLimits; fileActionManifest: FileActionManifest; flash?: {pageNumbersInspection?: PageNumbersInspection | null; pageNumbersResult?: PageNumbersResult | null}};
type PageNumbersProcess = {operation: string; capability: string; scope: Scope; selection: string; starting_number: number; format: NumberFormat; position: Position; font_size: number; output_name: string};
type SelectionSnapshot = {scope: Scope; selection: string};
const toolId = 'pdf-page-numbers';

const positions: Array<{value: Position; label: string; short: string; area: string}> = [
    {value: 'top-left', label: 'Top left', short: 'TL', area: 'items-start justify-start'},
    {value: 'top-center', label: 'Top center', short: 'TC', area: 'items-start justify-center'},
    {value: 'top-right', label: 'Top right', short: 'TR', area: 'items-start justify-end'},
    {value: 'bottom-left', label: 'Bottom left', short: 'BL', area: 'items-end justify-start'},
    {value: 'bottom-center', label: 'Bottom center', short: 'BC', area: 'items-end justify-center'},
    {value: 'bottom-right', label: 'Bottom right', short: 'BR', area: 'items-end justify-end'},
];
const formats: Array<{value: NumberFormat; label: string}> = [
    {value: 'number', label: '1'}, {value: 'page-number', label: 'Page 1'}, {value: 'number-of-total', label: '1 of N'}, {value: 'page-number-of-total', label: 'Page 1 of N'},
];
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

export default function PageNumbers({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<PageNumbersProcess>({operation: '', capability: '', scope: 'all', selection: '', starting_number: 1, format: 'number', position: 'bottom-center', font_size: 10, output_name: 'numbered'});
    const [inspection, setInspection] = useState<PageNumbersInspection | null>(flash?.pageNumbersInspection ?? null);
    const [result, setResult] = useState<PageNumbersResult | null>(flash?.pageNumbersResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [undoStack, setUndoStack] = useState<SelectionSnapshot[]>([]);
    const [redoStack, setRedoStack] = useState<SelectionSnapshot[]>([]);
    const [zoomLevel, setZoomLevel] = useState(0);
    const [selectionHintDismissed, setSelectionHintDismissed] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const pageCount = inspection?.pageCount ?? 0;
    const selectedPages = useMemo(() => inspection && process.data.scope === 'selected' ? parsePageRange(process.data.selection, pageCount) : [], [inspection, pageCount, process.data.scope, process.data.selection]);
    const numberedPages = useMemo(() => process.data.scope === 'all' ? Array.from({length: pageCount}, (_, index) => index + 1) : selectedPages, [pageCount, process.data.scope, selectedPages]);
    const numberedCount = inspection ? numberedPages.length : 0;
    const labels = useMemo(() => {
        const next: Record<number, string> = {};
        const total = numberedCount;
        numberedPages.forEach((page, index) => {
            const number = process.data.starting_number + index;
            next[page] = process.data.format === 'page-number'
                ? `Page ${number}`
                : process.data.format === 'number-of-total'
                    ? `${number} of ${total}`
                    : process.data.format === 'page-number-of-total'
                        ? `Page ${number} of ${total}`
                        : String(number);
        });

        return next;
    }, [numberedCount, numberedPages, process.data.format, process.data.starting_number]);

    useSingleFileToolPersistence({
        storageKey: 'tool:page-numbers',
        ttlMinutes: limits.ttlMinutes,
        upload, process, inspection, setInspection, result, setResult, setProgressOpen, sourceFormat, setSourceFormat,
    });

    useEffect(() => track('tool_viewed', {tool: 'pdf-page-numbers'}), []);
    useEffect(() => {
        const value = flash?.pageNumbersInspection;
        if (value) {
            setInspection(value);
            setSelectionHintDismissed(false);
            process.setData(data => ({...data, operation: value.operation, capability: value.capability, scope: data.scope ?? 'all', selection: data.selection ?? '', output_name: data.output_name || 'numbered'}));
        }
    }, [flash?.pageNumbersInspection]);
    useEffect(() => { const value = flash?.pageNumbersResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.pageNumbersResult]);

    const collectErrors = (values: Record<string, string>) => setErrors(Array.from(new Set(Object.values(values).filter((value): value is string => typeof value === 'string'))));
    const resetEditor = () => {
        setUndoStack([]);
        setRedoStack([]);
        setZoomLevel(0);
    };
    const choose = (files: File[], format = 'pdf') => {
        const file = files[0];
        setErrors([]);
        setInspection(null);
        setResult(null);
        upload.setData('file', null);
        process.reset();
        setSourceFormat(null);
        resetEditor();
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
        setSelectionHintDismissed(false);
        inspect(file);
    };
    const inspect = (file: File) => {
        setErrors([]);
        track('tool_started', {tool: 'pdf-page-numbers'});
        upload.transform(data => ({...data, file}));
        upload.post('/pdf/page-numbers/inspect', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: scrollToToolbar,
            onError: value => {
                collectErrors(value);
                track('tool_failed', {tool: 'pdf-page-numbers'});
            },
        });
    };
    const submit = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        if (process.data.scope === 'selected' && ! selectedPages.length) {
            return setErrors(['Enter page numbers or ranges such as 1, 3-5, 8.']);
        }
        if (process.data.starting_number < 1 || process.data.starting_number > 999999) {
            return setErrors(['Enter a valid starting page number.']);
        }
        setProgressOpen(true);
        setStage('processing');
        process.post('/pdf/page-numbers/process', {
            preserveScroll: true,
            onSuccess: page => {
                const value = (page.props.flash as {pageNumbersResult?: PageNumbersResult}).pageNumbersResult;
                if (value) {
                    setResult(value);
                    track('tool_completed', {tool: 'pdf-page-numbers', page_count: String(value.pageCount), numbered_page_count: String(value.numberedPageCount), position: value.position, format: value.format, duration: String(value.durationMilliseconds)});
                }
            },
            onError: values => {
                collectErrors(values);
                track('tool_failed', {tool: 'pdf-page-numbers'});
            },
            onFinish: () => setStage('idle'),
        });
    };
    const reset = () => {
        upload.reset();
        process.reset();
        upload.clearErrors();
        process.clearErrors();
        upload.setData('file', null);
        process.setData({operation: '', capability: '', scope: 'all', selection: '', starting_number: 1, format: 'number', position: 'bottom-center', font_size: 10, output_name: 'numbered'});
        setInspection(null);
        setResult(null);
        setErrors([]);
        setSourceFormat(null);
        setProgressOpen(false);
        setStage('idle');
        setSelectionHintDismissed(false);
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
            setResult(null);
            if (upload.data.file) {
                inspect(upload.data.file);
            } else {
                reset();
            }

            return;
        }
        if (result) {
            reset();

            return;
        }
        setProgressOpen(false);
        setErrors([]);
    };
    const keepEditing = () => {
        setProgressOpen(false);
        setResult(null);
        setErrors([]);
        if (! upload.data.file) {
            reset();

            return;
        }
        inspect(upload.data.file);
    };
    const download = (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        track('download_started', {tool: 'pdf-page-numbers'});
        if (result) {
            const link = document.createElement('a');
            link.href = result.downloadUrl;
            link.rel = 'noopener';
            document.body.appendChild(link);
            link.click();
            link.remove();
        }
    };
    const openPicker = () => fileInput.current?.click();

    const currentSnapshot = (): SelectionSnapshot => ({scope: process.data.scope, selection: process.data.selection});
    const commitSelection = (nextScope: Scope, nextSelection: string) => {
        setUndoStack(stack => [...stack.slice(-49), currentSnapshot()]);
        setRedoStack([]);
        process.setData(data => ({...data, scope: nextScope, selection: nextSelection}));
    };
    const togglePage = (page: number) => {
        const current = process.data.scope === 'selected' ? selectedPages : [];
        const next = current.includes(page) ? current.filter(item => item !== page) : [...current, page];
        commitSelection(next.length > 0 ? 'selected' : 'all', next.length > 0 ? serializePages(next) : '');
    };
    const selectAll = () => commitSelection('selected', serializePages(Array.from({length: pageCount}, (_, index) => index + 1)));
    const clearSelection = () => commitSelection('all', '');
    const undo = () => {
        if (undoStack.length === 0) {
            return;
        }
        const previous = undoStack[undoStack.length - 1];
        setUndoStack(stack => stack.slice(0, -1));
        setRedoStack(stack => [...stack, currentSnapshot()]);
        process.setData(data => ({...data, ...previous}));
    };
    const redo = () => {
        if (redoStack.length === 0) {
            return;
        }
        const next = redoStack[redoStack.length - 1];
        setRedoStack(stack => stack.slice(0, -1));
        setUndoStack(stack => [...stack, currentSnapshot()]);
        process.setData(data => ({...data, ...next}));
    };

    const hasUpload = Boolean(upload.data.file || inspection);
    const busy = upload.processing || process.processing;
    const canSubmit = Boolean(inspection) && ! busy && numberedCount > 0;
    const submitLabel = upload.processing ? 'Uploading…' : process.processing ? 'Adding numbers…' : 'Add Page Numbers';
    const submitButton = <button type="submit" form="page-numbers-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${result.numberedPageCount} numbered`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Numbered', value: String(result.numberedPageCount)}, {label: 'Starts at', value: String(result.startingNumber)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: `Download ${result.filename}`,
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${numberedCount} numbered` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && ! result && stage === 'idle' && ! busy;
    const position = positions.find(item => item.value === process.data.position) ?? positions[4];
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
        description="Add page numbers to your PDF and choose where they appear."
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
            </>}
        </>}
    >
        {inspection && <>
            <ToolSidebarSection title="Output file name">
                <label htmlFor="page-numbers-output-name" className="sr-only">Output file name</label>
                <div className="flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                    <input
                        id="page-numbers-output-name"
                        value={process.data.output_name ?? 'numbered'}
                        onChange={event => process.setData('output_name', event.target.value)}
                        maxLength={100}
                        placeholder="numbered"
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400"
                    />
                    <span className="border-l px-3 py-2 text-sm text-slate-500">.pdf</span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">Name the numbered PDF that downloads.</p>
            </ToolSidebarSection>
            <ToolSidebarSection title="Pages">
                <ToolSummaryLine>{numberedCount} {numberedCount === 1 ? 'page' : 'pages'} will be numbered, starting at {process.data.starting_number}.</ToolSummaryLine>
            </ToolSidebarSection>
            <ToolSidebarSection title="Position">
                <ToolSelectField
                    label="Position"
                    id="number-position"
                    value={process.data.position}
                    onValueChange={value => process.setData('position', value as Position)}
                    options={positions.map(item => ({value: item.value, label: item.label}))}
                    hideLabel
                />
            </ToolSidebarSection>
            <ToolSidebarSection title="Number format">
                <ToolSelectField
                    label="Number format"
                    id="number-format"
                    value={process.data.format}
                    onValueChange={value => process.setData('format', value as NumberFormat)}
                    options={formats}
                    hideLabel
                />
                <div className="mt-3 grid grid-cols-2 gap-3">
                    <ToolField label="Start at" htmlFor="starting-number">
                        <input id="starting-number" type="number" min="1" max="999999" value={process.data.starting_number} onChange={event => process.setData('starting_number', Number(event.target.value))} className="w-full rounded-lg border px-3 py-2"/>
                    </ToolField>
                    <ToolSelectField label="Font size" id="font-size" value={String(process.data.font_size)} onValueChange={value => process.setData('font_size', Number(value))} options={limits.fontSizes.map(size => ({value: String(size), label: `${size} pt`}))}/>
                </div>
            </ToolSidebarSection>
        </>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        emptyTitle="Add a PDF to start"
        emptySummary="Takes PDF · add one file"
        hasTask={hasUpload}
        summary={inspection ? `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'}${numberedCount > 0 ? ` · ${numberedCount} numbered` : ''}` : undefined}
        busy={busy}
        busyLabel={submitLabel}
        detail={inspection?.filename}
        progress={upload.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={busy}
        primaryAction={!inspection || result ? undefined : submitButton}
        onCancel={closeDialog}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/page-numbers" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Add page numbers to your PDF and choose where they appear. Numbers stay selectable."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={! hasUpload}
            formId="page-numbers-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Adding page numbers"
                steps={[{title: 'Uploading PDF'}, {title: 'Adding numbers'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={keepEditing}
                relatedTools={relatedTools}
                onDownload={download}
                actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Number another PDF" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle="Your numbered PDF is ready"
                errorTitle="Page numbers were not added"
            />
            ) : <>
            <PdfPreviewProvider>
                {! inspection ? <div className="w-full">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatNoteFileSize(limits.maxFileSizeBytes)} · deleted after ${limits.ttlMinutes} min`} >
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <div className="w-full" data-page-numbers-editor>
                        <PageNumbersToolbar
                            selectedCount={selectedPages.length}
                            totalPages={pageCount}
                            allSelected={pageCount > 0 && selectedPages.length === pageCount}
                            onSelectAll={selectAll}
                            onClearSelection={clearSelection}
                            canUndo={undoStack.length > 0}
                            canRedo={redoStack.length > 0}
                            onUndo={undo}
                            onRedo={redo}
                            zoomLevel={zoomLevel}
                            onZoomOut={() => setZoomLevel(level => Math.max(0, level - 1))}
                            onZoomIn={() => setZoomLevel(level => Math.min(maxPageNumbersZoom, level + 1))}
                            disabled={busy}
                        />
                        {! selectionHintDismissed && <div role="status" className="mx-auto mb-4 flex max-w-3xl items-start gap-2.5 rounded-xl border border-brand-secondary/30 bg-brand-soft px-3.5 py-2.5 text-xs leading-5 text-brand-ink sm:text-sm">
                            <Info aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-brand-secondary"/>
                            <p className="min-w-0 flex-1">Select pages in the workspace to number only those pages, or leave none selected to number all pages.</p>
                            <button
                                type="button"
                                onClick={() => setSelectionHintDismissed(true)}
                                aria-label="Dismiss page selection hint"
                                title="Dismiss"
                                className="grid size-7 shrink-0 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-white/70 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                            >
                                <X aria-hidden="true" size={15} strokeWidth={2}/>
                            </button>
                        </div>}
                        <PageNumbersPagesView
                            file={upload.data.file}
                            pageCount={inspection.pageCount}
                            selectedPages={selectedPages}
                            labels={labels}
                            showSkipped={process.data.scope === 'selected'}
                            positionArea={position.area}
                            fontSize={process.data.font_size}
                            zoomLevel={zoomLevel}
                            disabled={busy}
                            onSelect={togglePage}
                        />
                        <div className="mt-6 flex flex-col items-center gap-3">
                            <button type="submit" form="page-numbers-form" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </div>
                        {errors.length > 0 && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc space-y-1 pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div>}
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
