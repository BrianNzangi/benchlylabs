import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FileOutput, FilePlus2, Info, RotateCcw, X} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileDropZone} from '@/components/tools/file-drop-zone';
import {FromWordFileTable, type FromWordFileRow} from '@/components/tools/pdf/from-word-file-table';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolInlineNotice} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolSidebar, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {useToolPersistence} from '@/lib/tool-persistence';
import {formatFileSize} from '@/lib/format-file-size';
import {fileStem} from '@/lib/file-name';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import {claimFileHandoff} from '@/lib/file-router';
import type {AdConfig, Seo, Tool, WordToPdfInspection, WordToPdfLimits, WordToPdfResult} from '@/types';

type FromWordProcess = {operation: string; capability: string; output_name: string};
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: WordToPdfLimits; flash?: {wordToPdfInspection?: WordToPdfInspection | null; wordToPdfResult?: WordToPdfResult | null}};
const toolId = 'word-to-pdf';
const accept = '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const sizeMb = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;

function LimitsInfo({limits}: {limits: WordToPdfLimits}) {
    return <span className="group relative inline-flex items-center">
        <span
            tabIndex={0}
            aria-label="View conversion limits"
            aria-describedby="from-word-limits-tooltip"
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-medium text-slate-500 transition-colors hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary sm:text-sm"
        >
            <Info aria-hidden="true" size={15} className="shrink-0 text-brand-secondary"/>
            Limits
        </span>
        <span id="from-word-limits-tooltip" role="tooltip" className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-xl border bg-white p-3 text-left text-xs font-medium normal-case text-slate-600 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
            <span className="block font-semibold text-brand-heading">Conversion limits</span>
            <span className="mt-1.5 block space-y-1">
                <span className="block"><strong className="font-semibold text-slate-700">Files:</strong> Max {limits.maxFiles} per conversion</span>
                <span className="block"><strong className="font-semibold text-slate-700">Size:</strong> Max {sizeMb(limits.maxFileSizeBytes)} per file ({sizeMb(limits.maxOperationSizeBytes)} total)</span>
                <span className="block"><strong className="font-semibold text-slate-700">Output:</strong> One searchable PDF per DOCX</span>
            </span>
        </span>
    </span>;
}

