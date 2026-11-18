import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {useForm} from '@inertiajs/react';
import {Check, Download, FilePlus2, Languages, ScanText} from 'lucide-react';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileResult} from '@/components/tools/file-result';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressDialog, type ToolProgressResult} from '@/components/tools/tool-progress-dialog';
import {ToolField, ToolInlineNotice, ToolSettingsSection, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolToolbarButton, ToolToolbarDivider, ToolToolbarStat} from '@/components/tools/tool-toolbar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {NativeSelect} from '@/components/ui/select';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize} from '@/lib/format-file-size';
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
    const [languageOpen, setLanguageOpen] = useState(false);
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
    useEffect(() => { if (flash?.ocrPdfResult) setResult(flash.ocrPdfResult); }, [flash?.ocrPdfResult]);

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
    };
    const inspect = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        upload.post('/pdf/ocr/inspect', {forceFormData: true, preserveScroll: true, onError: collectErrors});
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
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'ocr_pdf'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } setProgressOpen(false); };
    const openPicker = () => fileInput.current?.click();

    const languageLabel = inspection?.languages.find(language => language.code === process.data.language)?.label ?? process.data.language.toUpperCase();
    const canSubmit = Boolean(inspection) && !process.processing;
    const submitLabel = process.processing ? 'Running OCR…' : 'Run OCR';
    const submitButton = <button type="submit" form="ocr-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Recognized characters', value: result.recognizedCharacters.toLocaleString()}, {label: 'Language', value: result.language.toUpperCase()}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download searchable PDF',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${inspection.pagesNeedingOcr} needing OCR` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;

    return <AppLayout showHeader={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/ocr" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Make scanned PDF text searchable."
            ads={ads}
            actions={result ? undefined : submitButton}
            toolbar={result ? undefined : <>
                <ToolToolbarButton icon={<FilePlus2 aria-hidden="true" size={16}/>} onClick={openPicker} disabled={upload.processing || process.processing}>Replace file</ToolToolbarButton>
                {inspection && inspection.languages.length > 1 && <>
                    <ToolToolbarDivider/>
                    <Popover open={languageOpen} onOpenChange={setLanguageOpen}>
                        <PopoverTrigger asChild>
                            <ToolToolbarButton icon={<Languages aria-hidden="true" size={16}/>} disabled={process.processing} aria-haspopup="dialog" aria-expanded={languageOpen}>{languageLabel}</ToolToolbarButton>
                        </PopoverTrigger>
                        <PopoverContent className="w-56 p-1" align="start">
                            <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">OCR language</p>
                            {inspection.languages.map(language => <button key={language.code} type="button" onClick={() => { process.setData('language', language.code); setLanguageOpen(false); }} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                <span>{language.label}</span>
                                {process.data.language === language.code && <Check aria-hidden="true" size={15}/>}
                            </button>)}
                        </PopoverContent>
                    </Popover>
                </>}
                <ToolToolbarStat>{inspection ? `${inspection.pageCount} pages · ${inspection.pagesNeedingOcr} needing OCR` : 'No file'}</ToolToolbarStat>
            </>}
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
            showResultAd={false}
        >
            <PdfPreviewProvider>
                <div className="mx-auto max-w-5xl">
                {result ? <div data-tool-result tabIndex={-1} className="outline-none"><FileResult title="Your searchable PDF is ready" icon={<Download className="mx-auto text-emerald-600" size={44}/>} filename={result.filename} size={result.fileSize} metrics={[{label: 'Pages', value: String(result.pageCount)}, {label: 'Recognized characters', value: result.recognizedCharacters.toLocaleString()}, {label: 'Language', value: result.language.toUpperCase()}]} downloadUrl={result.downloadUrl} downloadLabel="Download searchable PDF" onDownload={() => track('download_started', {tool: 'ocr_pdf'})} actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} startAgainLabel="OCR another PDF" onStartAgain={reset}/>}/></div>
                    : !inspection ? <form onSubmit={inspect}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)} · max ${limits.maxPages} pages`}>
                            <button type="submit" disabled={!upload.data.file || upload.processing} className="mx-auto flex min-h-11 w-full max-w-2xl items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40">{upload.processing ? 'Inspecting PDF…' : 'Continue'}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form> : <form id="ocr-form" onSubmit={run}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={process.processing} inspection={inspection} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset}>
                            <ToolInlineNotice icon={<ScanText size={20}/>}>{statusCopy[inspection.textStatus]}</ToolInlineNotice>
                            {inspection.languages.length > 1 && <ToolSettingsSection title="OCR language" description="Keep this in sync with the language in the toolbar.">
                                <ToolField label="Language" htmlFor="ocr-language">
                                    <NativeSelect id="ocr-language" value={process.data.language} onChange={event => process.setData('language', event.target.value)}>
                                        {inspection.languages.map(language => <option value={language.code} key={language.code}>{language.label}</option>)}
                                    </NativeSelect>
                                </ToolField>
                            </ToolSettingsSection>}
                            <ToolSummaryLine>{inspection.pagesNeedingOcr} {inspection.pagesNeedingOcr === 1 ? 'page' : 'pages'} will receive a text layer in {languageLabel}.</ToolSummaryLine>
                            <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form>}
                </div>
            </PdfPreviewProvider>
        </ToolWorkbench>

        <ToolProgressDialog
            open={progressOpen}
            label="Running OCR"
            steps={[{title: 'Uploading PDF'}, {title: 'Running OCR'}, {title: 'Ready to download'}]}
            stage={stage}
            progress={upload.progress?.percentage ?? null}
            summary={progressSummary}
            result={dialogResult}
            errors={errors}
            ttlMinutes={limits.ttlMinutes}
            onClose={() => setProgressOpen(false)}
            onDownload={download}
            readyTitle="Your searchable PDF is ready"
            errorTitle="OCR could not be completed"
        />
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
