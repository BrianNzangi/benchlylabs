import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {Link, router, useForm} from '@inertiajs/react';
import {Plus, RotateCcw, RotateCw} from '@/components/icons';
import {Progress, ProgressLabel, ProgressValue} from '@/components/ui/progress';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileDropZone} from '@/components/tools/file-drop-zone';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {MergeFileGrid} from '@/components/tools/pdf/merge-file-grid';
import {MergePagesView} from '@/components/tools/pdf/merge-pages-view';
import {MergeToolbar} from '@/components/tools/pdf/merge-toolbar';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolSidebar, ToolSidebarFileSummary, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize, formatNoteFileSize} from '@/lib/format-file-size';
import {useToolPersistence} from '@/lib/tool-persistence';
import {track} from '@/lib/analytics';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, MergeLimits, MergeResult, Seo, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: MergeLimits; fileActionManifest: FileActionManifest; flash?: {mergeResult?: MergeResult | null}};

const sortOptions = [
    {value: 'name-asc', label: 'Name (A–Z)'},
    {value: 'name-desc', label: 'Name (Z–A)'},
    {value: 'size-asc', label: 'Size (smallest first)'},
    {value: 'size-desc', label: 'Size (largest first)'},
] as const;

type SortValue = typeof sortOptions[number]['value'];
type View = 'files' | 'pages';
type MergeProcess = {files: File[]; output_name: string};
const toolId = 'merge-pdf';
const zoomWidths = [148, 188, 236, 296, 368, 456] as const;
const maxZoom = zoomWidths.length - 1;

