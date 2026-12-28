import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, RotateCcw, ScanText, X} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {OutputFileNameField} from '@/components/tools/pdf/output-file-name-field';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolInlineNotice, ToolOptionCards, ToolSelectField, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {UploadedPdfTable} from '@/components/tools/pdf/uploaded-pdf-table';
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
import type {AdConfig, OcrPdfInspection, OcrPdfLimits, OcrPdfResult, Seo, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: OcrPdfLimits; flash?: {ocrPdfInspection?: OcrPdfInspection | null; ocrPdfResult?: OcrPdfResult | null}};
type OcrPageMode = 'all' | 'selected';
type OcrProcess = {operation: string; capability: string; language: string; output_name: string; page_mode: OcrPageMode; selected_pages: string; deskew: boolean; rotate_pages: boolean};
const toolId = 'ocr-pdf';

const statusCopy: Record<OcrPdfInspection['textStatus'], string> = {
    image_only: 'This PDF has no selectable text yet. English OCR will add a searchable text layer.',
    mixed: 'This PDF mixes text and scanned pages. OCR will run on the pages that need it.',
    searchable: 'This PDF already has selectable text. OCR can still improve scanned areas.',
};

export default function OcrPdf({tool, relatedTools, seo, ads, limits, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<OcrProcess>({operation: '', capability: '', language: 'eng', output_name: '', page_mode: 'all', selected_pages: '', deskew: false, rotate_pages: false});
    const [inspection, setInspection] = useState<OcrPdfInspection | null>(flash?.ocrPdfInspection ?? null);
    const [result, setResult] = useState<OcrPdfResult | null>(flash?.ocrPdfResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [noticeDismissed, setNoticeDismissed] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const preserveOnInspect = useRef(false);
    const preserveLanguage = useRef<string | null>(null);

    useSingleFileToolPersistence({
        storageKey: 'tool:ocr',
        ttlMinutes: limits.ttlMinutes,
        upload, process, inspection, setInspection, result, setResult, setProgressOpen, sourceFormat, setSourceFormat,
    });

    useEffect(() => track('tool_viewed', {tool: 'ocr_pdf'}), []);
    useEffect(() => {
        const value = flash?.ocrPdfInspection;
        if (!value) {
            return;
        }
        const preserved = preserveOnInspect.current;
        const preferredLanguage = preserveLanguage.current;
        preserveOnInspect.current = false;
        preserveLanguage.current = null;
        setInspection(value);
        setNoticeDismissed(false);
        const language = preserved && preferredLanguage && value.languages.some(item => item.code === preferredLanguage)
            ? preferredLanguage
            : value.languages[0]?.code ?? 'eng';
        process.setData(data => ({
            ...data,
            operation: value.operation,
            capability: value.capability,
            language,
            output_name: data.output_name || fileStem(value.filename),
            page_mode: data.page_mode ?? 'all',
            selected_pages: data.selected_pages ?? '',
            deskew: data.deskew ?? false,
            rotate_pages: data.rotate_pages ?? false,
        }));
    }, [flash?.ocrPdfInspection]);
    useEffect(() => { const value = flash?.ocrPdfResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.ocrPdfResult]);

    const collectErrors = (values: Record<string, string>) => setErrors(Array.from(new Set(Object.values(values).filter((item): item is string => typeof item === 'string'))));
    const choose = (files: File[], format = 'pdf') => {
        const file = files[0];
        setErrors([]);
        setInspection(null);
        setResult(null);
        upload.setData('file', null);
        process.reset();
        process.setData({operation: '', capability: '', language: 'eng', output_name: '', page_mode: 'all', selected_pages: '', deskew: false, rotate_pages: false});
        setSourceFormat(null);
        setNoticeDismissed(false);
        preserveOnInspect.current = false;
        preserveLanguage.current = null;
        if (!file) return;
        if (file.size > limits.maxFileSizeBytes) return setErrors([`The PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return setErrors(['Please choose a PDF file.']);
        upload.setData('file', file);
        setSourceFormat(format);
        inspect(file);
    };
    const inspect = (file: File) => {
        setErrors([]);
        setProgressOpen(true);
        setStage('uploading');
        track('tool_started', {tool: 'ocr_pdf'});
        upload.transform(data => ({...data, file}));
        upload.post('/pdf/ocr/inspect', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { setProgressOpen(false); scrollToToolbar(); },
            onError: value => {
                preserveOnInspect.current = false;
                preserveLanguage.current = null;
                collectErrors(value);
                track('tool_failed', {tool: 'ocr_pdf'});
            },
            onFinish: () => setStage('idle'),
        });
    };
    const selectedPageNumbers = useMemo(() => inspection && (process.data.page_mode ?? 'all') === 'selected' ? parsePageRange(process.data.selected_pages ?? '', inspection.pageCount) : [], [inspection, process.data.page_mode, process.data.selected_pages]);
    const run = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        if ((process.data.page_mode ?? 'all') === 'selected' && selectedPageNumbers.length === 0) {
            return setErrors(['Enter at least one valid page to OCR.']);
        }
        if ((process.data.page_mode ?? 'all') === 'selected' && pagesReceivingText === 0) {
            return setErrors(['Choose at least one page that needs OCR.']);
        }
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
            onError: value => {
                collectErrors(value);
                track('tool_failed', {tool: 'ocr_pdf'});
            },
            onFinish: () => setStage('idle'),
        });
    };
    const keepEditing = () => {
        setProgressOpen(false);
        setResult(null);
        setErrors([]);
        if (!upload.data.file) {
            reset();

            return;
        }
        preserveLanguage.current = process.data.language;
        preserveOnInspect.current = true;
        setInspection(null);
        inspect(upload.data.file);
    };
    const reset = () => { upload.reset(); upload.setData('file', null); process.reset(); process.setData({operation: '', capability: '', language: 'eng', output_name: '', page_mode: 'all', selected_pages: '', deskew: false, rotate_pages: false}); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); setNoticeDismissed(false); preserveOnInspect.current = false; preserveLanguage.current = null; if (fileInput.current) { fileInput.current.value = ''; } };
    const closeDialog = () => { if (upload.processing || process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'ocr_pdf'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const languageLabel = inspection?.languages.find(language => language.code === process.data.language)?.label ?? process.data.language.toUpperCase();
    const pagesReceivingText = inspection
        ? ((process.data.page_mode ?? 'all') === 'selected'
            ? (inspection.pagesNeedingOcrList
                ? selectedPageNumbers.filter(page => inspection.pagesNeedingOcrList?.includes(page)).length
                : Math.min(selectedPageNumbers.length, inspection.pagesNeedingOcr))
            : inspection.pagesNeedingOcr)
        : 0;
    const pageSelectionReady = (process.data.page_mode ?? 'all') !== 'selected' || selectedPageNumbers.length > 0;
    const selectionHasOcrPages = (process.data.page_mode ?? 'all') !== 'selected' || pagesReceivingText > 0;
    const canSubmit = Boolean(inspection) && !process.processing && pageSelectionReady && selectionHasOcrPages;
    const submitLabel = upload.processing ? 'Uploading PDF…' : process.processing ? 'Running OCR…' : 'Run OCR';
    const submitButton = <button type="submit" form="ocr-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${result.recognizedCharacters.toLocaleString()} characters recognized`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Recognized characters', value: result.recognizedCharacters.toLocaleString()}, {label: 'Language', value: result.language.toUpperCase()}],
        downloadUrl: result.downloadUrl,
        downloadLabel: `Download ${result.filename}`,
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${inspection.pagesNeedingOcr} needing OCR` : 'Preparing your PDF';
    const busy = upload.processing || process.processing;
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !busy;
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
        description="Make scanned PDF text searchable and selectable."
        empty={!inspection && !upload.data.file}
        emptyTitle="Add a PDF to start"
        emptyDescription="OCR PDF works on scanned or image PDFs. Your settings appear here once a file is in."
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={busy || Boolean(result)}
        actions={<>
            {!inspection ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={busy}>Add PDF</ToolSidebarPrimaryButton>
            </> : <>
                <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result)}>{submitLabel}</ToolSidebarPrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={busy || Boolean(result)}><FilePlus2 aria-hidden="true" size={15}/>Replace</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={busy}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                </div>
                <ToolSidebarFileSummary filename={inspection.filename}>{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} · {inspection.pagesNeedingOcr} needing OCR</ToolSidebarFileSummary>
            </>}
        </>}
    >
        {inspection && <>
            <OutputFileNameField
                id="ocr-output-name"
                title="Output file name"
                value={process.data.output_name ?? ''}
                onChange={value => process.setData('output_name', value)}
                extension="pdf"
                placeholder={fileStem(inspection.filename)}
                help="Name the searchable PDF that downloads."
                disabled={process.processing}
            />
            <ToolSidebarSection title="Pages to OCR">
                <ToolOptionCards
                    label="Pages to OCR"
                    name="ocr-page-mode"
                    value={process.data.page_mode ?? 'all'}
                    onChange={value => process.setData('page_mode', value as OcrPageMode)}
                    options={[{value: 'all', label: 'All pages'}, {value: 'selected', label: 'Selected pages'}]}
                    columns={2}
                    disabled={process.processing}
                    hideLabel
                />
                {(process.data.page_mode ?? 'all') === 'selected' && <div className="mt-3">
                    <label htmlFor="ocr-selected-pages" className="text-sm font-medium">Pages to OCR</label>
                    <input
                        id="ocr-selected-pages"
                        value={process.data.selected_pages ?? ''}
                        onChange={event => process.setData('selected_pages', event.target.value)}
                        placeholder={`1-${inspection.pageCount}`}
                        disabled={process.processing}
                        className="mt-1.5 w-full rounded-lg border px-3 py-2"
                    />
                    <p className="mt-1 text-sm leading-6 text-slate-600">Pages 1–{inspection.pageCount}; ranges and comma-separated pages are supported.</p>
                </div>}
            </ToolSidebarSection>
            <ToolSidebarSection title="Page cleanup">
                <div className="grid gap-2.5">
                    <label htmlFor="ocr-deskew" className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 transition-colors hover:border-slate-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-secondary">
                        <input
                            id="ocr-deskew"
                            type="checkbox"
                            checked={process.data.deskew ?? false}
                            onChange={event => process.setData('deskew', event.target.checked)}
                            disabled={process.processing}
                            className="mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-brand-secondary"
                        />
                        <span className="min-w-0">
                            <span className="block text-sm font-semibold text-brand-heading">Deskew pages</span>
                            <span className="mt-0.5 block text-xs leading-5 text-slate-500">Straighten tilted scans before OCR.</span>
                        </span>
                    </label>
                    <label htmlFor="ocr-rotate-pages" className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 transition-colors hover:border-slate-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-secondary">
                        <input
                            id="ocr-rotate-pages"
                            type="checkbox"
                            checked={process.data.rotate_pages ?? false}
                            onChange={event => process.setData('rotate_pages', event.target.checked)}
                            disabled={process.processing}
                            className="mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-brand-secondary"
                        />
                        <span className="min-w-0">
                            <span className="block text-sm font-semibold text-brand-heading">Auto-rotate pages</span>
                            <span className="mt-0.5 block text-xs leading-5 text-slate-500">Detect sideways scans and correct orientation.</span>
                        </span>
                    </label>
                </div>
            </ToolSidebarSection>
        </>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={inspection?.filename ?? upload.data.file?.name ?? tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        emptyTitle="Add a PDF to start"
        emptySummary="Takes PDF · add one file"
        hasTask={Boolean(inspection)}
        summary={inspection ? `1 file · ${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'}` : undefined}
        busy={busy}
        busyLabel={submitLabel}
        detail={inspection?.filename ?? upload.data.file?.name}
        progress={upload.progress?.percentage ?? null}
        onNewTask={reset}
        newTaskDisabled={busy}
        primaryAction={!inspection || result ? undefined : submitButton}
        onCancel={closeDialog}
    />;

    return <AppLayout showHeader={false} showFooter={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/workspace/ocr" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Make scanned PDF text searchable."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={!inspection && !upload.data.file}
            formId="ocr-form"
            onSubmit={run}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label={inspection ? 'Running OCR' : 'Uploading and inspecting PDF'}
                steps={[{title: 'Uploading PDF'}, {title: inspection ? 'Running OCR' : 'Inspecting PDF'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${inspection.pagesNeedingOcr} needing OCR`}] : upload.data.file ? [{name: upload.data.file.name, meta: formatFileSize(upload.data.file.size)}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={keepEditing}
                relatedTools={relatedTools}
                onDownload={download}
                readyTitle="Your searchable PDF is ready"
                errorTitle={inspection ? 'OCR could not be completed' : 'The PDF could not be inspected'}
            />
            ) : <>
            <PdfPreviewProvider>
                {!inspection ? <div className="w-full">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatNoteFileSize(limits.maxFileSizeBytes)} · max ${limits.maxPages} pages · deleted after ${limits.ttlMinutes} min`} >
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <div className="mx-auto w-full max-w-4xl space-y-4">
                        {!noticeDismissed && <div className="relative">
                            <ToolInlineNotice icon={<ScanText size={18}/>} className="pr-12">{statusCopy[inspection.textStatus]}</ToolInlineNotice>
                            <button
                                type="button"
                                onClick={() => setNoticeDismissed(true)}
                                aria-label="Dismiss OCR scan notice"
                                title="Dismiss"
                                className="absolute right-2 top-2 grid size-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-(--surface)/70 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                            >
                                <X aria-hidden="true" size={16} strokeWidth={2}/>
                            </button>
                        </div>}
                        <UploadedPdfTable
                            file={upload.data.file}
                            format={sourceFormat}
                            filename={inspection.filename}
                            fileSize={inspection.fileSize}
                            pageCount={inspection.pageCount}
                            status={inspection.textStatus === 'searchable'
                                ? {label: 'Searchable text', tone: 'emerald'}
                                : inspection.textStatus === 'mixed'
                                    ? {label: 'Mixed · OCR', tone: 'amber'}
                                    : {label: 'Scanned · OCR', tone: 'amber'}}
                            disabled={process.processing}
                            relatedTools={relatedTools}
                            allAppsRoute="/workspace"
                            footerNote="Adds a searchable text layer"
                            onReplace={openPicker}
                            onRemove={reset}
                        >
                            <button type="submit" disabled={!canSubmit} className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </UploadedPdfTable>
                        <section aria-label="OCR settings" className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
                            <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
                                <div>
                                    {inspection.languages.length > 1
                                        ? <ToolSelectField label="OCR language" id="ocr-language" value={process.data.language} onValueChange={value => process.setData('language', value)} disabled={process.processing} options={inspection.languages.map(language => ({value: language.code, label: language.label}))}/>
                                        : <p className="text-sm leading-6 text-slate-600">OCR language: <strong className="font-semibold text-brand-strong">{languageLabel}</strong></p>}
                                </div>
                                <div>
                                    <ToolSummaryLine tone={(process.data.page_mode ?? 'all') === 'selected' && pagesReceivingText === 0 ? 'amber' : 'brand'}>
                                        {pagesReceivingText} {pagesReceivingText === 1 ? 'page' : 'pages'} will receive a text layer in {languageLabel}.
                                    </ToolSummaryLine>
                                    {(process.data.page_mode ?? 'all') === 'selected' && pagesReceivingText === 0 && <p className="mt-1 text-sm leading-6 text-amber-800">Choose at least one page that needs OCR.</p>}
                                </div>
                            </div>
                        </section>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div>}
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
