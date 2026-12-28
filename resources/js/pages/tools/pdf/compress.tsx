import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileDropZone} from '@/components/tools/file-drop-zone';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {OutputFileNameField} from '@/components/tools/pdf/output-file-name-field';
import {UploadedDocumentTable} from '@/components/tools/pdf/uploaded-document-table';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolOptionCards} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolSidebar, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {formatFileSize, formatNoteFileSize} from '@/lib/format-file-size';
import {fileStem} from '@/lib/file-name';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import {useSingleFileToolPersistence} from '@/lib/tool-persistence';
import {claimFileHandoff, type FileActionManifest} from '@/lib/file-router';
import type {AdConfig, CompressPdfLimits, CompressPdfResult, Seo, SplitInspection, Tool} from '@/types';

type Level = 'balanced' | 'strong' | 'maximum';
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: CompressPdfLimits; fileActionManifest: FileActionManifest; flash?: {compressPdfInspection?: SplitInspection | null; compressPdfResult?: CompressPdfResult | null}};

const levels: {value: Level; label: string; detail: string}[] = [
    {value: 'balanced', label: 'Balanced', detail: 'Typically 30% – 50% smaller with good quality.'},
    {value: 'strong', label: 'Strong', detail: 'Typically 50% – 75% smaller with reduced image quality.'},
    {value: 'maximum', label: 'Maximum', detail: 'Typically 75% – 90%+ smaller with lowest quality.'},
];
const capitalize = (value: string) => value[0].toUpperCase() + value.slice(1);
const toolId = 'compress-pdf';