export default function Merge({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const form = useForm<MergeProcess>({files: [], output_name: 'merged'});
    const [clientError, setClientError] = useState('');
    const [serverErrors, setServerErrors] = useState<string[]>([]);
    const [result, setResult] = useState<MergeResult | null>(flash?.mergeResult ?? null);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'merging'>('idle');
    const [progressOpen, setProgressOpen] = useState(false);
    const [view, setView] = useState<View>('files');
    const [sortMode, setSortMode] = useState<SortValue | ''>('');
    const [sortOpen, setSortOpen] = useState(false);
    const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
    const [zoomLevel, setZoomLevel] = useState(0);
    const [undoStack, setUndoStack] = useState<File[][]>([]);
    const [redoStack, setRedoStack] = useState<File[][]>([]);
    const [announcement, setAnnouncement] = useState('');
    const fileInput = useRef<HTMLInputElement>(null);
    const files = form.data.files;
    const total = files.reduce((sum, file) => sum + file.size, 0);
    const canMerge = files.length >= limits.minFiles && !form.processing;
    const interstitialVisible = !result && files.length > 0 && stage === 'idle' && !form.processing;
    const cardWidth = zoomWidths[Math.min(maxZoom, Math.max(0, zoomLevel))];

    useToolPersistence<{files: File[]; view: View; sortMode: SortValue | ''; result: MergeResult | null; outputName?: string; zoomLevel?: number}>({
        storageKey: 'tool:merge',
        ttlMinutes: limits.ttlMinutes,
        expiresAt: result?.expiresAt ?? null,
        snapshot: files.length > 0 || result ? {files, view, sortMode, result, outputName: form.data.output_name, zoomLevel} : null,
        restore: snapshot => {
            form.setData('files', snapshot.files);
            form.setData('output_name', snapshot.outputName ?? 'merged');
            setView(snapshot.view);
            setSortMode(snapshot.sortMode);
            setZoomLevel(snapshot.zoomLevel ?? 0);
            setResult(snapshot.result);
            setProgressOpen(Boolean(snapshot.result));
        },
    });

    useEffect(() => track('tool_viewed', {tool: 'pdf_merge'}), []);
    useEffect(() => { const value = flash?.mergeResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.mergeResult]);
    useEffect(() => { if (files.length === 0 && view === 'pages') setView('files'); }, [files.length, view]);

    const clearFeedback = () => { setClientError(''); setServerErrors([]); form.clearErrors(); };
    const commitFiles = (next: File[], message?: string) => {
        setUndoStack(stack => [...stack.slice(-49), files]);
        setRedoStack([]);
        form.setData('files', next);
        setSortMode('');
        setSelectedIndices([]);
        if (message) {
            setAnnouncement(message);
        }
    };
    const addFiles = (incoming: File[]) => {
        if (incoming.length === 0) {
            return;
        }

        clearFeedback();
        setResult(null);
        const next = [...files, ...incoming];
        const invalid = incoming.find(file => file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'));
        if (invalid) return setClientError('Please select PDF files only.');
        if (incoming.some(file => file.size > limits.maxFileSizeBytes)) return setClientError(`Each PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`);
        if (next.length > limits.maxFiles) return setClientError(`You can merge up to ${limits.maxFiles} PDFs at once.`);
        if (next.reduce((sum, file) => sum + file.size, 0) > limits.maxOperationSizeBytes) return setClientError(`The combined size must not exceed ${formatFileSize(limits.maxOperationSizeBytes)}.`);
        commitFiles(next, `${incoming.length} ${incoming.length === 1 ? 'file' : 'files'} added to the merge order.`);
    };
    const move = (from: number, to: number) => {
        if (from === to || from < 0 || to < 0 || from >= files.length || to >= files.length) {
            return;
        }

        const next = [...files];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        commitFiles(next, `Moved ${item.name} to position ${to + 1} of ${next.length}.`);
    };
    const removeFile = (index: number) => {
        const removed = files[index];
        clearFeedback();
        commitFiles(files.filter((_, position) => position !== index), `${removed?.name ?? 'File'} removed from the merge order.`);
    };
    const applySort = (mode: SortValue) => {
        clearFeedback();
        const next = [...files].sort((first, second) => {
            if (mode === 'name-asc') return first.name.localeCompare(second.name, undefined, {numeric: true, sensitivity: 'base'});
            if (mode === 'name-desc') return second.name.localeCompare(first.name, undefined, {numeric: true, sensitivity: 'base'});
            if (mode === 'size-asc') return first.size - second.size;

            return second.size - first.size;
        });
        commitFiles(next, `Files sorted by ${sortOptions.find(option => option.value === mode)?.label ?? mode}.`);
        setSortMode(mode);
    };
    const toggleSelection = (index: number) => setSelectedIndices(current => current.includes(index) ? current.filter(selected => selected !== index) : [...current, index]);
    const duplicateSelected = () => {
        if (selectedIndices.length === 0) {
            return;
        }

        clearFeedback();
        setResult(null);
        const indices = [...new Set(selectedIndices)].sort((first, second) => first - second);
        if (files.length + indices.length > limits.maxFiles) {
            setClientError(`You can merge up to ${limits.maxFiles} PDFs at once.`);
            return;
        }

        const next = [...files];
        [...indices].reverse().forEach(index => {
            const original = files[index];
            if (original) {
                next.splice(index + 1, 0, new File([original], original.name, {type: original.type, lastModified: original.lastModified}));
            }
        });
        commitFiles(next, `${indices.length} ${indices.length === 1 ? 'document' : 'documents'} duplicated.`);
    };
    const deleteSelected = () => {
        if (selectedIndices.length === 0) {
            return;
        }

        clearFeedback();
        setResult(null);
        const removeSet = new Set(selectedIndices);
        const removedCount = removeSet.size;
        commitFiles(files.filter((_, index) => !removeSet.has(index)), `${removedCount} ${removedCount === 1 ? 'document' : 'documents'} removed.`);
    };
    const undo = () => {
        if (undoStack.length === 0) {
            return;
        }

        clearFeedback();
        setResult(null);
        const previous = undoStack[undoStack.length - 1];
        setUndoStack(stack => stack.slice(0, -1));
        setRedoStack(stack => [...stack, files]);
        form.setData('files', previous);
        setSortMode('');
        setSelectedIndices([]);
        setAnnouncement('Undid the last document change.');
    };
    const redo = () => {
        if (redoStack.length === 0) {
            return;
        }

        clearFeedback();
        setResult(null);
        const next = redoStack[redoStack.length - 1];
        setRedoStack(stack => stack.slice(0, -1));
        setUndoStack(stack => [...stack, files]);
        form.setData('files', next);
        setSortMode('');
        setSelectedIndices([]);
        setAnnouncement('Redid the document change.');
    };
    const submit = (event: FormEvent) => {
        event.preventDefault();
        clearFeedback();
        setResult(null);
        if (files.length < limits.minFiles) return setClientError(`Choose at least ${limits.minFiles} PDFs.`);
        setProgressOpen(true);
        setStage('uploading');
        track('tool_started', {tool: 'pdf_merge', file_count: String(files.length)});
        form.post('/pdf/merge', {forceFormData: true, preserveScroll: true, onStart: () => setStage('uploading'), onProgress: progress => { if ((progress?.percentage ?? 0) >= 100) setStage('merging'); }, onSuccess: page => { const value = (page.props.flash as {mergeResult?: MergeResult})?.mergeResult; if (value) { setResult(value); track('tool_completed', {tool: 'pdf_merge', file_count: String(value.pageCount), page_count: String(value.pageCount)}); } else { setServerErrors(['The server completed the request but did not return a merged PDF. Please try again.']); } }, onError: errors => { const messages = Object.values(errors).filter((message): message is string => typeof message === 'string'); setServerErrors(messages.length ? Array.from(new Set(messages)) : ['We could not merge these PDFs. Please try again.']); track('tool_failed', {tool: 'pdf_merge', failure_category: 'validation_or_processing'}); }, onFinish: () => setStage('idle')});
    };
    const reset = () => { form.reset(); form.setData('files', []); form.clearErrors(); clearFeedback(); setResult(null); setStage('idle'); setProgressOpen(false); setView('files'); setSortMode(''); setSelectedIndices([]); setZoomLevel(0); setUndoStack([]); setRedoStack([]); setSortOpen(false); setAnnouncement(''); window.requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-merge-upload]')?.focus()); };
    const closeProgress = () => {
        if (form.processing) {
            router.cancelAll();
            setProgressOpen(false);
            setStage('idle');

            return;
        }

        if (result) {
            reset();

            return;
        }

        setProgressOpen(false);
    };
    const downloadMerged = (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        track('download_started', {tool: 'pdf_merge'});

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

    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(result.fileSize)}`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download merged PDF',
        expiresAt: result.expiresAt,
    } : null;

    const submitLabel = stage === 'merging' ? 'Merging PDFs…' : stage === 'uploading' ? 'Uploading PDFs…' : 'Merge PDFs';
    const submitButton = <button type="submit" form="merge-form" disabled={!canMerge} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const sidebar = result && dialogResult ? <ToolResultSidebar
        tool={tool}
        toolId={toolId}
        result={dialogResult}
        relatedTools={relatedTools}
        ttlMinutes={limits.ttlMinutes}
        onDownload={downloadMerged}
        onKeepEditing={() => { setProgressOpen(false); setResult(null); }}
        onNewTask={reset}
        onDeleteFiles={reset}
    /> : <ToolSidebar
        title={tool.name}
        empty={files.length === 0}
        emptyTitle="Add two files to start"
        emptyDescription={`Merge PDF works on PDF files. Add at least ${limits.minFiles} to begin. Your settings appear here once a file is in.`}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={form.processing || Boolean(result)}
        actions={<>
            {files.length === 0
                ? <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={form.processing}>Add PDF files</ToolSidebarPrimaryButton>
                : <ToolSidebarPrimaryButton type="submit" disabled={!canMerge || Boolean(result)}>{submitLabel}</ToolSidebarPrimaryButton>}
            
            {files.length > 0 && <>
                <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={form.processing || Boolean(result)}><Plus aria-hidden="true" size={15}/>Add files</ToolSidebarSecondaryButton>
                <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={form.processing}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                <ToolSidebarFileSummary filename={`${files.length} ${files.length === 1 ? 'file' : 'files'} · ${formatFileSize(total)}`}>Drag the cards in the workspace to change the order.</ToolSidebarFileSummary>
            </>}
        </>}
    >
        {files.length > 0 && <>
            <ToolSidebarSection title="Output file name">
                <label htmlFor="merge-output-name" className="sr-only">Output file name</label>
                <div className="flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                    <input
                        id="merge-output-name"
                        value={form.data.output_name}
                        onChange={event => form.setData('output_name', event.target.value)}
                        maxLength={100}
                        placeholder="merged"
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400"
                    />
                    <span className="border-l px-3 py-2 text-sm text-slate-500">.pdf</span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">Name the merged PDF that downloads.</p>
            </ToolSidebarSection>
            <ToolSidebarSection title="More actions">
                <Link href="/pdf/rotate" className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><RotateCw aria-hidden="true" size={15}/>Rotate pages in a PDF</Link>
            </ToolSidebarSection>
        </>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        emptyTitle="Add two files to start"
        emptySummary={`Takes PDF · add ${limits.minFiles} or more`}
        hasTask={files.length > 0}
        summary={files.length > 0 ? `${files.length} ${files.length === 1 ? 'file' : 'files'} · ${formatFileSize(total)}` : undefined}
        busy={form.processing}
        busyLabel={submitLabel}
        detail={files[0]?.name}
        progress={form.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={form.processing}
        primaryAction={files.length === 0 || result ? undefined : submitButton}
        onCancel={closeProgress}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/merge" acceptedFormats={['pdf']} toolId="merge-pdf" onClaim={file => addFiles([file])}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const incoming = Array.from(event.target.files ?? []); event.target.value = ''; addFiles(incoming); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Combine PDFs in the exact order you choose."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={files.length === 0}
            formId="merge-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Merging PDFs"
                steps={[{title: 'Uploading PDFs'}, {title: 'Merging and verifying'}, {title: 'Ready to download'}]}
                stage={stage === 'merging' ? 'processing' : stage}
                progress={form.progress?.percentage ?? null}
                summary={`${files.length} ${files.length === 1 ? 'PDF' : 'PDFs'} · ${formatFileSize(total)}`}
                items={files.map(file => ({name: file.name, meta: formatFileSize(file.size)}))}
                result={dialogResult}
                errors={serverErrors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeProgress}
                onKeepEditing={() => { setProgressOpen(false); setResult(null); }}
                relatedTools={relatedTools}
                onDownload={downloadMerged}
                actions={<FileWorkflowActions file={null} sourceFormat={null} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Merge more PDFs" onStartAgain={reset}/>}
                readyTitle="Your merged PDF is ready"
                errorTitle="The PDFs were not merged"
            />
            ) : <>
            <PdfPreviewProvider>
                <div
                    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }}
                    onDrop={event => {
                        if (event.dataTransfer.files.length === 0 || form.processing) return;
                        event.preventDefault();
                        addFiles(Array.from(event.dataTransfer.files));
                    }}
                >
                        {files.length === 0 ? <div data-merge-upload tabIndex={-1} className="w-full outline-none">
                            <FileDropZone variant="hero" onFiles={addFiles} accept="application/pdf,.pdf" multiple disabled={form.processing} notes={['PDF only', `up to ${limits.maxFiles} files`, `${formatNoteFileSize(limits.maxFileSizeBytes)} each`, `deleted after ${limits.ttlMinutes} min`]} aria-label="Upload PDF files"/>
                        </div> : <>
                            <MergeToolbar
                                selectedCount={selectedIndices.length}
                                onDuplicate={duplicateSelected}
                                onDeleteSelected={deleteSelected}
                                onClearSelection={() => setSelectedIndices([])}
                                view={view}
                                onViewChange={value => { setView(value); setSelectedIndices([]); }}
                                sortMode={sortMode}
                                sortOpen={sortOpen}
                                onSortOpenChange={setSortOpen}
                                onSort={applySort}
                                canUndo={undoStack.length > 0}
                                canRedo={redoStack.length > 0}
                                onUndo={undo}
                                onRedo={redo}
                                zoomLevel={zoomLevel}
                                onZoomOut={() => setZoomLevel(level => Math.max(0, level - 1))}
                                onZoomIn={() => setZoomLevel(level => Math.min(maxZoom, level + 1))}
                                disabled={form.processing}
                            />
                            {view === 'pages' ? <MergePagesView files={files} zoomLevel={zoomLevel}/> : <MergeFileGrid
                                files={files}
                                disabled={form.processing}
                                maxFiles={limits.maxFiles}
                                maxFileSizeBytes={limits.maxFileSizeBytes}
                                selectedIndices={selectedIndices}
                                cardWidth={cardWidth}
                                onSelect={toggleSelection}
                                onAdd={openPicker}
                                onMove={move}
                                onRemove={removeFile}
                            />}
                        </>}

                        {(clientError || serverErrors.length > 0) && <div aria-live="assertive" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><p className="font-semibold">The PDFs were not merged.</p>{clientError && <p className="mt-1">{clientError}</p>}{serverErrors.length > 0 && <ul className="mt-1 list-disc space-y-1 pl-5">{serverErrors.map(message => <li key={message}>{message}</li>)}</ul>}</div>}
                        {stage === 'uploading' && form.progress && <Progress value={form.progress.percentage ?? 0} className="mt-4 w-full"><ProgressLabel>Upload progress</ProgressLabel><ProgressValue/></Progress>}
                        {form.processing && stage === 'merging' && <p role="status" aria-live="polite" className="mt-4 text-center text-sm font-semibold text-slate-600">Merging your PDFs…</p>}

                        <div className="mt-6 flex flex-col items-center gap-3">
                            <button type="submit" form="merge-form" disabled={!canMerge} className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </div>
                <p aria-live="polite" className="sr-only">{announcement}</p>
                </div>
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
