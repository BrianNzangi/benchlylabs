import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {Check, Download, FilePlus2, Minimize2} from 'lucide-react';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileResult} from '@/components/tools/file-result';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressDialog, type ToolProgressResult} from '@/components/tools/tool-progress-dialog';
import {ToolOptionCards, ToolSettingsSection, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolToolbarButton, ToolToolbarDivider, ToolToolbarStat} from '@/components/tools/tool-toolbar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {formatFileSize} from '@/lib/format-file-size';
import {claimFileHandoff, type FileActionManifest} from '@/lib/file-router';
import type {AdConfig, CompressPdfLimits, CompressPdfResult, Seo, SplitInspection, Tool} from '@/types';

type Level = 'balanced' | 'strong' | 'maximum';
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: CompressPdfLimits; fileActionManifest: FileActionManifest; flash?: {compressPdfInspection?: SplitInspection | null; compressPdfResult?: CompressPdfResult | null}};

const levels: {value: Level; label: string; detail: string}[] = [
    {value: 'balanced', label: 'Balanced', detail: 'Good quality with a smaller file.'},
    {value: 'strong', label: 'Strong', detail: 'Smaller file with reduced image quality.'},
    {value: 'maximum', label: 'Maximum', detail: 'Smallest practical file with more aggressive image compression.'},
];
const capitalize = (value: string) => value[0].toUpperCase() + value.slice(1);
const toolId = 'compress-pdf';

