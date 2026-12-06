import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {useForm} from '@inertiajs/react';
import {ArrowDownUp, ChevronDown, LayoutGrid, Layers, Plus, RotateCw, Trash2} from '@/components/icons';
import {Progress, ProgressLabel, ProgressValue} from '@/components/ui/progress';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileDropZone} from '@/components/tools/file-drop-zone';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {MergeFileGrid} from '@/components/tools/pdf/merge-file-grid';
import {MergePagesView} from '@/components/tools/pdf/merge-pages-view';
import {MergeSupportingContent} from '@/components/tools/pdf/merge-supporting-content';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolSegmentedControl, ToolToolbarButton, ToolToolbarDivider, ToolToolbarStat} from '@/components/tools/tool-toolbar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize} from '@/lib/format-file-size';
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
const toolId = 'merge-pdf';

export default function Merge({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const form = useForm<{files: File[]}>({files: []});
    const [clientError, setClientError] = useState('');
    const [serverErrors, setServerErrors] = useState<string[]>([]);
    const [result, setResult] = useState<MergeResult | null>(flash?.mergeResult ?? null);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'merging'>('idle');
    const [progressOpen, setProgressOpen] = useState(false);
    const [view, setView] = useState<View>('files');
    const [sortOpen, setSortOpen] = useState(false);
    const [addMenuOpen, setAddMenuOpen] = useState(false);
    const [announcement, setAnnouncement] = useState('');
    const fileInput = useRef<HTMLInputElement>(null);
    const files = form.data.files;
    const total = files.reduce((sum, file) => sum + file.size, 0);
    const canMerge = files.length >= limits.minFiles && !form.processing;
    const interstitialVisible = !result && files.length > 0 && stage === 'idle' && !form.processing;

    useEffect(() => track('tool_viewed', {tool: 'pdf_merge'}), []);
    useEffect(() => { const value = flash?.mergeResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.mergeResult]);
    useEffect(() => { if (files.length === 0 && view === 'pages') setView('files'); }, [files.length, view]);

    const clearFeedback = () => { setClientError(''); setServerErrors([]); form.clearErrors(); };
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
        form.setData('files', next);
        setAnnouncement(`${incoming.length} ${incoming.length === 1 ? 'file' : 'files'} added to the merge order.`);
    };
    const move = (from: number, to: number) => {
        if (from === to || from < 0 || to < 0 || from >= files.length || to >= files.length) {
            return;
        }

        const next = [...files];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        form.setData('files', next);
        setAnnouncement(`Moved ${item.name} to position ${to + 1} of ${next.length}.`);
    };
    const removeFile = (index: number) => {
        const removed = files[index];
        clearFeedback();
        form.setData('files', files.filter((_, position) => position !== index));
        setAnnouncement(`${removed?.name ?? 'File'} removed from the merge order.`);
    };
    const clearFiles = () => {
        clearFeedback();
        setResult(null);
        setView('files');
        form.setData('files', []);
        setAnnouncement('All files removed.');
    };
    const applySort = (mode: SortValue) => {
        clearFeedback();
        const next = [...files].sort((first, second) => {
            if (mode === 'name-asc') return first.name.localeCompare(second.name, undefined, {numeric: true, sensitivity: 'base'});
            if (mode === 'name-desc') return second.name.localeCompare(first.name, undefined, {numeric: true, sensitivity: 'base'});
            if (mode === 'size-asc') return first.size - second.size;

            return second.size - first.size;
        });
        form.setData('files', next);
        setAnnouncement(`Files sorted by ${sortOptions.find(option => option.value === mode)?.label ?? mode}.`);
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
    const reset = () => { form.reset(); form.setData('files', []); form.clearErrors(); clearFeedback(); setResult(null); setStage('idle'); setProgressOpen(false); setView('files'); setAnnouncement(''); window.requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-merge-upload]')?.focus()); };
    const closeProgress = () => {
        if (form.processing) {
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

    return <AppLayout showHeader={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/merge" acceptedFormats={['pdf']} toolId="merge-pdf" onClaim={file => addFiles([file])}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const incoming = Array.from(event.target.files ?? []); event.target.value = ''; addFiles(incoming); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Combine PDFs in the exact order you choose."
            ads={ads}
            actions={result ? undefined : submitButton}
            toolbar={result ? undefined : <>
                <ToolSegmentedControl label="File view" value={view} onChange={value => setView(value as View)} options={[
                    {value: 'files', label: 'Files', icon: <Layers aria-hidden="true" size={15}/>},
                    {value: 'pages', label: 'Pages', icon: <LayoutGrid aria-hidden="true" size={15}/>, disabled: files.length === 0},
                ]}/>
                <ToolToolbarDivider/>
                <div className="inline-flex h-9 shrink-0 items-center overflow-hidden rounded-lg border bg-white">
                    <button type="button" onClick={openPicker} disabled={form.processing} className="inline-flex h-full items-center gap-1.5 px-3 text-sm font-semibold text-brand-strong transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40">Add files</button>
                    <Popover open={addMenuOpen} onOpenChange={setAddMenuOpen}>
                        <PopoverTrigger asChild>
                            <button type="button" aria-label="More file options" className="grid h-full w-8 place-items-center border-l text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary disabled:opacity-40" disabled={form.processing}><ChevronDown aria-hidden="true" size={15}/></button>
                        </PopoverTrigger>
                        <PopoverContent className="w-60 p-1" align="start">
                            <button type="button" onClick={() => { setAddMenuOpen(false); openPicker(); }} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><Plus aria-hidden="true" size={15}/>From your device</button>
                            <div className="my-1 h-px bg-slate-200"/>
                            <button type="button" onClick={() => { setAddMenuOpen(false); clearFiles(); }} disabled={files.length === 0 || form.processing} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-40"><Trash2 aria-hidden="true" size={15}/>Remove all files</button>
                        </PopoverContent>
                    </Popover>
                </div>
                <button type="button" aria-disabled="true" aria-describedby="rotate-unavailable" title="Page rotation is available in the Rotate PDF tool" className="hidden h-9 shrink-0 cursor-not-allowed items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-slate-400 sm:inline-flex"><RotateCw aria-hidden="true" size={16}/>Rotate</button>
                <span id="rotate-unavailable" className="sr-only">Page rotation is available in the Rotate PDF tool.</span>
                <Popover open={sortOpen} onOpenChange={setSortOpen}>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<ArrowDownUp aria-hidden="true" size={16}/>} disabled={form.processing || files.length < 2} aria-haspopup="dialog" aria-expanded={sortOpen}>Sort</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-56 p-1" align="start">
                        <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">Reorder files</p>
                        {sortOptions.map(option => <button key={option.value} type="button" onClick={() => { applySort(option.value); setSortOpen(false); }} className="flex w-full items-center rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">{option.label}</button>)}
                    </PopoverContent>
                </Popover>
                <ToolToolbarStat>{files.length} {files.length === 1 ? 'file' : 'files'} · {formatFileSize(total)}</ToolToolbarStat>
            </>}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<MergeSupportingContent limits={limits}/>}
            related={relatedTools.length > 0 ? <>
                <h2 className="text-2xl font-bold">Related tools</h2>
                <div className="mt-5"><ToolGrid tools={relatedTools}/></div>
            </> : undefined}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Merging PDFs"
                steps={[{title: 'Uploading PDFs'}, {title: 'Merging and verifying'}, {title: 'Ready to download'}]}
                stage={stage === 'merging' ? 'processing' : stage}
                progress={form.progress?.percentage ?? null}
                summary={`${files.length} ${files.length === 1 ? 'PDF' : 'PDFs'} · ${formatFileSize(total)}`}
                result={dialogResult}
                errors={serverErrors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeProgress}
                onDownload={downloadMerged}
                actions={<FileWorkflowActions file={null} sourceFormat={null} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Merge more PDFs" onStartAgain={reset}/>}
                readyTitle="Your merged PDF is ready"
                errorTitle="The PDFs were not merged"
            />
            ) : <>
            <PdfPreviewProvider>
                <div
                    className="mx-auto max-w-5xl"
                    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }}
                    onDrop={event => {
                        if (event.dataTransfer.files.length === 0 || form.processing) return;
                        event.preventDefault();
                        addFiles(Array.from(event.dataTransfer.files));
                    }}
                >
                <form id="merge-form" onSubmit={submit}>
                        {files.length === 0 ? <div data-merge-upload tabIndex={-1} className="mx-auto max-w-2xl outline-none">
                            <FileDropZone variant="hero" onFiles={addFiles} accept="application/pdf,.pdf" multiple disabled={form.processing} aria-label="Upload PDF files"/>
                            <p className="mt-3 text-center text-xs text-slate-500">PDF only · up to {limits.maxFiles} files · {formatFileSize(limits.maxFileSizeBytes)} each</p>
                        </div> : view === 'pages' ? <MergePagesView files={files}/> : <>
                            <p className="text-center text-sm text-slate-600">Press and move your files to rearrange them in the order you need.</p>
                            <div className="mt-6">
                                <MergeFileGrid files={files} disabled={form.processing} maxFiles={limits.maxFiles} maxFileSizeBytes={limits.maxFileSizeBytes} onAdd={openPicker} onMove={move} onRemove={removeFile}/>
                            </div>
                            <p className="mt-4 text-center text-xs text-slate-500">PDF only · up to {limits.maxFiles} files · {formatFileSize(limits.maxFileSizeBytes)} each</p>
                        </>}

                        {(clientError || serverErrors.length > 0) && <div aria-live="assertive" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><p className="font-semibold">The PDFs were not merged.</p>{clientError && <p className="mt-1">{clientError}</p>}{serverErrors.length > 0 && <ul className="mt-1 list-disc space-y-1 pl-5">{serverErrors.map(message => <li key={message}>{message}</li>)}</ul>}</div>}
                        {stage === 'uploading' && form.progress && <Progress value={form.progress.percentage ?? 0} className="mt-4 w-full"><ProgressLabel>Upload progress</ProgressLabel><ProgressValue/></Progress>}
                        {form.processing && stage === 'merging' && <p role="status" aria-live="polite" className="mt-4 text-center text-sm font-semibold text-slate-600">Merging your PDFs…</p>}

                        <div className="mt-6 flex flex-col items-center gap-3">
                            <button type="submit" form="merge-form" disabled={!canMerge} className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </div>
                    </form>
                <p aria-live="polite" className="sr-only">{announcement}</p>
                </div>
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
