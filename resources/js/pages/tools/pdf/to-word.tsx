import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, FileType2, Info, RotateCcw, ScanText, X} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileDropZone} from '@/components/tools/file-drop-zone';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToWordFileTable, type ToWordFileRow} from '@/components/tools/pdf/to-word-file-table';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolInlineNotice, ToolSelectField} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolSidebar, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {useToolPersistence} from '@/lib/tool-persistence';
import {formatFileSize, formatNoteFileSize} from '@/lib/format-file-size';
import {fileStem} from '@/lib/file-name';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import type {AdConfig, PdfToWordInspection, PdfToWordLimits, PdfToWordResult, Seo, Tool} from '@/types';

type WordFormat = 'docx' | 'doc';
type WordProcess = {operation: string; capability: string; language: string; output_format: WordFormat; output_name: string};
type Props = {
    tool: Tool;
    relatedTools: Tool[];
    seo: Seo;
    ads: AdConfig;
    limits: PdfToWordLimits;
    flash?: {pdfToWordInspection?: PdfToWordInspection | null; pdfToWordResult?: PdfToWordResult | null};
};
const toolId = 'pdf-to-word';

const descriptions = {
    native: 'This PDF contains editable text that can be converted directly to Word.',
    image_only: 'This PDF contains scanned pages. English OCR will be used during conversion.',
    mixed: 'Editable text and scans detected—OCR will run only on scanned pages.',
};
const sizeMb = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;

function LimitsInfo({limits}: {limits: PdfToWordLimits}) {
    return <span className="group relative inline-flex items-center">
        <span
            tabIndex={0}
            aria-label="View conversion limits"
            aria-describedby="to-word-limits-tooltip"
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-medium text-slate-500 transition-colors hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary sm:text-sm"
        >
            <Info aria-hidden="true" size={15} className="shrink-0 text-brand-secondary"/>
            Limits
        </span>
        <span id="to-word-limits-tooltip" role="tooltip" className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-xl border bg-white p-3 text-left text-xs font-medium normal-case text-slate-600 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
            <span className="block font-semibold text-brand-heading">Conversion limits</span>
            <span className="mt-1.5 block space-y-1">
                <span className="block"><strong className="font-semibold text-slate-700">Pages:</strong> Max {limits.maxPages} per file ({limits.maxTotalPages} total)</span>
                <span className="block"><strong className="font-semibold text-slate-700">OCR:</strong> Max {limits.maxOcrPages} pages</span>
                <span className="block"><strong className="font-semibold text-slate-700">Size:</strong> Max {sizeMb(limits.maxFileSizeBytes)} per file ({sizeMb(limits.maxOperationSizeBytes)} total)</span>
            </span>
        </span>
    </span>;
}

