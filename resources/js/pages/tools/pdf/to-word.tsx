import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, FileType2, RotateCcw, ScanText} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {UploadedDocumentTable} from '@/components/tools/pdf/uploaded-document-table';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolInlineNotice, ToolSelectField, ToolSummaryLine} from '@/components/tools/tool-settings';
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
import type {AdConfig, PdfToWordInspection, PdfToWordLimits, PdfToWordResult, Seo, Tool} from '@/types';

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
    mixed: 'This PDF contains text and scanned content. OCR will be used only where needed.',
};

export default function PdfToWord({tool, relatedTools, seo, ads, limits, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm({operation: '', capability: '', language: 'eng'});
    const [inspection, setInspection] = useState<PdfToWordInspection | null>(flash?.pdfToWordInspection ?? null);
    const [result, setResult] = useState<PdfToWordResult | null>(flash?.pdfToWordResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const preserveOnInspect = useRef(false);
    const preserveLanguage = useRef<string | null>(null);

    useSingleFileToolPersistence({
        storageKey: 'tool:to-word',
        ttlMinutes: limits.ttlMinutes,
        upload, process, inspection, setInspection, result, setResult, setProgressOpen, sourceFormat, setSourceFormat,
    });

    useEffect(() => track('tool_viewed', {tool: 'pdf_to_word'}), []);
    useEffect(() => {
        const value = flash?.pdfToWordInspection;
        if (! value) {
            return;
        }

        setInspection(value);
        const preferredLanguage = preserveOnInspect.current ? preserveLanguage.current : null;
        const language = preferredLanguage && value.languages.some(item => item.code === preferredLanguage)
            ? preferredLanguage
            : value.languages[0]?.code ?? 'eng';
        preserveOnInspect.current = false;
        preserveLanguage.current = null;
        process.setData(data => ({...data, operation: value.operation, capability: value.capability, language}));
    }, [flash?.pdfToWordInspection]);
    useEffect(() => { const value = flash?.pdfToWordResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.pdfToWordResult]);

    const collectErrors = (values: Record<string, string>) => setErrors(Object.values(values).filter((item): item is string => typeof item === 'string'));
    const choose = (files: File[], format = 'pdf') => {
        const file = files[0];
        setErrors([]);
        setInspection(null);
        setResult(null);
        upload.setData('file', null);
        process.reset();
        setSourceFormat(null);
        preserveOnInspect.current = false;
        preserveLanguage.current = null;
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
        track('tool_started', {tool: 'pdf_to_word'});
        upload.transform(data => ({...data, file}));
        upload.post('/pdf/to-word/inspect', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: scrollToToolbar,
            onError: value => {
                preserveOnInspect.current = false;
                preserveLanguage.current = null;
                collectErrors(value);
                track('tool_failed', {tool: 'pdf_to_word'});
            },
        });
    };
    const convert = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        setProgressOpen(true);
        setStage('processing');
        process.post('/pdf/to-word/process', {
            preserveScroll: true,
            onSuccess: page => {
                const value = (page.props.flash as {pdfToWordResult?: PdfToWordResult}).pdfToWordResult;
                if (value) {
                    setResult(value);
                    track('tool_completed', {tool: 'pdf_to_word', source_page_count: String(value.pageCount), document_type: value.documentType});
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
        upload.setData('file', null);
        process.setData({operation: '', capability: '', language: 'eng'});
        upload.clearErrors();
        process.clearErrors();
        setInspection(null);
        setResult(null);
        setErrors([]);
        setSourceFormat(null);
        setProgressOpen(false);
        setStage('idle');
        preserveOnInspect.current = false;
        preserveLanguage.current = null;
        if (fileInput.current) {
            fileInput.current.value = '';
        }
    };
    const cancelProcessing = () => {
        preserveLanguage.current = process.data.language;
        preserveOnInspect.current = true;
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
    };
    const keepEditing = () => {
        setProgressOpen(false);
        setResult(null);
        setErrors([]);
        if (! upload.data.file) {
            reset();

            return;
        }
        preserveLanguage.current = process.data.language;
        preserveOnInspect.current = true;
        inspect(upload.data.file);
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

    const hasUpload = Boolean(upload.data.file || inspection);
    const busy = upload.processing || process.processing;
    const displayFilename = inspection?.filename ?? upload.data.file?.name ?? 'Selected file';
    const displayFileSize = inspection?.fileSize ?? upload.data.file?.size ?? 0;
    const showLanguage = Boolean(inspection?.ocrRequired && inspection.languages.length > 1);
    const languageLabel = inspection?.languages.find(language => language.code === process.data.language)?.label ?? process.data.language.toUpperCase();
    const canSubmit = Boolean(inspection) && ! busy;
    const submitLabel = upload.processing ? 'Uploading…' : process.processing ? 'Building Word document…' : 'Convert to Word';
    const submitButton = <button type="submit" form="to-word-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${result.paragraphCount} paragraphs · ${result.tableCount} tables`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Paragraphs', value: String(result.paragraphCount)}, {label: 'Tables', value: String(result.tableCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download DOCX',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${inspection.documentType.replace('_', ' ')}` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && ! result && stage === 'idle' && ! process.processing;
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
        description="Convert native, scanned, and mixed PDFs into editable Word documents."
        empty={! hasUpload}
        icon={tool.icon}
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
        {inspection && <ToolSidebarSection title="Document scan" description="Review the document type and OCR requirement.">
            <ToolInlineNotice icon={inspection.ocrRequired ? <ScanText size={18}/> : <FileType2 size={18}/>}>{descriptions[inspection.documentType]}</ToolInlineNotice>
            {showLanguage
                ? <div className="mt-3"><ToolSelectField label="OCR language" id="word-ocr-language" value={process.data.language} onValueChange={value => process.setData('language', value)} options={inspection.languages.map(language => ({value: language.code, label: language.label}))}/></div>
                : inspection.ocrRequired ? <p className="mt-3 text-sm leading-6 text-slate-600">OCR language: <strong className="font-semibold text-brand-strong">{languageLabel}</strong></p> : null}
            <div className="mt-3"><ToolSummaryLine>{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} → DOCX{inspection.ocrRequired ? ` · OCR in ${languageLabel}` : ''}</ToolSummaryLine></div>
        </ToolSidebarSection>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={displayFilename}
        icon={tool.icon}
        hasTask={hasUpload}
        summary={inspection ? `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'}` : undefined}
        busy={busy}
        busyLabel={submitLabel}
        detail={displayFilename}
        progress={upload.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={busy}
        primaryAction={!hasUpload || result ? undefined : submitButton}
        onCancel={closeDialog}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/to-word" acceptedFormats={['pdf']} acceptedTargets={['docx']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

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
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : []}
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
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatNoteFileSize(limits.maxFileSizeBytes)} · max ${limits.maxPages} pages · deleted after ${limits.ttlMinutes} min`} >
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <div className="mx-auto w-full max-w-4xl space-y-5">
                        <UploadedDocumentTable
                            file={upload.data.file}
                            format={sourceFormat}
                            filename={displayFilename}
                            fileSize={displayFileSize}
                            pageCount={inspection?.pageCount}
                            uploading={upload.processing}
                            disabled={busy}
                            relatedTools={relatedTools}
                            onReplace={openPicker}
                            onRemove={reset}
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
