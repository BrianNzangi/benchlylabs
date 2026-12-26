import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolInlineNotice, ToolOptionCards, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolSidebar, ToolSidebarFileSummary, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize} from '@/lib/format-file-size';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import {parsePageRange} from '@/lib/page-range';
import {track} from '@/lib/analytics';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, PdfToJpgLimits, PdfToJpgResult, Seo, SplitInspection, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: PdfToJpgLimits; fileActionManifest: FileActionManifest; flash?: {pdfToJpgInspection?: SplitInspection | null; pdfToJpgResult?: PdfToJpgResult | null}};
type PageMode = 'all' | 'selected';
type Quality = 'standard' | 'high';
const toolId = 'pdf-to-jpg';

const qualities: {value: Quality; label: string; detail: string}[] = [
    {value: 'standard', label: 'Standard', detail: 'Smaller images for sharing and previews.'},
    {value: 'high', label: 'High', detail: 'Sharper images with a larger file size.'},
];

export default function PdfToJpg({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; page_mode: PageMode; selected_pages: string; quality: Quality}>({operation: '', capability: '', page_mode: 'all', selected_pages: '', quality: 'standard'});
    const [inspection, setInspection] = useState<SplitInspection | null>(flash?.pdfToJpgInspection ?? null);
    const [result, setResult] = useState<PdfToJpgResult | null>(flash?.pdfToJpgResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const pages = useMemo(() => inspection ? (process.data.page_mode === 'all' ? Array.from({length: inspection.pageCount}, (_, index) => index + 1) : parsePageRange(process.data.selected_pages, inspection.pageCount)) : [], [inspection, process.data.page_mode, process.data.selected_pages]);
    const overLimit = pages.length > limits.maxRenderPages;
    const allUnavailable = Boolean(inspection && inspection.pageCount > limits.maxRenderPages);
    const quality = qualities.find(item => item.value === process.data.quality) ?? qualities[0];

    useEffect(() => track('tool_viewed', {tool: 'pdf_to_jpg'}), []);
    useEffect(() => { if (flash?.pdfToJpgInspection) { setInspection(flash.pdfToJpgInspection); process.setData({operation: flash.pdfToJpgInspection.operation, capability: flash.pdfToJpgInspection.capability, page_mode: flash.pdfToJpgInspection.pageCount > limits.maxRenderPages ? 'selected' : 'all', selected_pages: '', quality: 'standard'}); } }, [flash?.pdfToJpgInspection]);
    useEffect(() => { const value = flash?.pdfToJpgResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.pdfToJpgResult]);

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
    const inspect = (file: File) => { setErrors([]); track('tool_started', {tool: 'pdf_to_jpg'}); upload.transform(data => ({...data, file})); upload.post('/pdf/to-jpg/inspect', {forceFormData: true, preserveScroll: true, onSuccess: scrollToToolbar, onError: (value) => { collectErrors(value); track('tool_failed', {tool: 'pdf_to_jpg'}); }}); };
    const convert = (event: FormEvent) => { event.preventDefault(); setErrors([]); if (!pages.length) return setErrors(['Enter at least one valid page to convert.']); if (overLimit) return setErrors([`You can convert up to ${limits.maxRenderPages} pages at a time.`]); setProgressOpen(true); setStage('processing'); process.post('/pdf/to-jpg/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {pdfToJpgResult?: PdfToJpgResult}).pdfToJpgResult; if (value) { setResult(value); track('tool_completed', {tool: 'pdf_to_jpg', converted_page_count: String(value.imageCount), quality_preset: process.data.quality, output_type: value.outputType}); } }, onError: value => { collectErrors(value); track('tool_failed', {tool: 'pdf_to_jpg'}); }, onFinish: () => setStage('idle')}); };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); };
    const closeDialog = () => { if (process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf_to_jpg', output_type: result?.outputType ?? 'unknown'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const canSubmit = Boolean(inspection) && !process.processing && pages.length > 0 && !overLimit;
    const submitLabel = process.processing ? 'Converting…' : 'Convert to JPG';
    const submitButton = <button type="submit" form="to-jpg-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.imageCount} ${result.imageCount === 1 ? 'image' : 'images'} · ${result.outputType.toUpperCase()}`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Images', value: String(result.imageCount)}, {label: 'Output', value: result.outputType.toUpperCase()}],
        downloadUrl: result.downloadUrl,
        downloadLabel: result.outputType === 'jpg' ? 'Download JPG' : 'Download ZIP',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${pages.length} ${pages.length === 1 ? 'image' : 'images'} · ${quality.label}` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;
    const sidebar = <ToolSidebar
        title={tool.name}
        description="Turn PDF pages into JPG images and download them instantly."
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
                <ToolSidebarFileSummary filename={inspection.filename}>{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} · {formatFileSize(inspection.fileSize)}</ToolSidebarFileSummary>
            </>}
        </>}
    >
        {inspection && <>
            <ToolSidebarSection title="Pages" description="Choose which pages become images.">
                <ToolOptionCards label="Page scope" name="jpg-scope" value={process.data.page_mode} onChange={value => process.setData('page_mode', value as PageMode)} options={[{value: 'all', label: 'All pages', disabled: allUnavailable}, {value: 'selected', label: 'Selected pages'}]} columns={2} disabled={process.processing} hideLabel/>
                {allUnavailable && <ToolInlineNotice tone="amber" className="mt-3">This PDF has more than {limits.maxRenderPages} pages. Select specific pages instead.</ToolInlineNotice>}
                {process.data.page_mode === 'selected' && <div className="mt-3">
                    <label htmlFor="jpg-selection" className="text-sm font-medium">Pages to convert</label>
                    <input id="jpg-selection" value={process.data.selected_pages} onChange={event => process.setData('selected_pages', event.target.value)} placeholder="1,3-5,8" className="mt-1.5 w-full rounded-lg border px-3 py-2"/>
                    <p className="mt-1 text-xs leading-5 text-slate-500">Pages 1–{inspection.pageCount}; ranges and comma-separated pages are supported.</p>
                </div>}
            </ToolSidebarSection>
            <ToolSidebarSection title="Quality" description="Balance image detail against file size.">
                <ToolOptionCards label="Quality" name="jpg-quality" value={process.data.quality} onChange={value => process.setData('quality', value as Quality)} options={qualities} columns={1} disabled={process.processing} hideLabel/>
                <div className="mt-3"><ToolSummaryLine tone={overLimit ? 'red' : 'brand'}>{pages.length} {pages.length === 1 ? 'image' : 'images'} will be created{overLimit ? ` — reduce to ${limits.maxRenderPages} or fewer.` : '.'}</ToolSummaryLine></div>
            </ToolSidebarSection>
        </>}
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
        <FileWorkflowHandoff route="/pdf/to-jpg" acceptedFormats={['pdf']} acceptedTargets={['jpg']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Turn PDF pages into JPG images and download them instantly."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={workspaceHeader}
            sidebar={sidebar}
            formId="to-jpg-form"
            onSubmit={convert}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How to convert a PDF to JPG" steps={['Upload your PDF.', 'Choose all pages or select specific pages.', 'Choose image quality.', 'Convert to JPG.', 'Download your JPG or ZIP file.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">A single page downloads as a JPG. Multiple pages download together in a ZIP archive.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="All pages or selected pages" items={['All pages renders every page in the PDF.', 'Selected pages renders only the pages you list, such as 1,3-5,8.', 'Standard quality creates smaller images; High keeps more detail.', 'The original PDF on your device is never modified.']}/>
                <ToolLimits items={[{label: 'Format', value: 'PDF only'}, {label: 'Max images', value: limits.maxRenderPages}, {label: 'Per file', value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Presentation slides', 'Social media previews', 'Website thumbnails', 'Design references', 'Sharing single pages']}/>
                <ToolFaq faqs={[
                    {question: 'What resolution do the JPGs use?', answer: 'Pages are rendered at a practical screen resolution. High quality keeps more detail and produces larger image files.'},
                    {question: 'Is transparency preserved?', answer: 'JPG does not support transparency. Transparent areas are filled with a solid background on the rendered page.'},
                    {question: 'Why is there a page limit?', answer: `Rendering is limited to ${limits.maxRenderPages} pages per run. For larger documents, convert the pages in smaller groups.`},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and the JPG or ZIP output are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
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
                label="Rendering pages"
                steps={[{title: 'Uploading PDF'}, {title: 'Rendering pages'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onDownload={download}
                actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Convert another PDF" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle={`Your ${result?.outputType === 'jpg' ? 'JPG is' : 'JPG images are'} ready`}
                errorTitle="The pages were not converted"
            />
            ) : <>
            <PdfPreviewProvider>
                {!inspection ? <div className="mx-auto max-w-3xl">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)} · max ${limits.maxRenderPages} pages`}>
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
