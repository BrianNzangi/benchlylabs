import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, Plus, RotateCcw, Trash2} from '@/components/icons';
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
import type {AdConfig, Seo, SplitInspection, SplitLimits, SplitResult, Tool} from '@/types';

type Range = {from: number; to: number};
type Mode = 'extract' | 'ranges' | 'every';
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: SplitLimits; fileActionManifest: FileActionManifest; flash?: {splitInspection?: SplitInspection | null; splitResult?: SplitResult | null}};

const modes: {value: Mode; label: string; detail: string}[] = [
    {value: 'extract', label: 'Extract pages', detail: 'Keep the pages you list in one new PDF.'},
    {value: 'ranges', label: 'Split by ranges', detail: 'Create a separate PDF for each range.'},
    {value: 'every', label: 'Every page', detail: 'Create one PDF per page.'},
];
const toolId = 'split-pdf';

export default function Split({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; mode: Mode; selection: string; ranges: Range[]}>({operation: '', capability: '', mode: 'extract', selection: '', ranges: [{from: 1, to: 1}]});
    const [inspection, setInspection] = useState<SplitInspection | null>(flash?.splitInspection ?? null);
    const [result, setResult] = useState<SplitResult | null>(flash?.splitResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);

    useEffect(() => track('tool_viewed', {tool: 'pdf_split'}), []);
    useEffect(() => { if (flash?.splitInspection) { setInspection(flash.splitInspection); process.setData(data => ({...data, operation: flash.splitInspection!.operation, capability: flash.splitInspection!.capability, ranges: [{from: 1, to: flash.splitInspection!.pageCount}]})); } }, [flash?.splitInspection]);
    useEffect(() => { const value = flash?.splitResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.splitResult]);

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
    const inspect = (file: File) => { setErrors([]); upload.transform(data => ({...data, file})); upload.post('/pdf/split/inspect', {forceFormData: true, preserveScroll: true, onSuccess: scrollToToolbar, onError: collectErrors}); };
    const split = (event: FormEvent) => { event.preventDefault(); setErrors([]); setProgressOpen(true); setStage('processing'); process.post('/pdf/split/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {splitResult?: SplitResult}).splitResult; if (value) { setResult(value); track('tool_completed', {tool: 'pdf_split', output_count: String(value.files.length)}); } }, onError: value => { collectErrors(value); track('tool_failed', {tool: 'pdf_split'}); }, onFinish: () => setStage('idle')}); };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); };
    const closeDialog = () => { if (process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf_split'}); const url = result?.downloadAllUrl ?? result?.files[0]?.downloadUrl; if (url) { const link = document.createElement('a'); link.href = url; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const mode = process.data.mode;
    const tooMany = inspection ? inspection.pageCount > limits.maxOutputs : false;
    const validRanges = process.data.ranges.filter(range => range.from >= 1 && range.to <= (inspection?.pageCount ?? 1) && range.from <= range.to);
    const extractedCount = inspection ? parsePageRange(process.data.selection, inspection.pageCount).length : 0;
    const outputCount = !inspection ? 0 : mode === 'extract' ? extractedCount : mode === 'ranges' ? validRanges.length : inspection.pageCount;
    const canSubmit = Boolean(inspection) && !process.processing && outputCount > 0 && !(mode === 'every' && tooMany);
    const submitLabel = process.processing ? 'Splitting…' : mode === 'extract' ? 'Extract pages' : mode === 'every' ? 'Split every page' : 'Split PDF';
    const submitButton = <button type="submit" form="split-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        title: `Your ${result.files.length === 1 ? 'PDF is' : 'files are'} ready`,
        summary: `${result.files.length} PDF${result.files.length === 1 ? '' : 's'} · ${formatFileSize(result.totalSize)}`,
        filename: result.files.length === 1 ? result.files[0].filename : null,
        size: result.files.length === 1 ? result.files[0].fileSize : result.totalSize,
        metrics: [{label: 'Files', value: String(result.files.length)}],
        files: result.files.map(file => ({id: file.id, filename: file.filename, fileSize: file.fileSize, meta: `${file.pageCount} page${file.pageCount === 1 ? '' : 's'}`, downloadUrl: file.downloadUrl})),
        downloadUrl: result.downloadAllUrl ?? result.files[0]?.downloadUrl,
        downloadLabel: result.files.length === 1 ? 'Download PDF' : 'Download all',
        downloadAllUrl: result.downloadAllUrl,
        downloadAllLabel: result.files.length === 1 ? 'Download PDF' : 'Download all',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${outputCount} ${outputCount === 1 ? 'output' : 'outputs'}` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;
    const sidebar = <ToolSidebar
        title={tool.name}
        description="Extract pages or split a PDF into separate files."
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
        {inspection && <ToolSidebarSection title="How should this PDF be split?" description="Choose one page selection method.">
            <ToolOptionCards label="Split mode" name="split-mode" value={mode} onChange={value => process.setData('mode', value as Mode)} options={modes} columns={1} disabled={process.processing} hideLabel/>
            {mode === 'extract' && <div className="mt-4">
                <label htmlFor="selection" className="text-sm font-medium">Pages to extract</label>
                <input id="selection" value={process.data.selection} onChange={event => process.setData('selection', event.target.value)} placeholder="1, 3-5, 8" className="mt-1.5 w-full rounded-lg border px-3 py-2"/>
                <p className="mt-1 text-xs leading-5 text-slate-500">Enter pages from 1–{inspection.pageCount}, separated by commas. {extractedCount} {extractedCount === 1 ? 'page' : 'pages'} selected.</p>
            </div>}
            {mode === 'ranges' && <div className="mt-4 space-y-3">
                {process.data.ranges.map((range, index) => <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                    <input aria-label={`Range ${index + 1} from`} type="number" min="1" max={inspection.pageCount} value={range.from} onChange={event => process.setData('ranges', process.data.ranges.map((item, i) => i === index ? {...item, from: Number(event.target.value)} : item))} className="rounded-lg border px-3 py-2"/>
                    <input aria-label={`Range ${index + 1} to`} type="number" min="1" max={inspection.pageCount} value={range.to} onChange={event => process.setData('ranges', process.data.ranges.map((item, i) => i === index ? {...item, to: Number(event.target.value)} : item))} className="rounded-lg border px-3 py-2"/>
                    <button type="button" aria-label={`Remove range ${index + 1}`} disabled={process.data.ranges.length === 1} onClick={() => process.setData('ranges', process.data.ranges.filter((_, i) => i !== index))} className="rounded p-2 text-red-600 disabled:opacity-30"><Trash2 aria-hidden="true" size={18}/></button>
                </div>)}
                <button type="button" disabled={process.data.ranges.length >= limits.maxOutputs} onClick={() => process.setData('ranges', [...process.data.ranges, {from: 1, to: inspection.pageCount}])} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-ink"><Plus aria-hidden="true" size={16}/>Add range</button>
            </div>}
            {mode === 'every' && <ToolInlineNotice tone={tooMany ? 'red' : 'brand'} className="mt-4">{tooMany ? `This PDF has ${inspection.pageCount} pages. Splitting every page is limited to ${limits.maxOutputs} output files.` : `This will create ${inspection.pageCount} PDF files — one for each page.`}</ToolInlineNotice>}
            <div className="mt-3"><ToolSummaryLine tone={tooMany && mode === 'every' ? 'red' : 'brand'}>{outputCount} output {outputCount === 1 ? 'file' : 'files'} will be created.</ToolSummaryLine></div>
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
        <FileWorkflowHandoff route="/pdf/split" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Extract pages or split a PDF into separate files."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={workspaceHeader}
            sidebar={sidebar}
            formId="split-form"
            onSubmit={split}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How to split a PDF" steps={['Upload your PDF.', 'Choose to extract pages, split by ranges, or split every page.', 'Configure the split.', 'Split the PDF and download the results.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">Every output is a new PDF. Your original file on your device is never modified.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="Extract, ranges or every page" items={['Extract pages keeps the pages you list together in one new PDF.', 'Split by ranges creates one PDF per range, in the order you add them.', 'Every page creates a separate PDF for each page in the document.', 'All pages keep their original size, orientation and content.']}/>
                <ToolLimits items={[{label: 'Format', value: 'PDF only'}, {label: 'Max outputs', value: limits.maxOutputs}, {label: 'Per file', value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Chapter splitting', 'Separating scans', 'Sharing single pages', 'Turning in assignments', 'Splitting reports']}/>
                <ToolFaq faqs={[
                    {question: 'Does splitting keep the page order?', answer: 'Yes. Pages keep their original order inside each output, and ranges are processed in the order you add them.'},
                    {question: 'Will I get a ZIP file?', answer: 'Single-page results download as a PDF. When more than one PDF is created, Download all packages them together.'},
                    {question: 'Can I split an encrypted PDF?', answer: 'Encrypted PDFs must be unlocked first with Unlock PDF. The split request is rejected for protected files.'},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and every output PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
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
                label="Splitting PDF"
                steps={[{title: 'Uploading PDF'}, {title: 'Splitting pages'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onDownload={download}
                actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Split another PDF" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle={`Your ${result?.files.length === 1 ? 'PDF is' : 'files are'} ready`}
                errorTitle="The PDF was not split"
            />
            ) : <>
            <PdfPreviewProvider>
                {!inspection ? <div className="mx-auto max-w-3xl">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)} · max ${limits.maxOutputs} outputs`}>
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
