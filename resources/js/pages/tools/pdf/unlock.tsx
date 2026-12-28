import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {Eye, EyeOff, FilePlus2, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {OutputFileNameField} from '@/components/tools/pdf/output-file-name-field';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolField, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {UploadedPdfTable} from '@/components/tools/pdf/uploaded-pdf-table';
import {ToolSidebar, ToolSidebarFileSummary, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {useSingleFileToolPersistence} from '@/lib/tool-persistence';
import {formatFileSize, formatNoteFileSize} from '@/lib/format-file-size';
import {fileStem} from '@/lib/file-name';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import type {AdConfig, Seo, SplitInspection, Tool, UnlockResult} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: {maxFileSizeBytes: number; ttlMinutes: number}; flash?: {unlockInspection?: SplitInspection | null; unlockResult?: UnlockResult | null}};
const toolId = 'unlock-pdf';

export default function Unlock({tool, relatedTools, seo, ads, limits, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; password: string; output_name: string}>({operation: '', capability: '', password: '', output_name: ''});
    const [inspection, setInspection] = useState<SplitInspection | null>(flash?.unlockInspection ?? null);
    const [result, setResult] = useState<UnlockResult | null>(flash?.unlockResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [show, setShow] = useState(false);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);

    useSingleFileToolPersistence({
        storageKey: 'tool:unlock',
        ttlMinutes: limits.ttlMinutes,
        upload, process, inspection, setInspection, result, setResult, setProgressOpen, sourceFormat, setSourceFormat,
        sanitizeProcess: data => ({...data, password: ''}),
    });

    useEffect(() => track('tool_viewed', {tool: 'pdf_unlock'}), []);
    useEffect(() => {
        const value = flash?.unlockInspection;
        if (value) {
            setInspection(value);
            process.setData(data => ({...data, operation: value.operation, capability: value.capability, password: '', output_name: data.output_name || fileStem(value.filename)}));
        }
    }, [flash?.unlockInspection]);
    useEffect(() => { const value = flash?.unlockResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.unlockResult]);

    const collectErrors = (values: Record<string, string>) => setErrors(Object.values(values).filter((value): value is string => typeof value === 'string'));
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
    const inspect = (file: File) => {
        setErrors([]);
        setProgressOpen(true);
        setStage('uploading');
        track('tool_started', {tool: 'pdf_unlock'});
        upload.transform(data => ({...data, file}));
        upload.post('/pdf/unlock/inspect', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { setProgressOpen(false); scrollToToolbar(); },
            onError: value => { collectErrors(value); track('tool_failed', {tool: 'pdf_unlock'}); },
            onFinish: () => setStage('idle'),
        });
    };
    const submit = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        setProgressOpen(true);
        setStage('processing');
        process.post('/pdf/unlock/process', {preserveScroll: true, onSuccess: page => {
            const value = (page.props.flash as {unlockResult?: UnlockResult}).unlockResult;
            if (value) {
                setResult(value);
                process.setData('password', '');
                track('tool_completed', {tool: 'pdf_unlock', source_page_count: String(value.pageCount)});
            }
        }, onError: value => {
            collectErrors(value);
            process.setData('password', '');
            track('tool_failed', {tool: 'pdf_unlock'});
        }, onFinish: () => setStage('idle')});
    };
    const keepEditing = () => {
        setProgressOpen(false);
        setResult(null);
        setErrors([]);
        if (!upload.data.file) {
            reset();

            return;
        }
        setInspection(null);
        inspect(upload.data.file);
    };
    const reset = () => { upload.reset(); upload.setData('file', null); process.reset(); process.setData({operation: '', capability: '', password: '', output_name: ''}); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setShow(false); setProgressOpen(false); setStage('idle'); if (fileInput.current) { fileInput.current.value = ''; } };
    const closeDialog = () => { if (upload.processing || process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf_unlock'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const canSubmit = Boolean(inspection) && !process.processing && process.data.password.length > 0;
    const submitLabel = upload.processing ? 'Uploading PDF…' : process.processing ? 'Unlocking…' : 'Unlock PDF';
    const submitButton = <button type="submit" form="unlock-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · protection removed`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: `Download ${result.filename}`,
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · removing protection` : 'Preparing your PDF';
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
        description="Remove password protection when you know the correct password."
        empty={!inspection && !upload.data.file}
        emptyTitle="Add a PDF to start"
        emptyDescription="Unlock PDF works on password-protected PDF files. Your settings appear here once a file is in."
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        footer={<>Passwords are used only for processing and are never stored or logged.</>}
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
                <ToolSidebarFileSummary filename={inspection.filename}>{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} · {formatFileSize(inspection.fileSize)}</ToolSidebarFileSummary>
            </>}
        </>}
    >
        {inspection && <>
            <OutputFileNameField
                id="unlock-output-name"
                title="Output file name"
                value={process.data.output_name ?? ''}
                onChange={value => process.setData('output_name', value)}
                extension="pdf"
                placeholder={fileStem(inspection.filename)}
                help="Name the unlocked PDF that downloads."
                disabled={process.processing}
            />
            <ToolSidebarSection title="Password" description="Enter the password that currently protects this PDF.">
            <ToolField label="Password" htmlFor="unlock-password">
                <div className="relative">
                    <input id="unlock-password" type={show ? 'text' : 'password'} autoComplete="current-password" value={process.data.password} disabled={process.processing} onChange={event => process.setData('password', event.target.value)} className="w-full rounded-lg border px-3 py-2 pr-11 disabled:bg-slate-50"/>
                    <button type="button" onClick={() => setShow(value => !value)} disabled={process.processing} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500 disabled:opacity-40">{show ? <EyeOff aria-hidden="true" size={18}/> : <Eye aria-hidden="true" size={18}/>}</button>
                </div>
            </ToolField>
            <div className="mt-3"><ToolSummaryLine>{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} will be unlocked into a new PDF.</ToolSummaryLine></div>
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
        <FileWorkflowHandoff route="/workspace/unlock" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Remove password protection when you know the correct password."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={result ? undefined : workspaceHeader}
            app={tool}
            sidebar={sidebar}
            hideAd={!inspection && !upload.data.file}
            formId="unlock-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
            privacyNote="Passwords are used only for processing and are never stored or logged."
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label={inspection ? 'Removing PDF protection' : 'Uploading and inspecting PDF'}
                steps={[{title: 'Uploading PDF'}, {title: inspection ? 'Removing protection' : 'Inspecting PDF'}, {title: 'Ready to download'}]}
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
                readyTitle="Your unlocked PDF is ready"
                errorTitle={inspection ? 'The PDF was not unlocked' : 'The PDF could not be inspected'}
            />
            ) : <>
            <PdfPreviewProvider>
                {!inspection ? <div className="w-full">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatNoteFileSize(limits.maxFileSizeBytes)} · deleted after ${limits.ttlMinutes} min`} >
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <div className="mx-auto w-full max-w-4xl space-y-4">
                        <UploadedPdfTable
                            file={upload.data.file}
                            format={sourceFormat}
                            filename={inspection.filename}
                            fileSize={inspection.fileSize}
                            pageCount={inspection.pageCount}
                            status={{label: 'Password protected', tone: 'amber'}}
                            disabled={process.processing}
                            relatedTools={relatedTools}
                            allAppsRoute="/workspace"
                            footerNote="Unlocked into a new PDF"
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