export default function CompressPdf({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; compression_level: Level}>({operation: '', capability: '', compression_level: 'balanced'});
    const [inspection, setInspection] = useState<SplitInspection | null>(flash?.compressPdfInspection ?? null);
    const [result, setResult] = useState<CompressPdfResult | null>(flash?.compressPdfResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [levelOpen, setLevelOpen] = useState(false);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [retrying, setRetrying] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const level = levels.find(item => item.value === process.data.compression_level) ?? levels[0];

    useEffect(() => track('tool_viewed', {tool: 'compress_pdf'}), []);
    useEffect(() => { const value = flash?.compressPdfInspection; if (value) { setInspection(value); process.setData({operation: value.operation, capability: value.capability, compression_level: 'balanced'}); } }, [flash?.compressPdfInspection]);
    useEffect(() => { if (flash?.compressPdfResult) setResult(flash.compressPdfResult); }, [flash?.compressPdfResult]);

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
    useEffect(() => { const handoff = claimFileHandoff({route: '/pdf/compress', acceptedFormats: ['pdf']}); if (!handoff) return; choose([handoff.file], handoff.sourceFormat); track('universal_handoff_completed', {tool: 'compress_pdf', file_type: handoff.sourceFormat, output_format: 'same', origin: handoff.origin}); }, []);
    const inspect = (event: FormEvent) => { event.preventDefault(); setErrors([]); track('tool_started', {tool: 'compress_pdf'}); upload.post('/pdf/compress/inspect', {forceFormData: true, preserveScroll: true, onError: value => { collectErrors(value); track('tool_failed', {tool: 'compress_pdf'}); }}); };
    const compress = (event?: FormEvent) => { event?.preventDefault(); setErrors([]); setProgressOpen(true); setStage('processing'); process.post('/pdf/compress/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {compressPdfResult?: CompressPdfResult})?.compressPdfResult; if (value) { setResult(value); if (value.capability) process.setData('capability', value.capability); track(value.noReduction ? 'compression_no_reduction' : 'tool_completed', {tool: 'compress_pdf', compression_level: value.compressionLevel, percent_saved: String(value.percentSaved), result_status: value.noReduction ? 'no_reduction' : 'success'}); if (value.noReduction) setProgressOpen(false); } }, onError: value => { collectErrors(value); track('tool_failed', {tool: 'compress_pdf'}); }, onFinish: () => setStage('idle')}); };
    const retry = () => {
        if (!result?.retryLevel || !result.capability) return;
        const capability = result.capability;
        const retryLevel = result.retryLevel;
        track('compression_retry', {tool: 'compress_pdf', compression_level: retryLevel});
        setErrors([]);
        setResult(null);
        setProgressOpen(true);
        setStage('processing');
        setRetrying(true);
        router.post('/pdf/compress/process', {operation: process.data.operation, capability, compression_level: retryLevel}, {
            preserveScroll: true,
            onSuccess: page => {
                const value = (page.props.flash as {compressPdfResult?: CompressPdfResult})?.compressPdfResult;
                if (value) {
                    setResult(value);
                    process.setData({operation: process.data.operation, capability: value.capability ?? capability, compression_level: value.compressionLevel});
                    track(value.noReduction ? 'compression_no_reduction' : 'tool_completed', {tool: 'compress_pdf', compression_level: value.compressionLevel, percent_saved: String(value.percentSaved), result_status: value.noReduction ? 'no_reduction' : 'success'});
                    if (value.noReduction) setProgressOpen(false);
                }
            },
            onError: value => { collectErrors(value); track('tool_failed', {tool: 'compress_pdf'}); },
            onFinish: () => { setStage('idle'); setRetrying(false); },
        });
    };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); setRetrying(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'compress_pdf'}); if (result?.downloadUrl) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } setProgressOpen(false); };
    const openPicker = () => fileInput.current?.click();

    const submitLabel = upload.processing ? 'Uploading…' : process.processing ? 'Compressing…' : 'Compress PDF';
    const submitButton = <button id="compress-submit" type="submit" form="compress-form" disabled={!inspection || process.processing || retrying} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result?.success && result.downloadUrl ? {
        filename: `compressed-${inspection?.filename ?? 'document.pdf'}`,
        size: result.compressedSize ?? result.originalSize,
        metrics: [
            {label: 'Original', value: formatFileSize(result.originalSize)},
            {label: 'Compressed', value: formatFileSize(result.compressedSize ?? 0)},
            {label: 'Saved', value: `${formatFileSize(result.bytesSaved)} · ${result.percentSaved}%`},
        ],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download PDF',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;

    return <AppLayout showHeader={false}><SeoHead seo={seo}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Reduce PDF file size while keeping your document usable."
            ads={ads}
            actions={result ? undefined : submitButton}
            toolbar={result ? undefined : <>
                <ToolToolbarButton icon={<FilePlus2 aria-hidden="true" size={16}/>} onClick={openPicker} disabled={upload.processing || process.processing}>Replace file</ToolToolbarButton>
                <ToolToolbarDivider/>
                <Popover open={levelOpen} onOpenChange={setLevelOpen}>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<Minimize2 aria-hidden="true" size={16}/>} disabled={!inspection || process.processing} aria-haspopup="dialog" aria-expanded={levelOpen}>Compression level</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 p-1" align="start">
                        <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">Compression level</p>
                        {levels.map(item => <button key={item.value} type="button" onClick={() => { process.setData('compression_level', item.value); setLevelOpen(false); }} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                            <span>{item.label}</span>
                            {process.data.compression_level === item.value && <Check aria-hidden="true" size={15}/>}
                        </button>)}
                    </PopoverContent>
                </Popover>
                <ToolToolbarStat>{inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : 'No file'}</ToolToolbarStat>
            </>}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How to compress a PDF" steps={['Upload your PDF.', 'Choose a compression level.', 'Select Compress PDF.', 'Compare the file sizes.', 'Download the smaller PDF.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">Compression keeps the text readable and lowers the size of embedded images. Review the result before sharing it.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="What compression changes" items={['Balanced keeps good quality while shrinking images and redundant data.', 'Strong reduces image quality further for a smaller file.', 'Maximum applies the most aggressive practical image compression.', 'The original file on your device is never modified; you receive a new PDF.']}/>
                <ToolLimits items={[{label: 'Format', value: 'PDF only'}, {label: 'Max pages', value: limits.maxPages}, {label: 'Per file', value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Email attachments', 'Portal uploads', 'Application forms', 'Archive storage', 'Faster sharing']}/>
                <ToolFaq faqs={[
                    {question: 'Will compressing reduce quality?', answer: 'Balanced keeps good quality. Strong and Maximum reduce image quality more aggressively to create a smaller file. Text remains selectable.'},
                    {question: 'Can I compress the same PDF twice?', answer: 'Yes, but each pass can reduce quality further. Start from the original file when you want to try another level.'},
                    {question: 'Can I compress an encrypted PDF?', answer: 'Encrypted PDFs must be unlocked first with Unlock PDF. Password-protected files are rejected before compression.'},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and the compressed PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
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
                {result?.success ? <div data-tool-result tabIndex={-1} className="outline-none"><FileResult title="Your PDF is ready" icon={<Download className="mx-auto text-emerald-600" size={44}/>} metrics={[{label: 'Original', value: formatFileSize(result.originalSize)}, {label: 'Compressed', value: formatFileSize(result.compressedSize ?? 0)}, {label: 'Saved', value: `${formatFileSize(result.bytesSaved)} · ${result.percentSaved}%`}]} downloadUrl={result.downloadUrl} downloadLabel="Download PDF" onDownload={() => track('download_started', {tool: 'compress_pdf'})} actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} startAgainLabel="Compress another PDF" onStartAgain={reset}/>}/></div>
                    : result?.noReduction ? <section data-tool-result tabIndex={-1} className="mx-auto max-w-2xl rounded-xl border border-amber-200 bg-amber-50 p-6 text-center outline-none"><Minimize2 className="mx-auto text-amber-700" size={44}/><h2 className="mt-3 text-2xl font-bold">This PDF is already well optimized{result.compressionLevel !== 'maximum' ? ` at the ${capitalize(result.compressionLevel)} level` : ''}.</h2>{result.retryLevel && <><p className="mt-2 text-slate-600">Try {capitalize(result.retryLevel)} compression for a smaller file.</p><button type="button" onClick={retry} className="mt-5 rounded-lg bg-brand-secondary px-6 py-3 font-semibold text-white">Try {capitalize(result.retryLevel)}</button></>}<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} startAgainLabel="Choose another PDF" onStartAgain={reset}/></section>
                        : !inspection ? <form onSubmit={inspect}>
                            <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)}`}>
                                <button type="submit" disabled={!upload.data.file || upload.processing} className="mx-auto flex min-h-11 w-full max-w-2xl items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40">{upload.processing ? 'Uploading and inspecting…' : 'Continue'}</button>
                            </ToolSingleFileStage>
                            {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                        </form> : <form id="compress-form" onSubmit={compress}>
                            <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={process.processing} inspection={inspection} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset}>
                                <ToolSettingsSection title="Compression level" description="Choose how much quality to trade for a smaller file.">
                                    <ToolOptionCards label="Compression level" name="compression-level" value={process.data.compression_level} onChange={value => process.setData('compression_level', value as Level)} options={levels.map(item => ({value: item.value, label: item.label, description: item.detail}))} disabled={process.processing}/>
                                </ToolSettingsSection>
                                <ToolSummaryLine>{level.label}: {level.detail}</ToolSummaryLine>
                                <button type="submit" disabled={process.processing} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{process.processing ? 'Compressing…' : 'Compress PDF'}</button>
                            </ToolSingleFileStage>
                            {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                        </form>}
                </div>
            </PdfPreviewProvider>
        </ToolWorkbench>

        <ToolProgressDialog
            open={progressOpen}
            label="Compressing PDF"
            steps={[{title: 'Uploading PDF'}, {title: 'Compressing and verifying'}, {title: 'Ready to download'}]}
            stage={stage}
            progress={upload.progress?.percentage ?? null}
            summary={progressSummary}
            result={dialogResult}
            errors={errors}
            ttlMinutes={limits.ttlMinutes}
            onClose={() => setProgressOpen(false)}
            onDownload={download}
            readyTitle="Your compressed PDF is ready"
            errorTitle="The PDF was not compressed"
        />
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
