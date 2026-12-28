import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {FilePlus2, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {OutputFileNameField} from '@/components/tools/pdf/output-file-name-field';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolInlineNotice, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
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
import type {AdConfig, DeletePagesResult, Seo, SplitInspection, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: {maxFileSizeBytes: number; ttlMinutes: number}; flash?: {deletePagesInspection?: SplitInspection | null; deletePagesResult?: DeletePagesResult | null}};
const toolId = 'delete-pdf-pages';

export default function DeletePages({tool, relatedTools, seo, ads, limits, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; selection: string; output_name: string}>({operation: '', capability: '', selection: '', output_name: ''});
    const [inspection, setInspection] = useState<SplitInspection | null>(flash?.deletePagesInspection ?? null);
    const [result, setResult] = useState<DeletePagesResult | null>(flash?.deletePagesResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const deleted = useMemo(() => inspection ? parsePageRange(process.data.selection, inspection.pageCount) : [], [inspection, process.data.selection]);

    useSingleFileToolPersistence({
        storageKey: 'tool:delete-pages',
        ttlMinutes: limits.ttlMinutes,
        upload, process, inspection, setInspection, result, setResult, setProgressOpen, sourceFormat, setSourceFormat,
    });
    const remaining = inspection ? inspection.pageCount - deleted.length : 0;

    useEffect(() => track('tool_viewed', {tool: 'pdf_delete_pages'}), []);
    useEffect(() => {
        const value = flash?.deletePagesInspection;
        if (value) {
            setInspection(value);
            process.setData(data => ({...data, operation: value.operation, capability: value.capability, selection: '', output_name: data.output_name || fileStem(value.filename)}));
        }
    }, [flash?.deletePagesInspection]);
    useEffect(() => { const value = flash?.deletePagesResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.deletePagesResult]);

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
    const inspect = (file: File) => { setErrors([]); upload.transform(data => ({...data, file})); upload.post('/pdf/delete-pages/inspect', {forceFormData: true, preserveScroll: true, onSuccess: scrollToToolbar, onError: collectErrors}); };
    const submit = (event: FormEvent) => { event.preventDefault(); setErrors([]); if (!deleted.length) return setErrors(['Enter at least one page to delete.']); if (!remaining) return setErrors(['You must keep at least one page in the PDF.']); setProgressOpen(true); setStage('processing'); process.post('/pdf/delete-pages/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {deletePagesResult?: DeletePagesResult}).deletePagesResult; if (value) { setResult(value); track('tool_completed', {tool: 'pdf_delete_pages', deleted_page_count: String(value.deletedPageCount), remaining_page_count: String(value.pageCount)}); } }, onError: values => { collectErrors(values); track('tool_failed', {tool: 'pdf_delete_pages'}); }, onFinish: () => setStage('idle')}); };
    const reset = () => { upload.reset(); upload.setData('file', null); process.reset(); process.setData({operation: '', capability: '', selection: '', output_name: ''}); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); if (fileInput.current) { fileInput.current.value = ''; } };
    const closeDialog = () => { if (process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf_delete_pages'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const canSubmit = Boolean(inspection) && !process.processing && deleted.length > 0 && remaining > 0;
    const submitLabel = process.processing ? 'Removing pages…' : 'Delete Pages';
    const submitButton = <button type="submit" form="delete-pages-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} pages remaining · ${result.deletedPageCount} deleted`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages remaining', value: String(result.pageCount)}, {label: 'Pages deleted', value: String(result.deletedPageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: `Download ${result.filename}`,
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${deleted.length} to remove` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;
    const sidebar = result && dialogResult ? <ToolResultSidebar
        tool={tool}
        toolId={toolId}
        result={dialogResult}
        relatedTools={relatedTools}
        ttlMinutes={limits.ttlMinutes}
        onDownload={download}
        onKeepEditing={() => { setProgressOpen(false); setResult(null); }}
        onNewTask={reset}
        onDeleteFiles={reset}
    /> : <ToolSidebar
        title={tool.name}
        description="Remove pages you no longer need and download a new PDF."
        empty={!inspection && !upload.data.file}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={process.processing || Boolean(result)}
        actions={<>
            {!inspection ? <>
                <ToolSidebarPrimaryButton type="button" onClick={openPicker} disabled={upload.processing}>Choose PDF</ToolSidebarPrimaryButton>
                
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
            <OutputFileNameField
                id="delete-pages-output-name"
                title="Output file name"
                value={process.data.output_name ?? ''}
                onChange={value => process.setData('output_name', value)}
                extension="pdf"
                placeholder={fileStem(inspection.filename)}
                help="Name the PDF that downloads."
                disabled={process.processing}
            />
            <ToolSidebarSection title="Pages to delete" description="Enter single pages or ranges separated by commas.">
            <label htmlFor="delete-selection" className="sr-only">Pages to delete</label>
            <input id="delete-selection" value={process.data.selection} onChange={event => process.setData('selection', event.target.value)} placeholder="2,4-6" className="w-full rounded-lg border px-3 py-2"/>
            <p className="mt-1 text-sm leading-6 text-slate-600">Pages 1–{inspection.pageCount}; ranges and comma-separated pages are supported.</p>
            {remaining === 0 && <ToolInlineNotice tone="red" className="mt-3">You must keep at least one page in the PDF. Change the selection before deleting.</ToolInlineNotice>}
            <div className="mt-3"><ToolSummaryLine tone={remaining === 0 ? 'red' : 'brand'}>{deleted.length} {deleted.length === 1 ? 'page' : 'pages'} will be deleted, leaving {remaining}.</ToolSummaryLine></div>
            </ToolSidebarSection>
        </>}
    </ToolSidebar>;
    const workspaceHeader = <ToolWorkspaceHeader
        title={tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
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
        <FileWorkflowHandoff route="/workspace/delete-pages" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Remove pages you no longer need and download a new PDF. Your original is never modified."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={!inspection && !upload.data.file}
            formId="delete-pages-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Removing pages"
                steps={[{title: 'Uploading PDF'}, {title: 'Removing pages'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onKeepEditing={() => { setProgressOpen(false); setResult(null); }}
                relatedTools={relatedTools}
                onDownload={download}
                readyTitle="Your new PDF is ready"
                errorTitle="The pages were not removed"
            />
            ) : <>
            <PdfPreviewProvider>
                {!inspection ? <div className="w-full">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatNoteFileSize(limits.maxFileSizeBytes)} · deleted after ${limits.ttlMinutes} min`} >
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={process.processing} inspection={inspection} overlay={deleted.length > 0 ? `${deleted.length} of ${inspection.pageCount} pages will be removed` : undefined} showActions={false} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset}>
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
