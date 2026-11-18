import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {useForm} from '@inertiajs/react';
import {Check, Download, FilePlus2, ImageIcon} from 'lucide-react';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileResult} from '@/components/tools/file-result';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressDialog, type ToolProgressResult} from '@/components/tools/tool-progress-dialog';
import {ToolInlineNotice, ToolOptionCards, ToolSettingsSection, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolSegmentedControl, ToolToolbarButton, ToolToolbarDivider, ToolToolbarStat} from '@/components/tools/tool-toolbar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {formatFileSize} from '@/lib/format-file-size';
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
    const [qualityOpen, setQualityOpen] = useState(false);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const pages = useMemo(() => inspection ? (process.data.page_mode === 'all' ? Array.from({length: inspection.pageCount}, (_, index) => index + 1) : parsePageRange(process.data.selected_pages, inspection.pageCount)) : [], [inspection, process.data.page_mode, process.data.selected_pages]);
    const overLimit = pages.length > limits.maxRenderPages;
    const allUnavailable = Boolean(inspection && inspection.pageCount > limits.maxRenderPages);
    const quality = qualities.find(item => item.value === process.data.quality) ?? qualities[0];

    useEffect(() => track('tool_viewed', {tool: 'pdf_to_jpg'}), []);
    useEffect(() => { if (flash?.pdfToJpgInspection) { setInspection(flash.pdfToJpgInspection); process.setData({operation: flash.pdfToJpgInspection.operation, capability: flash.pdfToJpgInspection.capability, page_mode: flash.pdfToJpgInspection.pageCount > limits.maxRenderPages ? 'selected' : 'all', selected_pages: '', quality: 'standard'}); } }, [flash?.pdfToJpgInspection]);
    useEffect(() => { if (flash?.pdfToJpgResult) setResult(flash.pdfToJpgResult); }, [flash?.pdfToJpgResult]);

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
    const inspect = (event: FormEvent) => { event.preventDefault(); setErrors([]); track('tool_started', {tool: 'pdf_to_jpg'}); upload.post('/pdf/to-jpg/inspect', {forceFormData: true, preserveScroll: true, onError: (value) => { collectErrors(value); track('tool_failed', {tool: 'pdf_to_jpg'}); }}); };
    const convert = (event: FormEvent) => { event.preventDefault(); setErrors([]); if (!pages.length) return setErrors(['Enter at least one valid page to convert.']); if (overLimit) return setErrors([`You can convert up to ${limits.maxRenderPages} pages at a time.`]); setProgressOpen(true); setStage('processing'); process.post('/pdf/to-jpg/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {pdfToJpgResult?: PdfToJpgResult}).pdfToJpgResult; if (value) { setResult(value); track('tool_completed', {tool: 'pdf_to_jpg', converted_page_count: String(value.imageCount), quality_preset: process.data.quality, output_type: value.outputType}); } }, onError: value => { collectErrors(value); track('tool_failed', {tool: 'pdf_to_jpg'}); }, onFinish: () => setStage('idle')}); };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf_to_jpg', output_type: result?.outputType ?? 'unknown'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } setProgressOpen(false); };
    const openPicker = () => fileInput.current?.click();

    const canSubmit = Boolean(inspection) && !process.processing && pages.length > 0 && !overLimit;
    const submitLabel = process.processing ? 'Converting…' : 'Convert to JPG';
    const submitButton = <button type="submit" form="to-jpg-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Images', value: String(result.imageCount)}, {label: 'Output', value: result.outputType.toUpperCase()}],
        downloadUrl: result.downloadUrl,
        downloadLabel: result.outputType === 'jpg' ? 'Download JPG' : 'Download ZIP',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${pages.length} ${pages.length === 1 ? 'image' : 'images'} · ${quality.label}` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;

    return <AppLayout showHeader={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/to-jpg" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Turn PDF pages into JPG images and download them instantly."
            ads={ads}
            actions={result ? undefined : submitButton}
            toolbar={result ? undefined : <>
                <ToolToolbarButton icon={<FilePlus2 aria-hidden="true" size={16}/>} onClick={openPicker} disabled={upload.processing || process.processing}>Replace file</ToolToolbarButton>
                <ToolToolbarDivider/>
                <ToolSegmentedControl label="Page scope" value={process.data.page_mode} onChange={value => process.setData('page_mode', value as PageMode)} options={[{value: 'all', label: 'All pages', disabled: allUnavailable}, {value: 'selected', label: 'Selected'}]}/>
                <Popover open={qualityOpen} onOpenChange={setQualityOpen}>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<ImageIcon aria-hidden="true" size={16}/>} disabled={!inspection || process.processing} aria-haspopup="dialog" aria-expanded={qualityOpen}>Quality</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-56 p-1" align="start">
                        <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">Image quality</p>
                        {qualities.map(item => <button key={item.value} type="button" onClick={() => { process.setData('quality', item.value); setQualityOpen(false); }} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                            <span>{item.label}</span>
                            {process.data.quality === item.value && <Check aria-hidden="true" size={15}/>}
                        </button>)}
                    </PopoverContent>
                </Popover>
                <ToolToolbarStat>{inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : 'No file'}</ToolToolbarStat>
            </>}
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
            showResultAd={false}
        >
            <PdfPreviewProvider>
                <div className="mx-auto max-w-5xl">
                {result ? <div data-tool-result tabIndex={-1} className="outline-none"><FileResult title={`Your ${result.outputType === 'jpg' ? 'JPG is' : 'JPG images are'} ready`} icon={<Download className="mx-auto text-emerald-600" size={44}/>} metrics={[{label: 'Images', value: String(result.imageCount)}, {label: 'Total size', value: formatFileSize(result.fileSize)}]} downloadUrl={result.downloadUrl} downloadLabel={result.outputType === 'jpg' ? 'Download JPG' : 'Download ZIP'} onDownload={() => track('download_started', {tool: 'pdf_to_jpg', output_type: result.outputType})} note={`Files expire at ${new Date(result.expiresAt).toLocaleString()}.`} actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} startAgainLabel="Convert another PDF" onStartAgain={reset}/>}/></div>
                    : !inspection ? <form onSubmit={inspect}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)} · max ${limits.maxRenderPages} pages`}>
                            <button type="submit" disabled={!upload.data.file || upload.processing} className="mx-auto flex min-h-11 w-full max-w-2xl items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40">{upload.processing ? 'Inspecting PDF…' : 'Continue'}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form> : <form id="to-jpg-form" onSubmit={convert}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={process.processing} inspection={inspection} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset}>
                            <ToolSettingsSection title="Pages" description="Choose which pages become images.">
                                <ToolOptionCards label="Page scope" name="jpg-scope" value={process.data.page_mode} onChange={value => process.setData('page_mode', value as PageMode)} options={[{value: 'all', label: 'All pages', disabled: allUnavailable}, {value: 'selected', label: 'Selected pages'}]} columns={2} disabled={process.processing}/>
                                {allUnavailable && <ToolInlineNotice tone="amber" className="mt-3">This PDF has more than {limits.maxRenderPages} pages. Select specific pages instead.</ToolInlineNotice>}
                                {process.data.page_mode === 'selected' && <div className="mt-4">
                                    <label htmlFor="jpg-selection" className="font-medium">Pages to convert</label>
                                    <input id="jpg-selection" value={process.data.selected_pages} onChange={event => process.setData('selected_pages', event.target.value)} placeholder="1,3-5,8" className="mt-2 w-full rounded-lg border px-4 py-3"/>
                                    <p className="mt-1 text-sm text-slate-500">Pages 1–{inspection.pageCount}; ranges and comma-separated pages are supported.</p>
                                </div>}
                            </ToolSettingsSection>
                            <ToolSettingsSection title="Quality" description="Balance image detail against file size.">
                                <ToolOptionCards label="Quality" name="jpg-quality" value={process.data.quality} onChange={value => process.setData('quality', value as Quality)} options={qualities} columns={2} disabled={process.processing}/>
                            </ToolSettingsSection>
                            <ToolSummaryLine tone={overLimit ? 'red' : 'brand'}>{pages.length} {pages.length === 1 ? 'image' : 'images'} will be created{overLimit ? ` — reduce to ${limits.maxRenderPages} or fewer.` : '.'}</ToolSummaryLine>
                            <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form>}
                </div>
            </PdfPreviewProvider>
        </ToolWorkbench>

        <ToolProgressDialog
            open={progressOpen}
            label="Rendering pages"
            steps={[{title: 'Uploading PDF'}, {title: 'Rendering pages'}, {title: 'Ready to download'}]}
            stage={stage}
            progress={upload.progress?.percentage ?? null}
            summary={progressSummary}
            result={dialogResult}
            errors={errors}
            ttlMinutes={limits.ttlMinutes}
            onClose={() => setProgressOpen(false)}
            onDownload={download}
            readyTitle="Your JPG files are ready"
            errorTitle="The pages were not converted"
        />
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
