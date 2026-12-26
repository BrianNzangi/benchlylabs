import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, RotateCcw, ScanText} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolInlineNotice, ToolSelectField, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolSidebar, ToolSidebarFileSummary, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize} from '@/lib/format-file-size';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import {track} from '@/lib/analytics';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, OcrPdfInspection, OcrPdfLimits, OcrPdfResult, Seo, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: OcrPdfLimits; fileActionManifest: FileActionManifest; flash?: {ocrPdfInspection?: OcrPdfInspection | null; ocrPdfResult?: OcrPdfResult | null}};
const toolId = 'ocr-pdf';

const statusCopy: Record<OcrPdfInspection['textStatus'], string> = {
    image_only: 'This PDF has no selectable text yet. English OCR will add a searchable text layer.',
    mixed: 'This PDF mixes text and scanned pages. OCR will run on the pages that need it.',
    searchable: 'This PDF already has selectable text. OCR can still improve scanned areas.',
};

export default function OcrPdf({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm({operation: '', capability: '', language: 'eng'});
    const [inspection, setInspection] = useState<OcrPdfInspection | null>(flash?.ocrPdfInspection ?? null);
    const [result, setResult] = useState<OcrPdfResult | null>(flash?.ocrPdfResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);

    useEffect(() => track('tool_viewed', {tool: 'ocr_pdf'}), []);
    useEffect(() => {
        const value = flash?.ocrPdfInspection;
        if (value) {
            setInspection(value);
            process.setData({operation: value.operation, capability: value.capability, language: value.languages[0]?.code ?? 'eng'});
        }
    }, [flash?.ocrPdfInspection]);
    useEffect(() => { const value = flash?.ocrPdfResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.ocrPdfResult]);

    const collectErrors = (values: Record<string, string>) => setErrors(Object.values(values).filter((item): item is string => typeof item === 'string'));
    const choose = (files: File[], format = 'pdf') => {
        const file = files[0];
        setErrors([]);
        setInspection(null);
        setResult(null);
        upload.setData('file', null);
        process.reset();
        setSourceFormat(null);
        if (!file) return;
        if (file.size > limits.maxFileSizeBytes) return setErrors([`The PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return setErrors(['Please choose a PDF file.']);
        upload.setData('file', file);
        setSourceFormat(format);
        inspect(file);
    };
    const inspect = (file: File) => {
        setErrors([]);
        upload.transform(data => ({...data, file})); upload.post('/pdf/ocr/inspect', {forceFormData: true, preserveScroll: true, onSuccess: scrollToToolbar, onError: collectErrors});
    };
    const run = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        setProgressOpen(true);
        setStage('processing');
        process.post('/pdf/ocr/process', {
            preserveScroll: true,
            onSuccess: page => {
                const value = (page.props.flash as {ocrPdfResult?: OcrPdfResult}).ocrPdfResult;
                if (value) {
                    setResult(value);
                    track('tool_completed', {tool: 'ocr_pdf', source_page_count: String(value.pageCount), language: value.language});
                }
            },
            onError: collectErrors,
            onFinish: () => setStage('idle'),
        });
    };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); };
    const closeDialog = () => { if (process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'ocr_pdf'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const languageLabel = inspection?.languages.find(language => language.code === process.data.language)?.label ?? process.data.language.toUpperCase();
    const canSubmit = Boolean(inspection) && !process.processing;
    const submitLabel = process.processing ? 'Running OCR…' : 'Run OCR';
    const submitButton = <button type="submit" form="ocr-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${result.recognizedCharacters.toLocaleString()} characters recognized`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Recognized characters', value: result.recognizedCharacters.toLocaleString()}, {label: 'Language', value: result.language.toUpperCase()}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download searchable PDF',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${inspection.pagesNeedingOcr} needing OCR` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;
    const sidebar = <ToolSidebar
        title={tool.name}
        description="Make scanned PDF text searchable and selectable."
        icon={tool.icon}
        footer={<>Files are deleted automatically after {limits.ttlMinutes} minutes.</>}
        settingsDisabled={process.processing || Boolean(result)}
        actions={<>
            {!inspection ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Choose PDF</ToolSidebarPrimaryButton>
                <p className="text-xs leading-5 text-slate-500">Add a PDF to start. Your settings appear here once the file is ready.</p>
            </> : <>
                <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result)}>{submitLabel}</ToolSidebarPrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={process.processing || Boolean(result)}><FilePlus2 aria-hidden="true" size={15}/>Replace</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={process.processing}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                </div>
                <ToolSidebarFileSummary filename={inspection.filename}>{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} · {inspection.pagesNeedingOcr} needing OCR</ToolSidebarFileSummary>
            </>}
        </>}
    >
        {inspection && <ToolSidebarSection title="Document scan" description="Review how much of the document needs OCR.">
            <ToolInlineNotice icon={<ScanText size={18}/>}>{statusCopy[inspection.textStatus]}</ToolInlineNotice>
            {inspection.languages.length > 1
                ? <div className="mt-3"><ToolSelectField label="OCR language" id="ocr-language" value={process.data.language} onValueChange={value => process.setData('language', value)} options={inspection.languages.map(language => ({value: language.code, label: language.label}))}/></div>
                : <p className="mt-3 text-xs leading-5 text-slate-500">OCR language: <strong className="font-semibold text-brand-strong">{languageLabel}</strong></p>}
            <div className="mt-3"><ToolSummaryLine>{inspection.pagesNeedingOcr} {inspection.pagesNeedingOcr === 1 ? 'page' : 'pages'} will receive a text layer in {languageLabel}.</ToolSummaryLine></div>
        </ToolSidebarSection>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={tool.name}
        icon={tool.icon}
        hasTask={Boolean(inspection)}
        summary={inspection ? `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'}` : undefined}
        busy={process.processing}
        busyLabel={submitLabel}
        detail={inspection?.filename}
        progress={upload.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={process.processing}
        primaryAction={!inspection || result ? undefined : submitButton}
        onCancel={closeDialog}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/ocr" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Make scanned PDF text searchable."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={workspaceHeader}
            sidebar={sidebar}
            formId="ocr-form"
            onSubmit={run}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How to make a scanned PDF searchable" steps={['Upload your PDF.', 'Review how much of the document needs OCR.', 'Choose the OCR language when more than one is available.', 'Run OCR and download the searchable PDF.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">OCR adds a text layer above the original page image, so the document looks the same and becomes searchable.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="What OCR changes" items={['Adds selectable, searchable text to scanned pages.', 'Leaves pages that already contain text intact.', 'Keeps the original page appearance and images.', 'Creates a new PDF; the uploaded file is untouched.']}/>
                <ToolLimits items={[{label: 'Format', value: 'PDF only'}, {label: 'Max pages', value: limits.maxPages}, {label: 'Per file', value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Scanned contracts', 'Archived paperwork', 'Searchable reports', 'Recipe collections', 'Old books']}/>
                <ToolFaq faqs={[
                    {question: 'What if the PDF already has text?', answer: 'Existing text stays intact. OCR focuses on pages that still need a text layer and can improve scanned areas.'},
                    {question: 'How accurate is OCR on a poor scan?', answer: 'Accuracy depends on resolution, contrast and page skew. Clean, straight scans at a reasonable resolution produce the best results.'},
                    {question: 'Is there a page limit?', answer: `Yes. OCR processes up to ${limits.maxPages} pages per document in one run.`},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and the searchable PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
                ]}/>
            </ToolSupportingShell>}
            related={relatedTools.length > 0 ? <>
                <h2 className="text-2xl font-bold">Related tools</h2>
                <div className="mt-5"><ToolGrid tools={relatedTools}/></div>
            </> : undefined}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Running OCR"
                steps={[{title: 'Uploading PDF'}, {title: 'Running OCR'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${inspection.pagesNeedingOcr} needing OCR`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onDownload={download}
                actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="OCR another PDF" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle="Your searchable PDF is ready"
                errorTitle="OCR could not be completed"
            />
            ) : <>
            <PdfPreviewProvider>
                {!inspection ? <div className="mx-auto max-w-3xl">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)} · max ${limits.maxPages} pages`}>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={process.processing} inspection={inspection} showActions={false} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset}>
                            <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </>}
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
