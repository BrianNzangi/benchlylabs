import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, Info, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {OutputFileNameField} from '@/components/tools/pdf/output-file-name-field';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolInlineNotice, ToolOptionCards, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {UploadedPdfTable} from '@/components/tools/pdf/uploaded-pdf-table';
import {ToolSidebar, ToolSidebarFileSummary, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize} from '@/lib/format-file-size';
import {fileStem} from '@/lib/file-name';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import {parsePageRange} from '@/lib/page-range';
import {track} from '@/lib/analytics';
import {useSingleFileToolPersistence} from '@/lib/tool-persistence';
import type {AdConfig, PdfToJpgLimits, PdfToJpgResult, Seo, SplitInspection, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: PdfToJpgLimits; flash?: {pdfToJpgInspection?: SplitInspection | null; pdfToJpgResult?: PdfToJpgResult | null}};
type PageMode = 'all' | 'selected';
type Quality = 'standard' | 'high';
const toolId = 'pdf-to-jpg';

const qualities: {value: Quality; label: string; detail: string}[] = [
    {value: 'standard', label: 'Standard', detail: 'Smaller images for sharing and previews.'},
    {value: 'high', label: 'High', detail: 'Sharper images with a larger file size.'},
];
const sizeMb = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;

function durationLabel(minutes: number): string {
    if (minutes % 60 === 0) {
        const hours = minutes / 60;

        return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    }

    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
}

function PdfToJpgLimitsInfo({limits}: {limits: PdfToJpgLimits}) {
    return <span className="group relative inline-flex items-center">
        <span
            tabIndex={0}
            aria-label="View conversion limits"
            aria-describedby="to-jpg-limits-tooltip"
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-medium text-slate-500 transition-colors hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
        >
            <Info aria-hidden="true" size={15} className="shrink-0 text-brand-secondary"/>
            Limits
        </span>
        <span id="to-jpg-limits-tooltip" role="tooltip" className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-xl border bg-white p-3 text-left text-xs font-medium normal-case text-slate-600 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
            <span className="block font-semibold text-brand-heading">Conversion limits</span>
            <span className="mt-1.5 block space-y-1">
                <span className="block"><strong className="font-semibold text-slate-700">Pages:</strong> Max {limits.maxRenderPages} per PDF</span>
                <span className="block"><strong className="font-semibold text-slate-700">Size:</strong> Max {sizeMb(limits.maxFileSizeBytes)} per PDF</span>
            </span>
        </span>
    </span>;
}

