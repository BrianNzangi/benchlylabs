import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, FileOutput, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolInlineNotice, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolSidebar, ToolSidebarFileSummary, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {formatFileSize} from '@/lib/format-file-size';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import {claimFileHandoff, type FileActionManifest} from '@/lib/file-router';
import type {AdConfig, Seo, Tool, WordToPdfInspection, WordToPdfLimits, WordToPdfResult} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: WordToPdfLimits; fileActionManifest: FileActionManifest; flash?: {wordToPdfInspection?: WordToPdfInspection | null; wordToPdfResult?: WordToPdfResult | null}};
const toolId = 'word-to-pdf';
const accept = '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export default function WordToPdf({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm({operation: '', capability: ''});
    const [inspection, setInspection] = useState<WordToPdfInspection | null>(flash?.wordToPdfInspection ?? null);
    const [result, setResult] = useState<WordToPdfResult | null>(flash?.wordToPdfResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);

    useEffect(() => track('tool_viewed', {tool: 'word_to_pdf'}), []);
    useEffect(() => { if (flash?.wordToPdfInspection) { setInspection(flash.wordToPdfInspection); process.setData({operation: flash.wordToPdfInspection.operation, capability: flash.wordToPdfInspection.capability}); } }, [flash?.wordToPdfInspection]);
    useEffect(() => { const value = flash?.wordToPdfResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.wordToPdfResult]);

    const collectErrors = (values: Record<string, string>) => setErrors(Object.values(values).filter((item): item is string => typeof item === 'string'));
    const choose = (file: File | undefined, format = 'docx') => {
        setErrors([]);
        setInspection(null);
        setResult(null);
        upload.setData('file', null);
        process.reset();
        setSourceFormat(null);
        if (!file) return;
        if (!file.name.toLowerCase().endsWith('.docx')) return setErrors(['Only .docx Word documents are supported.']);
        if (file.size > limits.maxFileSizeBytes) return setErrors([`The DOCX must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
        upload.setData('file', file);
        setSourceFormat(format);
        inspect(file);
    };
    useEffect(() => { const handoff = claimFileHandoff({route: '/pdf/from-word', acceptedFormats: ['docx'], acceptedTargets: ['pdf']}); if (!handoff) return; choose(handoff.file, handoff.sourceFormat); track('universal_handoff_completed', {tool: 'word_to_pdf', file_type: handoff.sourceFormat, output_format: 'pdf', origin: handoff.origin}); }, []);
    const inspect = (file: File) => { setErrors([]); upload.transform(data => ({...data, file})); upload.post('/pdf/from-word/inspect', {forceFormData: true, preserveScroll: true, onSuccess: scrollToToolbar, onError: collectErrors}); };
    const convert = (event: FormEvent) => { event.preventDefault(); setErrors([]); setProgressOpen(true); setStage('processing'); process.post('/pdf/from-word/process', {preserveScroll: true, onError: collectErrors, onSuccess: page => { const value = (page.props.flash as {wordToPdfResult?: WordToPdfResult}).wordToPdfResult; if (value) { setResult(value); track('tool_completed', {tool: 'word_to_pdf', output_page_count: String(value.pageCount)}); } }, onFinish: () => setStage('idle')}); };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); };
    const closeDialog = () => { if (process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'word_to_pdf'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const canSubmit = Boolean(inspection) && !process.processing;
    const submitLabel = process.processing ? 'Converting…' : 'Convert to PDF';
    const submitButton = <button type="submit" form="from-word-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · converted in ${(result.durationMilliseconds / 1000).toFixed(1)}s`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Duration', value: `${(result.durationMilliseconds / 1000).toFixed(1)}s`}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download converted.pdf',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${formatFileSize(inspection.fileSize)} · ${inspection.characterCount.toLocaleString()} characters` : 'Preparing your DOCX';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;
    const packageFlags = inspection ? [
        {label: 'Tables', value: inspection.hasTables ? 'Yes' : 'No'},
        {label: 'Images', value: inspection.hasImages ? 'Yes' : 'No'},
        {label: 'Headers / footers', value: inspection.hasHeadersOrFooters ? 'Yes' : 'No'},
    ] : [];

    const sidebar = <ToolSidebar
        title={tool.name}
        description="Convert a DOCX document into a searchable PDF while preserving its layout."
        icon={tool.icon}
        footer={<>Files are deleted automatically after {limits.ttlMinutes} minutes.</>}
        settingsDisabled={process.processing || Boolean(result)}
        actions={<>
            {!inspection ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Choose DOCX</ToolSidebarPrimaryButton>
                <p className="text-xs leading-5 text-slate-500">Add a Word document to start. Settings appear here once the file is ready.</p>
            </> : <>
                <ToolSidebarPrimaryButton type="submit" disabled={!canSubmit || Boolean(result)}>{submitLabel}</ToolSidebarPrimaryButton>
                <div className="grid grid-cols-2 gap-2">
                    <ToolSidebarSecondaryButton type="button" onClick={openPicker} disabled={process.processing || Boolean(result)}><FilePlus2 aria-hidden="true" size={15}/>Replace</ToolSidebarSecondaryButton>
                    <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={process.processing}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
                </div>
                <ToolSidebarFileSummary filename={inspection.filename}>{formatFileSize(inspection.fileSize)} · {inspection.characterCount.toLocaleString()} characters</ToolSidebarFileSummary>
            </>}
        </>}
    >
        {inspection && <>
            <ToolSidebarSection title="Package summary" description="Measured during the security inspection.">
                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                    <div><dt className="text-slate-500">Characters</dt><dd className="font-semibold">{inspection.characterCount.toLocaleString()}</dd></div>
                    <div><dt className="text-slate-500">Embedded images</dt><dd className="font-semibold">{inspection.mediaCount}</dd></div>
                    {packageFlags.map(flag => <div key={flag.label}><dt className="text-slate-500">{flag.label}</dt><dd className="font-semibold">{flag.value}</dd></div>)}
                </dl>
                <ToolInlineNotice tone="emerald" icon={<FileOutput size={18}/>} className="mt-3">The document package passed security inspection. Page count will be measured after LibreOffice renders the PDF.</ToolInlineNotice>
                <div className="mt-3"><ToolSummaryLine>DOCX → PDF · {inspection.characterCount.toLocaleString()} characters ready to convert.</ToolSummaryLine></div>
            </ToolSidebarSection>
        </>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={tool.name}
        icon={tool.icon}
        hasTask={Boolean(inspection)}
        summary={inspection ? `${inspection.characterCount.toLocaleString()} characters` : undefined}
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
        <input ref={fileInput} type="file" accept={accept} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose(file); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Convert a DOCX document into a searchable PDF while preserving its layout."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={workspaceHeader}
            sidebar={sidebar}
            formId="from-word-form"
            onSubmit={convert}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How Word to PDF works" steps={['Upload a .docx document.', 'Wait while the package is screened for unsafe content.', 'Convert with LibreOffice.', 'Download the rendered PDF.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">Page count is measured after rendering, so it appears with the result rather than before conversion.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="Secure DOCX handling" items={['Packages are checked for ZIP abuse, macros, ActiveX and embedded objects.', 'Unsafe XML and network or local-file relationships are rejected.', 'Common text, images, tables, lists, links, headers and footers are preserved.', 'Missing server fonts may be substituted and can shift the layout.']}/>
                <ToolLimits items={[{label: 'Format', value: 'DOCX only'}, {label: 'Per file', value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`}, {label: 'Engine', value: 'LibreOffice'}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Contracts', 'Reports', 'Letters', 'CVs', 'Shareable drafts']}/>
                <ToolFaq faqs={[
                    {question: 'Are macros supported?', answer: 'No. Macro-enabled packages and active content are rejected before conversion.'},
                    {question: 'What happens to embedded objects?', answer: 'Unsafe embedded objects are rejected. Supported images and normal document content are converted.'},
                    {question: 'Why is the page count only shown after conversion?', answer: 'The PDF page count depends on how LibreOffice lays out the document, so it is measured from the rendered output.'},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and the PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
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
                label="Converting with LibreOffice"
                steps={[{title: 'Uploading DOCX'}, {title: 'Inspecting package'}, {title: 'Converting with LibreOffice'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${formatFileSize(inspection.fileSize)} · ${inspection.characterCount.toLocaleString()} characters`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onDownload={download}
                actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Convert another DOCX" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle="Your PDF is ready"
                errorTitle="The DOCX was not converted"
            />
            ) : <>
            <PdfPreviewProvider>
                {!inspection ? <div className="mx-auto max-w-3xl">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept={accept} disabled={upload.processing} onChoose={files => choose(files[0])} onReplace={file => choose(file)} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`DOCX only · up to ${formatFileSize(limits.maxFileSizeBytes)}`}>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept={accept} disabled={process.processing} inspection={inspection} showActions={false} onChoose={files => choose(files[0])} onReplace={file => choose(file)} onRemove={reset} notes={`DOCX only · up to ${formatFileSize(limits.maxFileSizeBytes)}`}>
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