export default function WordToPdf({tool, relatedTools, seo, ads, limits, flash}: Props) {
    const upload = useForm<{files: File[]}>({files: []});
    const process = useForm<FromWordProcess>({operation: '', capability: '', output_name: ''});
    const [inspection, setInspection] = useState<WordToPdfInspection | null>(flash?.wordToPdfInspection ?? null);
    const [result, setResult] = useState<WordToPdfResult | null>(flash?.wordToPdfResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [noticeDismissed, setNoticeDismissed] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);

    useToolPersistence<{version: number; files: File[]; process: FromWordProcess; inspection: WordToPdfInspection | null; result: WordToPdfResult | null}>({
        storageKey: 'tool:from-word',
        ttlMinutes: limits.ttlMinutes,
        expiresAt: inspection?.expiresAt ?? result?.expiresAt ?? null,
        snapshot: upload.data.files.length > 0 || inspection || result ? {
            version: 2,
            files: upload.data.files,
            process: process.data,
            inspection,
            result,
        } : null,
        restore: snapshot => {
            if (snapshot.version !== 2 || ! Array.isArray(snapshot.files)) {
                return;
            }
            upload.setData('files', snapshot.files);
            process.setData({
                operation: snapshot.process?.operation ?? '',
                capability: snapshot.process?.capability ?? '',
                output_name: snapshot.process?.output_name || fileStem(snapshot.inspection?.filename ?? snapshot.files[0]?.name, ''),
            });
            setInspection(snapshot.inspection?.files ? snapshot.inspection : null);
            setResult(snapshot.result?.files ? snapshot.result : null);
            setProgressOpen(Boolean(snapshot.result?.files));
        },
    });

    useEffect(() => track('tool_viewed', {tool: 'word_to_pdf'}), []);
    useEffect(() => {
        const value = flash?.wordToPdfInspection;
        if (! value) {
            return;
        }
        setInspection(value);
        setNoticeDismissed(false);
        process.setData(data => ({...data, operation: value.operation, capability: value.capability, output_name: data.output_name || fileStem(value.filename)}));
    }, [flash?.wordToPdfInspection]);
    useEffect(() => { const value = flash?.wordToPdfResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.wordToPdfResult]);

    const files = upload.data.files ?? [];
    const inspectedFiles = inspection?.files ?? [];
    const rows: FromWordFileRow[] = files.length > 0
        ? files.map((file, index) => {
            const meta = inspectedFiles[index];

            return {
                id: meta?.id ?? `${file.name}-${file.size}-${file.lastModified}-${index}`,
                file,
                name: meta?.name ?? file.name,
                fileSize: meta?.fileSize ?? file.size,
                characterCount: meta?.characterCount ?? null,
                uploading: upload.processing,
            };
        })
        : inspectedFiles.map(meta => ({
            id: meta.id,
            file: null,
            name: meta.name,
            fileSize: meta.fileSize,
            characterCount: meta.characterCount,
            uploading: false,
        }));
    const hasUpload = files.length > 0 || Boolean(inspection);
    const busy = upload.processing || process.processing;
    const totalSize = inspection?.totalSize ?? files.reduce((sum, file) => sum + file.size, 0);
    const limitNotes = [
        'DOCX only',
        `Up to ${limits.maxFiles} files (${sizeMb(limits.maxOperationSizeBytes)} total)`,
        `Auto-deleted in ${limits.ttlMinutes}m`,
    ];
    const limitsExtra = <LimitsInfo limits={limits}/>;

    const collectErrors = (values: Record<string, string>) => setErrors(Array.from(new Set(Object.values(values).filter((item): item is string => typeof item === 'string'))));
    const clearFeedback = () => {
        setErrors([]);
        upload.clearErrors();
        process.clearErrors();
    };
    const validateFiles = (nextFiles: File[]): string[] => {
        if (nextFiles.length === 0) {
            return ['Choose at least one DOCX file.'];
        }
        if (nextFiles.some(file => ! file.name.toLowerCase().endsWith('.docx'))) {
            return ['Only .docx Word documents are supported.'];
        }
        if (nextFiles.some(file => file.size > limits.maxFileSizeBytes)) {
            return [`Each DOCX must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`];
        }
        if (nextFiles.length > limits.maxFiles) {
            return [`You can convert up to ${limits.maxFiles} DOCX files at once.`];
        }
        if (nextFiles.reduce((sum, file) => sum + file.size, 0) > limits.maxOperationSizeBytes) {
            return [`The combined size must not exceed ${formatFileSize(limits.maxOperationSizeBytes)}.`];
        }

        return [];
    };
    const inspectFiles = (nextFiles: File[]) => {
        setInspection(null);
        setResult(null);
        setNoticeDismissed(false);
        clearFeedback();
        upload.setData('files', nextFiles);
        upload.transform(data => ({...data, files: nextFiles}));
        track('tool_started', {tool: 'word_to_pdf', file_count: String(nextFiles.length)});
        upload.post('/pdf/from-word/inspect', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: scrollToToolbar,
            onError: value => {
                collectErrors(value);
                track('tool_failed', {tool: 'word_to_pdf'});
            },
        });
    };
    const choose = (incoming: File[], format = 'docx') => {
        clearFeedback();
        setResult(null);
        const validation = validateFiles(incoming);
        if (validation.length > 0) {
            setErrors(validation);

            return;
        }
        process.reset();
        process.setData('output_name', '');
        upload.clearErrors();
        upload.setData('files', incoming);
        setSourceFormat(format);
        inspectFiles(incoming);
    };
    const addFiles = (incoming: File[]) => {
        if (incoming.length === 0) {
            return;
        }
        clearFeedback();
        setResult(null);
        const nextFiles = [...files, ...incoming];
        const validation = validateFiles(nextFiles);
        if (validation.length > 0) {
            setErrors(validation);

            return;
        }
        inspectFiles(nextFiles);
    };
    const removeFile = (index: number) => {
        clearFeedback();
        setResult(null);
        const nextFiles = files.filter((_, position) => position !== index);
        if (nextFiles.length === 0) {
            reset();

            return;
        }
        inspectFiles(nextFiles);
    };
    useEffect(() => { const handoff = claimFileHandoff({route: '/workspace/from-word', acceptedFormats: ['docx'], acceptedTargets: ['pdf']}); if (! handoff) return; choose([handoff.file], handoff.sourceFormat); track('universal_handoff_completed', {tool: 'word_to_pdf', file_type: handoff.sourceFormat, output_format: 'pdf', origin: handoff.origin}); }, []);
    const convert = (event: FormEvent) => {
        event.preventDefault();
        clearFeedback();
        if (! inspection) {
            return;
        }
        setProgressOpen(true);
        setStage('processing');
        process.post('/pdf/from-word/process', {
            preserveScroll: true,
            onSuccess: page => {
                const value = (page.props.flash as {wordToPdfResult?: WordToPdfResult}).wordToPdfResult;
                if (value) {
                    setResult(value);
                    track('tool_completed', {tool: 'word_to_pdf', output_page_count: String(value.pageCount), file_count: String(value.files.length)});
                }
            },
            onError: value => {
                collectErrors(value);
                track('tool_failed', {tool: 'word_to_pdf'});
            },
            onFinish: () => setStage('idle'),
        });
    };
    const reset = () => {
        upload.reset();
        process.reset();
        process.setData('output_name', '');
        upload.clearErrors();
        process.clearErrors();
        upload.setData('files', []);
        process.setData({operation: '', capability: '', output_name: ''});
        setInspection(null);
        setResult(null);
        setErrors([]);
        setSourceFormat(null);
        setProgressOpen(false);
        setStage('idle');
        setNoticeDismissed(false);
        if (fileInput.current) {
            fileInput.current.value = '';
        }
    };
    const cancelProcessing = () => {
        router.cancelAll();
        setProgressOpen(false);
        setStage('idle');
        setErrors([]);
        setResult(null);
        if (files.length > 0) {
            inspectFiles(files);
        } else {
            reset();
        }
    };
    const keepEditing = () => {
        setProgressOpen(false);
        setResult(null);
        setErrors([]);
        if (files.length === 0) {
            reset();

            return;
        }
        inspectFiles(files);
    };
    const closeDialog = () => {
        if (process.processing) {
            cancelProcessing();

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
        track('download_started', {tool: 'word_to_pdf'});
        const url = result?.downloadAllUrl ?? result?.files?.[0]?.downloadUrl ?? result?.downloadUrl;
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

    const canSubmit = Boolean(inspection) && ! busy;
    const submitLabel = upload.processing ? 'Uploading…' : process.processing ? 'Converting…' : 'Convert to PDF';
    const submitButton = <button type="submit" form="from-word-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const resultFiles = result?.files ?? [];
    const singleResult = resultFiles.length <= 1;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · converted in ${(result.durationMilliseconds / 1000).toFixed(1)}s`,
        filename: singleResult ? resultFiles[0]?.filename ?? result.filename : null,
        size: singleResult ? resultFiles[0]?.fileSize ?? result.fileSize : result.totalSize,
        metrics: [
            {label: 'Files', value: String(resultFiles.length || 1)},
            {label: 'Pages', value: String(result.pageCount)},
            {label: 'Duration', value: `${(result.durationMilliseconds / 1000).toFixed(1)}s`},
        ],
        files: resultFiles.map(file => ({id: file.id, filename: file.filename, fileSize: file.fileSize, meta: `${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'}`, downloadUrl: file.downloadUrl})),
        downloadUrl: singleResult ? resultFiles[0]?.downloadUrl ?? result.downloadUrl : result.downloadAllUrl,
        downloadLabel: singleResult ? `Download ${resultFiles[0]?.filename ?? 'PDF'}` : 'Download all',
        downloadAllUrl: result.downloadAllUrl,
        downloadAllLabel: 'Download all',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection
        ? `${inspection.files.length} ${inspection.files.length === 1 ? 'file' : 'files'} · ${inspection.characterCount.toLocaleString()} characters`
        : `${files.length} ${files.length === 1 ? 'DOCX' : 'DOCX files'} · ${formatFileSize(totalSize)}`;
    const interstitialVisible = hasUpload && ! result && stage === 'idle' && ! busy;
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
        description={`Convert up to ${limits.maxFiles} DOCX documents into searchable PDFs while preserving layout.`}
        empty={! hasUpload}
        emptyTitle="Add a Word document to start"
        emptyDescription="Word to PDF works on DOCX documents. Your settings appear here once a file is in."
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={busy || Boolean(result)}
        actions={<>
            {! hasUpload ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Choose DOCX</ToolSidebarPrimaryButton>
            </> : <>
                <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result) || upload.processing}>{submitLabel}</ToolSidebarPrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={busy || Boolean(result)}><FilePlus2 aria-hidden="true" size={15}/>Add files</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={busy}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                </div>
            </>}
        </>}
    >
        {inspection && <ToolSidebarSection title="Output file name">
            <label htmlFor="from-word-output-name" className="sr-only">Output file name</label>
            <div className="flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                <input
                    id="from-word-output-name"
                    value={process.data.output_name ?? ''}
                    onChange={event => process.setData('output_name', event.target.value)}
                    maxLength={100}
                    placeholder={fileStem(inspection?.filename ?? files[0]?.name)}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400"
                />
                <span className="border-l px-3 py-2 text-sm text-slate-500">.pdf</span>
            </div>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">{inspection.files.length > 1 ? 'Each PDF uses this name with a number and downloads together as a ZIP.' : 'Name the PDF that downloads.'}</p>
        </ToolSidebarSection>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={inspection?.filename ?? files[0]?.name ?? tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        emptyTitle="Add a Word document to start"
        emptySummary={`Takes DOCX · up to ${limits.maxFiles} files`}
        hasTask={hasUpload}
        summary={inspection ? `${inspection.files.length} ${inspection.files.length === 1 ? 'file' : 'files'} · ${inspection.characterCount.toLocaleString()} characters` : files.length > 0 ? `${files.length} ${files.length === 1 ? 'file' : 'files'} · ${formatFileSize(totalSize)}` : undefined}
        busy={busy}
        busyLabel={submitLabel}
        detail={inspection?.filename ?? files[0]?.name}
        progress={upload.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={busy}
        primaryAction={!inspection || result ? undefined : submitButton}
        onCancel={closeDialog}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <input ref={fileInput} type="file" accept={accept} multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const incoming = Array.from(event.target.files ?? []); event.target.value = ''; if (files.length > 0 || inspection) { addFiles(incoming); } else { choose(incoming); } }}/>

        <ToolWorkbench
            title={tool.name}
            description="Convert DOCX documents into searchable PDFs while preserving layout."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={! hasUpload}
            formId="from-word-form"
            onSubmit={convert}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Converting with LibreOffice"
                steps={[{title: 'Uploading DOCX'}, {title: 'Inspecting package'}, {title: 'Converting with LibreOffice'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection
                    ? inspection.files.map(file => ({name: file.name, meta: `${formatFileSize(file.fileSize)} · ${file.characterCount.toLocaleString()} characters`}))
                    : files.map(file => ({name: file.name, meta: formatFileSize(file.size)}))}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={keepEditing}
                relatedTools={relatedTools}
                onDownload={download}
                readyTitle="Your PDF is ready"
                errorTitle="The DOCX was not converted"
            />
            ) : <>
            <PdfPreviewProvider>
                {! hasUpload ? <div className="w-full">
                        <ToolSingleFileStage file={null} format={sourceFormat} accept={accept} multiple disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={limitNotes.join(' · ')} notesExtra={limitsExtra} >
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <div className="mx-auto w-full max-w-4xl space-y-5">
                        {inspection && ! noticeDismissed && <div className="relative">
                            <ToolInlineNotice icon={<FileOutput size={18}/>} className="pr-12">The document package passed security inspection. Page count is measured when LibreOffice renders the PDF.</ToolInlineNotice>
                            <button
                                type="button"
                                onClick={() => setNoticeDismissed(true)}
                                aria-label="Dismiss package inspection notice"
                                title="Dismiss"
                                className="absolute right-2 top-2 grid size-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-(--surface)/70 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                            >
                                <X aria-hidden="true" size={16} strokeWidth={2}/>
                            </button>
                        </div>}
                        <FromWordFileTable rows={rows} disabled={busy} uploading={upload.processing} onRemove={removeFile}/>
                        <FileDropZone
                            variant="hero"
                            className="min-h-[16rem] lg:min-h-[16rem]"
                            media={<img src="/images/upload-file.png" alt="" width={428} height={233} className="h-20 w-auto sm:h-24"/>}
                            onFiles={files => addFiles(files)}
                            accept={accept}
                            multiple
                            disabled={busy}
                            actionLabel="Add files"
                            hint="drop or paste a file here"
                            notes={limitNotes}
                            notesExtra={limitsExtra}
                            aria-label="Add DOCX files"
                        />
                        <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{process.processing ? 'Converting…' : 'Convert to PDF'}</button>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div>}
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