export default function PdfToJpg({tool, relatedTools, seo, ads, limits, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; page_mode: PageMode; selected_pages: string; quality: Quality; output_name: string}>({operation: '', capability: '', page_mode: 'all', selected_pages: '', quality: 'standard', output_name: ''});
    const [inspection, setInspection] = useState<SplitInspection | null>(flash?.pdfToJpgInspection ?? null);
    const [result, setResult] = useState<PdfToJpgResult | null>(flash?.pdfToJpgResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const preserveOnInspect = useRef(false);
    const preserveOptions = useRef<{page_mode: PageMode; selected_pages: string; quality: Quality} | null>(null);
    const pages = useMemo(() => inspection ? (process.data.page_mode === 'all' ? Array.from({length: inspection.pageCount}, (_, index) => index + 1) : parsePageRange(process.data.selected_pages, inspection.pageCount)) : [], [inspection, process.data.page_mode, process.data.selected_pages]);
    const overLimit = pages.length > limits.maxRenderPages;
    const allUnavailable = Boolean(inspection && inspection.pageCount > limits.maxRenderPages);
    const quality = qualities.find(item => item.value === process.data.quality) ?? qualities[0];

    useSingleFileToolPersistence({
        storageKey: 'tool:to-jpg',
        ttlMinutes: limits.ttlMinutes,
        upload, process, inspection, setInspection, result, setResult, setProgressOpen, sourceFormat, setSourceFormat,
    });

    useEffect(() => track('tool_viewed', {tool: 'pdf_to_jpg'}), []);
    useEffect(() => {
        const value = flash?.pdfToJpgInspection;
        if (!value) {
            return;
        }
        const preserved = preserveOnInspect.current ? preserveOptions.current : null;
        preserveOnInspect.current = false;
        preserveOptions.current = null;
        setInspection(value);
        const defaultMode: PageMode = value.pageCount > limits.maxRenderPages ? 'selected' : 'all';
        const pageMode = preserved?.page_mode === 'all' && value.pageCount > limits.maxRenderPages ? 'selected' : preserved?.page_mode ?? defaultMode;
        process.setData(data => ({
            ...data,
            operation: value.operation,
            capability: value.capability,
            page_mode: pageMode,
            selected_pages: preserved?.selected_pages ?? '',
            quality: preserved?.quality ?? 'standard',
            output_name: data.output_name || fileStem(value.filename),
        }));
    }, [flash?.pdfToJpgInspection, limits.maxRenderPages]);
    useEffect(() => { const value = flash?.pdfToJpgResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.pdfToJpgResult]);

    const collectErrors = (values: Record<string, string>) => setErrors(Array.from(new Set(Object.values(values).filter((item): item is string => typeof item === 'string'))));
    const choose = (files: File[], format = 'pdf') => {
        const file = files[0];
        setErrors([]);
        setInspection(null);
        setResult(null);
        upload.setData('file', null);
        process.reset();
        process.setData('output_name', '');
        setSourceFormat(null);
        preserveOnInspect.current = false;
        preserveOptions.current = null;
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
        track('tool_started', {tool: 'pdf_to_jpg'});
        upload.transform(data => ({...data, file}));
        upload.post('/pdf/to-jpg/inspect', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { setProgressOpen(false); scrollToToolbar(); },
            onError: value => {
                preserveOnInspect.current = false;
                preserveOptions.current = null;
                collectErrors(value);
                track('tool_failed', {tool: 'pdf_to_jpg'});
            },
            onFinish: () => setStage('idle'),
        });
    };
    const convert = (event: FormEvent) => { event.preventDefault(); setErrors([]); if (!pages.length) return setErrors(['Enter at least one valid page to convert.']); if (overLimit) return setErrors([`You can convert up to ${limits.maxRenderPages} pages at a time.`]); setProgressOpen(true); setStage('processing'); process.post('/pdf/to-jpg/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {pdfToJpgResult?: PdfToJpgResult}).pdfToJpgResult; if (value) { setResult(value); track('tool_completed', {tool: 'pdf_to_jpg', converted_page_count: String(value.imageCount), quality_preset: process.data.quality, output_type: value.outputType}); } }, onError: value => { collectErrors(value); track('tool_failed', {tool: 'pdf_to_jpg'}); }, onFinish: () => setStage('idle')}); };
    const keepEditing = () => {
        setProgressOpen(false);
        setResult(null);
        setErrors([]);
        if (!upload.data.file) {
            reset();

            return;
        }
        preserveOptions.current = {page_mode: process.data.page_mode, selected_pages: process.data.selected_pages, quality: process.data.quality};
        preserveOnInspect.current = true;
        setInspection(null);
        inspect(upload.data.file);
    };
    const reset = () => { upload.reset(); upload.setData('file', null); process.reset(); process.setData({operation: '', capability: '', page_mode: 'all', selected_pages: '', quality: 'standard', output_name: ''}); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); preserveOnInspect.current = false; preserveOptions.current = null; if (fileInput.current) { fileInput.current.value = ''; } };
    const closeDialog = () => { if (upload.processing || process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf_to_jpg', output_type: result?.outputType ?? 'unknown'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const busy = upload.processing || process.processing;
    const hasFile = Boolean(upload.data.file || inspection);
    const canSubmit = Boolean(inspection) && !busy && pages.length > 0 && !overLimit;
    const submitLabel = upload.processing ? 'Reading PDF…' : process.processing ? 'Converting…' : 'Convert to JPG';
    const uploadNotes = `PDF · up to ${limits.maxRenderPages} pages (${sizeMb(limits.maxFileSizeBytes)} max) · Files auto-delete after ${durationLabel(limits.ttlMinutes)}`;
    const submitButton = <button type="submit" form="to-jpg-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.imageCount} ${result.imageCount === 1 ? 'image' : 'images'} · ${result.outputType.toUpperCase()}`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Images', value: String(result.imageCount)}, {label: 'Output', value: result.outputType.toUpperCase()}],
        downloadUrl: result.downloadUrl,
        downloadLabel: `Download ${result.filename}`,
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${pages.length} ${pages.length === 1 ? 'image' : 'images'} · ${quality.label}` : 'Preparing your PDF';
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
        description="Turn PDF pages into JPG images and download them instantly."
        empty={!hasFile}
        emptyTitle="Add a PDF to start"
        emptyDescription="PDF to JPG works on PDF files. Your settings appear here once a file is in."
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={busy || Boolean(result)}
        actions={<>
            {!hasFile ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Add PDF</ToolSidebarPrimaryButton>
            </> : !inspection ? <>
                <ToolSidebarPrimaryButton type="button" disabled>{submitLabel}</ToolSidebarPrimaryButton>
                <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={busy}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                <ToolSidebarFileSummary filename={upload.data.file?.name ?? 'Selected PDF'}>{upload.processing ? 'Inspecting pages…' : 'Preparing PDF…'}</ToolSidebarFileSummary>
            </> : <>
                <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result)}>{submitLabel}</ToolSidebarPrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={busy || Boolean(result)}><FilePlus2 aria-hidden="true" size={15}/>Replace</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={busy}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                </div>
                <ToolSidebarFileSummary filename={inspection.filename}>{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} · {formatFileSize(inspection.fileSize)}</ToolSidebarFileSummary>
            </>}
        </>}
    >
        {inspection && <>
            <OutputFileNameField
                id="to-jpg-output-name"
                title="Output file name"
                value={process.data.output_name ?? ''}
                onChange={value => process.setData('output_name', value)}
                extension={pages.length === 1 ? 'jpg' : 'zip'}
                placeholder={fileStem(inspection.filename)}
                help={pages.length === 1 ? 'Name the JPG image that downloads.' : 'Name the ZIP archive of JPG images.'}
                disabled={process.processing}
            />
            <ToolSidebarSection title="Pages" description="Choose which pages become images.">
                <ToolOptionCards label="Page scope" name="jpg-scope" value={process.data.page_mode} onChange={value => process.setData('page_mode', value as PageMode)} options={[{value: 'all', label: 'All pages', disabled: allUnavailable}, {value: 'selected', label: 'Selected pages'}]} columns={2} disabled={process.processing} hideLabel/>
                {allUnavailable && <ToolInlineNotice tone="amber" className="mt-3">This PDF has more than {limits.maxRenderPages} pages. Select specific pages instead.</ToolInlineNotice>}
                {process.data.page_mode === 'selected' && <div className="mt-3">
                    <label htmlFor="jpg-selection" className="text-sm font-medium">Pages to convert</label>
                    <input id="jpg-selection" value={process.data.selected_pages} onChange={event => process.setData('selected_pages', event.target.value)} placeholder="1,3-5,8" className="mt-1.5 w-full rounded-lg border px-3 py-2"/>
                    <p className="mt-1 text-sm leading-6 text-slate-600">Pages 1–{inspection.pageCount}; ranges and comma-separated pages are supported.</p>
                </div>}
            </ToolSidebarSection>
            <ToolSidebarSection title="Quality" description="Balance image detail against file size.">
                <ToolOptionCards label="Quality" name="jpg-quality" value={process.data.quality} onChange={value => process.setData('quality', value as Quality)} options={qualities} columns={1} disabled={process.processing} hideLabel/>
                <div className="mt-3"><ToolSummaryLine tone={overLimit ? 'red' : 'brand'}>{pages.length} {pages.length === 1 ? 'image' : 'images'} will be created{overLimit ? ` — reduce to ${limits.maxRenderPages} or fewer.` : '.'}</ToolSummaryLine></div>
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
        <FileWorkflowHandoff route="/workspace/to-jpg" acceptedFormats={['pdf']} acceptedTargets={['jpg']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Turn PDF pages into JPG images and download them instantly."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={!inspection && !upload.data.file}
            formId="to-jpg-form"
            onSubmit={convert}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label={inspection ? 'Rendering pages' : 'Uploading and inspecting PDF'}
                steps={[{title: 'Uploading PDF'}, {title: inspection ? 'Rendering pages' : 'Inspecting PDF'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : upload.data.file ? [{name: upload.data.file.name, meta: formatFileSize(upload.data.file.size)}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={keepEditing}
                relatedTools={relatedTools}
                onDownload={download}
                readyTitle={`Your ${result?.outputType === 'jpg' ? 'JPG is' : 'JPG images are'} ready`}
                errorTitle={inspection ? 'The pages were not converted' : 'The PDF could not be inspected'}
            />
            ) : <>
            <PdfPreviewProvider>
                {!inspection ? <div className="w-full">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={uploadNotes} notesExtra={<PdfToJpgLimitsInfo limits={limits}/>}>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <div className="mx-auto w-full max-w-4xl space-y-4">
                        <UploadedPdfTable
                            file={upload.data.file}
                            format={sourceFormat}
                            filename={inspection.filename}
                            fileSize={inspection.fileSize}
                            pageCount={inspection.pageCount}
                            status={{label: 'Ready', tone: 'emerald'}}
                            disabled={process.processing}
                            relatedTools={relatedTools}
                            allAppsRoute="/workspace"
                            footerNote="Each selected page becomes a JPG"
                            onReplace={openPicker}
                            onRemove={reset}
                        >
                            <button type="submit" disabled={!canSubmit} className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </UploadedPdfTable>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div>}
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