export default function CompressPdf({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; compression_level: Level; output_name: string}>({operation: '', capability: '', compression_level: 'balanced', output_name: ''});
    const [inspection, setInspection] = useState<SplitInspection | null>(flash?.compressPdfInspection ?? null);
    const [result, setResult] = useState<CompressPdfResult | null>(flash?.compressPdfResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const [retrying, setRetrying] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const preserveCompressionLevel = useRef<Level | null>(null);

    useSingleFileToolPersistence({
        storageKey: 'tool:compress',
        ttlMinutes: limits.ttlMinutes,
        upload, process, inspection, setInspection, result, setResult, setProgressOpen, sourceFormat, setSourceFormat,
    });

    useEffect(() => track('tool_viewed', {tool: 'compress_pdf'}), []);
    useEffect(() => { const value = flash?.compressPdfInspection; if (value) { setInspection(value); process.setData(data => ({...data, operation: value.operation, capability: value.capability, compression_level: preserveCompressionLevel.current ?? 'balanced', output_name: data.output_name || fileStem(value.filename)})); preserveCompressionLevel.current = null; } }, [flash?.compressPdfInspection]);
    useEffect(() => { const value = flash?.compressPdfResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.compressPdfResult]);

    const collectErrors = (values: Record<string, string>) => setErrors(Object.values(values).filter((item): item is string => typeof item === 'string'));
    const choose = (files: File[], format = 'pdf') => {
        const file = files[0];
        setErrors([]);
        setInspection(null);
        setResult(null);
        upload.setData('file', null);
        process.reset();
        process.setData('output_name', '');
        setSourceFormat(null);
        if (!file) return;
        if (file.size > limits.maxFileSizeBytes) return setErrors([`The PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return setErrors(['Please choose a PDF file.']);
        upload.setData('file', file);
        setSourceFormat(format);
        inspect(file);
    };
    useEffect(() => { const handoff = claimFileHandoff({route: '/workspace/compress', acceptedFormats: ['pdf']}); if (!handoff) return; choose([handoff.file], handoff.sourceFormat); track('universal_handoff_completed', {tool: 'compress_pdf', file_type: handoff.sourceFormat, output_format: 'same', origin: handoff.origin}); }, []);
    const inspect = (file: File) => { setErrors([]); track('tool_started', {tool: 'compress_pdf'}); upload.transform(data => ({...data, file})); upload.post('/pdf/compress/inspect', {forceFormData: true, preserveScroll: true, onSuccess: scrollToToolbar, onError: value => { collectErrors(value); track('tool_failed', {tool: 'compress_pdf'}); }}); };
    const compress = (event?: FormEvent) => { event?.preventDefault(); setErrors([]); setProgressOpen(true); setStage('processing'); process.post('/pdf/compress/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {compressPdfResult?: CompressPdfResult})?.compressPdfResult; if (value) { setResult(value); if (value.capability) process.setData('capability', value.capability); track(value.noReduction ? 'compression_no_reduction' : 'tool_completed', {tool: 'compress_pdf', compression_level: value.compressionLevel, percent_saved: String(value.percentSaved), result_status: value.noReduction ? 'no_reduction' : 'success'}); } }, onError: value => { collectErrors(value); track('tool_failed', {tool: 'compress_pdf'}); }, onFinish: () => setStage('idle')}); };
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
        router.post('/pdf/compress/process', {operation: process.data.operation, capability, compression_level: retryLevel, output_name: process.data.output_name}, {
            preserveScroll: true,
            onSuccess: page => {
                const value = (page.props.flash as {compressPdfResult?: CompressPdfResult})?.compressPdfResult;
                if (value) {
                    setResult(value);
                    process.setData({operation: process.data.operation, capability: value.capability ?? capability, compression_level: value.compressionLevel});
                    track(value.noReduction ? 'compression_no_reduction' : 'tool_completed', {tool: 'compress_pdf', compression_level: value.compressionLevel, percent_saved: String(value.percentSaved), result_status: value.noReduction ? 'no_reduction' : 'success'});
                }
            },
            onError: value => { collectErrors(value); track('tool_failed', {tool: 'compress_pdf'}); },
            onFinish: () => { setStage('idle'); setRetrying(false); },
        });
    };
    const reset = () => { upload.setData('file', null); process.setData({operation: '', capability: '', compression_level: 'balanced', output_name: ''}); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); setRetrying(false); if (fileInput.current) { fileInput.current.value = ''; } };
    const canSubmit = Boolean(inspection) && !upload.processing && !process.processing && !retrying;
    const hasUpload = Boolean(upload.data.file || inspection);
    const displayFilename = inspection?.filename ?? upload.data.file?.name ?? 'Selected file';
    const displayFileSize = inspection?.fileSize ?? upload.data.file?.size ?? 0;
    const cancelProcessing = () => {
        preserveCompressionLevel.current = process.data.compression_level;
        router.cancelAll();
        setProgressOpen(false);
        setStage('idle');
        setRetrying(false);
        setErrors([]);
        setResult(null);
        if (upload.data.file) {
            inspect(upload.data.file);
        } else {
            reset();
        }
    };
    const closeDialog = () => { if (process.processing || retrying) { cancelProcessing(); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'compress_pdf'}); if (result?.downloadUrl) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const submitLabel = upload.processing ? 'Uploading…' : process.processing ? 'Compressing…' : 'Compress PDF';
    const submitButton = <button id="compress-submit" type="submit" form="compress-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const compressedFilename = result?.filename ?? `${fileStem(inspection?.filename)}.pdf`;
    const dialogResult: ToolProgressResult | null = result ? {
        tone: result.success ? 'success' : 'warning',
        title: result.success ? 'Your compressed PDF is ready' : `This PDF is already well optimized${result.compressionLevel !== 'maximum' ? ` at the ${capitalize(result.compressionLevel)} level` : ''}.`,
        summary: result.success ? `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(result.originalSize)} → ${formatFileSize(result.compressedSize ?? 0)}` : (result.retryLevel ? `Try ${capitalize(result.retryLevel)} compression for a smaller file.` : 'Maximum compression is already applied.'),
        filename: result.success ? compressedFilename : (inspection?.filename ?? null),
        size: result.success ? (result.compressedSize ?? result.originalSize) : result.originalSize,
        metrics: result.success ? [
            {label: 'Original', value: formatFileSize(result.originalSize)},
            {label: 'Compressed', value: formatFileSize(result.compressedSize ?? 0)},
            {label: 'Saved', value: `${formatFileSize(result.bytesSaved)} · ${result.percentSaved}%`},
        ] : [
            {label: 'Original', value: formatFileSize(result.originalSize)},
            {label: 'Compression level', value: capitalize(result.compressionLevel)},
        ],
        originalSize: result.originalSize,
        resultSize: result.compressedSize ?? result.originalSize,
        savedBytes: result.bytesSaved,
        savedPercent: result.percentSaved,
        downloadUrl: result.success ? result.downloadUrl : null,
        downloadLabel: result.success ? `Download ${compressedFilename}` : 'Download PDF',
        expiresAt: result.success ? result.expiresAt : null,
    } : null;
    const successActions = result?.noReduction && result.retryLevel ? <div className="mt-5 space-y-3">
        <button type="button" onClick={retry} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">Try {capitalize(result.retryLevel)}</button>
    </div> : undefined;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;
    const sidebar = result && dialogResult ? <ToolResultSidebar
        tool={tool}
        toolId={toolId}
        result={dialogResult}
        relatedTools={relatedTools}
        ttlMinutes={limits.ttlMinutes}
        onDownload={download}
        onKeepEditing={result.success ? () => { setProgressOpen(false); setResult(null); } : undefined}
        onNewTask={reset}
        onDeleteFiles={reset}
    /> : <ToolSidebar
        title={tool.name}
        description="Reduce PDF file size while keeping your document usable."
        empty={!hasUpload}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={process.processing || retrying || Boolean(result)}
        actions={<>
            {!hasUpload ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Choose PDF</ToolSidebarPrimaryButton>
            </> : <>
                <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result) || upload.processing}>{submitLabel}</ToolSidebarPrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={upload.processing || process.processing || retrying || Boolean(result)}><FilePlus2 aria-hidden="true" size={15}/>Replace</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={upload.processing || process.processing || retrying}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                </div>
            </>}
        </>}
    >
        {inspection && <>
            <OutputFileNameField
                id="compress-output-name"
                title="Output file name"
                value={process.data.output_name ?? ''}
                onChange={value => process.setData('output_name', value)}
                extension="pdf"
                placeholder={fileStem(inspection.filename)}
                help="Name the compressed PDF that downloads."
                disabled={process.processing || retrying}
            />
            <ToolSidebarSection title="Compression level">
                <ToolOptionCards variant="radio" label="Compression level" name="compression-level" value={process.data.compression_level} onChange={value => process.setData('compression_level', value as Level)} options={levels.map(item => ({value: item.value, label: item.label, description: item.detail}))} columns={1} disabled={process.processing} hideLabel/>
            </ToolSidebarSection>
        </>}
    </ToolSidebar>;
    const busy = upload.processing || process.processing || retrying;
    const workspaceHeader = <ToolWorkspaceHeader
        title={displayFilename}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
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
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Reduce PDF file size while keeping your document usable."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={!inspection && !upload.data.file}
            formId="compress-form"
            onSubmit={compress}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Compressing PDF"
                steps={[{title: 'Uploading PDF'}, {title: 'Compressing and verifying'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={result?.success ? () => { setProgressOpen(false); setResult(null); } : undefined}
                relatedTools={relatedTools}
                onDownload={download}
                actions={successActions}
                readyTitle="Your compressed PDF is ready"
                errorTitle="The PDF was not compressed"
            />
            ) : <>
            <PdfPreviewProvider>
                {!hasUpload ? <div className="w-full">
                            <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatNoteFileSize(limits.maxFileSizeBytes)} · deleted after ${limits.ttlMinutes} min`} >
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
                                disabled={upload.processing || process.processing || retrying}
                                relatedTools={relatedTools}
                                onReplace={openPicker}
                                onRemove={reset}
                            />
                            <FileDropZone
                                variant="hero"
                                className="min-h-[16rem] lg:min-h-[16rem]"
                                media={<img src="/images/upload-file.png" alt="" width={428} height={233} className="h-20 w-auto sm:h-24"/>}
                                onFiles={files => choose(files)}
                                accept="application/pdf,.pdf"
                                disabled={upload.processing || process.processing || retrying}
                                actionLabel="Add files"
                                hint="drop or paste a file here"
                                aria-label="Add PDF files"
                            />
                            <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{process.processing ? 'Compressing…' : 'Compress PDF'}</button>
                            {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                        </div>}
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