export default function PdfToWord({tool, relatedTools, seo, ads, limits, flash}: Props) {
    const upload = useForm<{files: File[]}>({files: []});
    const process = useForm<WordProcess>({operation: '', capability: '', language: 'eng', output_format: 'docx', output_name: ''});
    const [inspection, setInspection] = useState<PdfToWordInspection | null>(flash?.pdfToWordInspection ?? null);
    const [result, setResult] = useState<PdfToWordResult | null>(flash?.pdfToWordResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [noticeDismissed, setNoticeDismissed] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const preserveOnInspect = useRef(false);
    const preserveLanguage = useRef<string | null>(null);
    const preserveFormat = useRef<WordFormat | null>(null);

    useToolPersistence<{version: number; files: File[]; process: WordProcess; inspection: PdfToWordInspection | null; result: PdfToWordResult | null}>({
        storageKey: 'tool:to-word',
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
                language: snapshot.process?.language ?? 'eng',
                output_format: snapshot.process?.output_format === 'doc' ? 'doc' : 'docx',
                output_name: snapshot.process?.output_name || fileStem(snapshot.inspection?.filename ?? snapshot.files[0]?.name, ''),
            });
            setInspection(snapshot.inspection?.files ? snapshot.inspection : null);
            setResult(snapshot.result?.files ? snapshot.result : null);
            setProgressOpen(Boolean(snapshot.result?.files));
        },
    });

    useEffect(() => track('tool_viewed', {tool: 'pdf_to_word'}), []);
    useEffect(() => {
        const value = flash?.pdfToWordInspection;
        if (! value) {
            return;
        }

        setInspection(value);
        setNoticeDismissed(false);
        const preserved = preserveOnInspect.current;
        const preferredLanguage = preserved ? preserveLanguage.current : null;
        const preferredFormat = preserved ? preserveFormat.current : null;
        const language = preferredLanguage && value.languages.some(item => item.code === preferredLanguage)
            ? preferredLanguage
            : value.languages[0]?.code ?? 'eng';
        const outputFormat: WordFormat = preferredFormat === 'doc' ? 'doc' : 'docx';
        preserveOnInspect.current = false;
        preserveLanguage.current = null;
        preserveFormat.current = null;
        process.setData(data => ({...data, operation: value.operation, capability: value.capability, language, output_format: outputFormat, output_name: data.output_name || fileStem(value.filename)}));
    }, [flash?.pdfToWordInspection]);
    useEffect(() => { const value = flash?.pdfToWordResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.pdfToWordResult]);

    const files = upload.data.files ?? [];
    const inspectedFiles = inspection?.files ?? [];
    const rows: ToWordFileRow[] = files.length > 0
        ? files.map((file, index) => {
            const meta = inspectedFiles[index];

            return {
                id: meta?.id ?? `${file.name}-${file.size}-${file.lastModified}-${index}`,
                file,
                name: meta?.name ?? file.name,
                fileSize: meta?.fileSize ?? file.size,
                pageCount: meta?.pageCount ?? null,
                documentType: meta?.documentType,
                ocrRequired: meta?.ocrRequired,
                uploading: upload.processing,
            };
        })
        : inspectedFiles.map(meta => ({
            id: meta.id,
            file: null,
            name: meta.name,
            fileSize: meta.fileSize,
            pageCount: meta.pageCount,
            documentType: meta.documentType,
            ocrRequired: meta.ocrRequired,
            uploading: false,
        }));
    const hasUpload = files.length > 0 || Boolean(inspection);
    const busy = upload.processing || process.processing;
    const totalSize = inspection?.totalSize ?? files.reduce((sum, file) => sum + file.size, 0);
    const outputFormat = process.data.output_format ?? 'docx';
    const limitNotes = [
        'PDF only',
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
            return ['Choose at least one PDF.'];
        }
        if (nextFiles.some(file => file.type !== 'application/pdf' && ! file.name.toLowerCase().endsWith('.pdf'))) {
            return ['Please choose PDF files only.'];
        }
        if (nextFiles.some(file => file.size > limits.maxFileSizeBytes)) {
            return [`Each PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`];
        }
        if (nextFiles.length > limits.maxFiles) {
            return [`You can convert up to ${limits.maxFiles} PDFs at once.`];
        }
        if (nextFiles.reduce((sum, file) => sum + file.size, 0) > limits.maxOperationSizeBytes) {
            return [`The combined size must not exceed ${formatFileSize(limits.maxOperationSizeBytes)}.`];
        }

        return [];
    };
    const inspectFiles = (nextFiles: File[], preserveOptions: boolean) => {
        setInspection(null);
        setResult(null);
        setNoticeDismissed(false);
        clearFeedback();
        if (preserveOptions) {
            preserveLanguage.current = process.data.language;
            preserveFormat.current = process.data.output_format;
            preserveOnInspect.current = true;
        } else {
            preserveLanguage.current = null;
            preserveFormat.current = null;
            preserveOnInspect.current = false;
        }
        upload.setData('files', nextFiles);
        upload.transform(data => ({...data, files: nextFiles}));
        track('tool_started', {tool: 'pdf_to_word', file_count: String(nextFiles.length)});
        upload.post('/pdf/to-word/inspect', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: scrollToToolbar,
            onError: value => {
                preserveOnInspect.current = false;
                preserveLanguage.current = null;
                preserveFormat.current = null;
                collectErrors(value);
                track('tool_failed', {tool: 'pdf_to_word'});
            },
        });
    };
    const choose = (incoming: File[]) => {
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
        inspectFiles(incoming, false);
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
        inspectFiles(nextFiles, hasUpload);
    };
    const removeFile = (index: number) => {
        clearFeedback();
        setResult(null);
        const nextFiles = files.filter((_, position) => position !== index);
        if (nextFiles.length === 0) {
            reset();

            return;
        }
        inspectFiles(nextFiles, hasUpload);
    };
    const convert = (event: FormEvent) => {
        event.preventDefault();
        clearFeedback();
        if (! inspection) {
            return;
        }
        setProgressOpen(true);
        setStage('processing');
        process.post('/pdf/to-word/process', {
            preserveScroll: true,
            onSuccess: page => {
                const value = (page.props.flash as {pdfToWordResult?: PdfToWordResult}).pdfToWordResult;
                if (value) {
                    setResult(value);
                    track('tool_completed', {
                        tool: 'pdf_to_word',
                        source_page_count: String(value.pageCount),
                        document_type: value.documentType,
                        output_format: value.outputFormat,
                        file_count: String(value.files.length),
                    });
                }
            },
            onError: value => {
                collectErrors(value);
                track('tool_failed', {tool: 'pdf_to_word'});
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
        process.setData({operation: '', capability: '', language: 'eng', output_format: 'docx', output_name: ''});
        setInspection(null);
        setResult(null);
        setErrors([]);
        setSourceFormat(null);
        setProgressOpen(false);
        setStage('idle');
        setNoticeDismissed(false);
        preserveOnInspect.current = false;
        preserveLanguage.current = null;
        preserveFormat.current = null;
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
            inspectFiles(files, true);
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
        inspectFiles(files, true);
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
        track('download_started', {tool: 'pdf_to_word'});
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
    const submitLabel = upload.processing ? 'Uploading…' : process.processing ? 'Building Word document…' : 'Convert to Word';
    const submitButton = <button type="submit" form="to-word-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const resultFiles = result?.files ?? [];
    const singleResult = resultFiles.length <= 1;
    const resultFormat = (result?.outputFormat ?? outputFormat).toUpperCase();
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${result.paragraphCount} paragraphs · ${result.tableCount} tables`,
        filename: singleResult ? resultFiles[0]?.filename ?? result.filename : null,
        size: singleResult ? resultFiles[0]?.fileSize ?? result.fileSize : result.totalSize,
        metrics: [
            {label: 'Files', value: String(resultFiles.length || 1)},
            {label: 'Pages', value: String(result.pageCount)},
            {label: 'Format', value: resultFormat},
        ],
        files: resultFiles.map(file => ({id: file.id, filename: file.filename, fileSize: file.fileSize, meta: `${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'}`, downloadUrl: file.downloadUrl})),
        downloadUrl: singleResult ? resultFiles[0]?.downloadUrl ?? result.downloadUrl : result.downloadAllUrl,
        downloadLabel: singleResult ? `Download ${resultFormat}` : 'Download all',
        downloadAllUrl: result.downloadAllUrl,
        downloadAllLabel: 'Download all',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection
        ? `${inspection.files.length} ${inspection.files.length === 1 ? 'PDF' : 'PDFs'} · ${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'}`
        : `${files.length} ${files.length === 1 ? 'PDF' : 'PDFs'} · ${formatFileSize(totalSize)}`;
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
        description={`Convert up to ${limits.maxFiles} PDFs into editable Word documents in .docx or .doc format.`}
        empty={! hasUpload}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={busy || Boolean(result)}
        actions={<>
            {! hasUpload ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Choose PDFs</ToolSidebarPrimaryButton>
            </> : <>
                <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result) || upload.processing}>{submitLabel}</ToolSidebarPrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={busy || Boolean(result)}><FilePlus2 aria-hidden="true" size={15}/>Add files</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={busy}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                </div>
            </>}
        </>}
    >
        {inspection && <>
            <ToolSidebarSection title="Output format">
                <ToolSelectField
                    label="Output format"
                    id="word-output-format"
                    value={outputFormat}
                    onValueChange={value => process.setData('output_format', value as WordFormat)}
                    options={[{value: 'docx', label: 'Word (.docx)'}, {value: 'doc', label: 'Word (.doc)'}]}
                    help="Choose between modern .docx or legacy .doc format."
                    hideLabel
                />
            </ToolSidebarSection>
            <ToolSidebarSection title="Output file name">
                <label htmlFor="word-output-name" className="sr-only">Output file name</label>
                <div className="flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20">
                    <input
                        id="word-output-name"
                        value={process.data.output_name ?? ''}
                        onChange={event => process.setData('output_name', event.target.value)}
                        maxLength={100}
                        placeholder={fileStem(inspection?.filename ?? files[0]?.name)}
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400"
                    />
                    <span className="border-l px-3 py-2 text-sm text-slate-500">.{outputFormat}</span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{inspection.files.length > 1 ? 'Each converted file uses this name with a number and downloads together as a ZIP.' : 'Name the Word file that downloads.'}</p>
            </ToolSidebarSection>
        </>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={inspection?.filename ?? files[0]?.name ?? tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        emptySummary={`Takes PDF · up to ${limits.maxFiles} files`}
        hasTask={hasUpload}
        summary={inspection ? `${inspection.files.length} ${inspection.files.length === 1 ? 'file' : 'files'} · ${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'}` : files.length > 0 ? `${files.length} ${files.length === 1 ? 'file' : 'files'} · ${formatFileSize(totalSize)}` : undefined}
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
        <FileWorkflowHandoff route="/workspace/to-word" acceptedFormats={['pdf']} acceptedTargets={['docx', 'doc']} toolId={toolId} onClaim={file => choose([file])}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const incoming = Array.from(event.target.files ?? []); event.target.value = ''; if (files.length > 0 || inspection) { addFiles(incoming); } else { choose(incoming); } }}/>

        <ToolWorkbench
            title={tool.name}
            description="Convert native, scanned, and mixed PDFs into editable Word documents."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={! hasUpload}
            formId="to-word-form"
            onSubmit={convert}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Converting to Word"
                steps={[{title: 'Uploading PDF'}, {title: 'Converting and verifying'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection
                    ? inspection.files.map(file => ({name: file.name, meta: `${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(file.fileSize)}`}))
                    : files.map(file => ({name: file.name, meta: formatFileSize(file.size)}))}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={keepEditing}
                relatedTools={relatedTools}
                onDownload={download}
                readyTitle="Your Word document is ready"
                errorTitle="The document was not converted"
            />
            ) : <>
            <PdfPreviewProvider>
                {! hasUpload ? <div className="w-full">
                        <ToolSingleFileStage file={null} format={sourceFormat} accept="application/pdf,.pdf" multiple disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={limitNotes.join(' · ')} notesExtra={limitsExtra} >
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <div className="mx-auto w-full max-w-4xl space-y-5">
                        {inspection && ! noticeDismissed && <div className="relative">
                            <ToolInlineNotice icon={inspection.ocrRequired ? <ScanText size={18}/> : <FileType2 size={18}/>} className="pr-12">{descriptions[inspection.documentType]}</ToolInlineNotice>
                            <button
                                type="button"
                                onClick={() => setNoticeDismissed(true)}
                                aria-label="Dismiss document scan notice"
                                title="Dismiss"
                                className="absolute right-2 top-2 grid size-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-(--surface)/70 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                            >
                                <X aria-hidden="true" size={16} strokeWidth={2}/>
                            </button>
                        </div>}
                        <ToWordFileTable rows={rows} disabled={busy} uploading={upload.processing} onRemove={removeFile}/>
                        <FileDropZone
                            variant="hero"
                            className="min-h-[16rem] lg:min-h-[16rem]"
                            media={<img src="/images/upload-file.png" alt="" width={428} height={233} className="h-20 w-auto sm:h-24"/>}
                            onFiles={files => addFiles(files)}
                            accept="application/pdf,.pdf"
                            multiple
                            disabled={busy}
                            actionLabel="Add files"
                            hint="drop or paste a file here"
                            notes={limitNotes}
                            notesExtra={limitsExtra}
                            aria-label="Add PDF files"
                        />
                        <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{process.processing ? 'Building Word document…' : 'Convert to Word'}</button>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div>}
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
