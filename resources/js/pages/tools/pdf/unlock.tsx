import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {Eye, EyeOff, FilePlus2, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolField, ToolSummaryLine} from '@/components/tools/tool-settings';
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
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, Seo, SplitInspection, Tool, UnlockResult} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: {maxFileSizeBytes: number; ttlMinutes: number}; fileActionManifest: FileActionManifest; flash?: {unlockInspection?: SplitInspection | null; unlockResult?: UnlockResult | null}};
const toolId = 'unlock-pdf';

export default function Unlock({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; password: string}>({operation: '', capability: '', password: ''});
    const [inspection, setInspection] = useState<SplitInspection | null>(flash?.unlockInspection ?? null);
    const [result, setResult] = useState<UnlockResult | null>(flash?.unlockResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [show, setShow] = useState(false);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);

    useEffect(() => track('tool_viewed', {tool: 'pdf_unlock'}), []);
    useEffect(() => {
        if (flash?.unlockInspection) {
            setInspection(flash.unlockInspection);
            process.setData({operation: flash.unlockInspection.operation, capability: flash.unlockInspection.capability, password: ''});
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
        setSourceFormat(null);
        if (!file) return;
        if (file.size > limits.maxFileSizeBytes) return setErrors([`The PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
        upload.setData('file', file);
        setSourceFormat(format);
        inspect(file);
    };
    const inspect = (file: File) => {
        setErrors([]);
        upload.transform(data => ({...data, file})); upload.post('/pdf/unlock/inspect', {forceFormData: true, preserveScroll: true, onSuccess: scrollToToolbar, onError: collectErrors});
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
                track('tool_completed', {tool: 'pdf_unlock'});
            }
        }, onError: collectErrors, onFinish: () => setStage('idle')});
    };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setShow(false); setProgressOpen(false); setStage('idle'); };
    const closeDialog = () => { if (process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf_unlock'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const canSubmit = Boolean(inspection) && !process.processing && process.data.password.length > 0;
    const submitLabel = process.processing ? 'Unlocking…' : 'Unlock PDF';
    const submitButton = <button type="submit" form="unlock-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · protection removed`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download unlocked PDF',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · removing protection` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;
    const sidebar = <ToolSidebar
        title={tool.name}
        description="Remove password protection when you know the correct password."
        icon={tool.icon}
        footer={<>Passwords are used only for processing and are never stored or logged. Files are deleted after {limits.ttlMinutes} minutes.</>}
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
        {inspection && <ToolSidebarSection title="Password" description="Enter the password that currently protects this PDF.">
            <ToolField label="Password" htmlFor="unlock-password">
                <div className="relative">
                    <input id="unlock-password" type={show ? 'text' : 'password'} autoComplete="current-password" value={process.data.password} onChange={event => process.setData('password', event.target.value)} className="w-full rounded-lg border px-3 py-2 pr-11"/>
                    <button type="button" onClick={() => setShow(value => !value)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500">{show ? <EyeOff aria-hidden="true" size={18}/> : <Eye aria-hidden="true" size={18}/>}</button>
                </div>
            </ToolField>
            <div className="mt-3"><ToolSummaryLine>{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} will be unlocked into a new PDF.</ToolSummaryLine></div>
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
        <FileWorkflowHandoff route="/pdf/unlock" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Remove password protection when you know the correct password."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={workspaceHeader}
            sidebar={sidebar}
            formId="unlock-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
            privacyNote="Passwords are used only for processing and are never stored or logged."
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How unlocking works" steps={['Upload the protected PDF.', 'Enter the password you already know.', 'Remove the protection.', 'Download the unlocked PDF.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">Use this tool only for documents you own or are authorised to open.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="What unlocking does" items={['Creates a copy without the open password.', 'Keeps the pages, text, images and links unchanged.', 'Leaves the protected original on your device untouched.', 'Never stores or logs the password used for processing.']}/>
                <ToolLimits items={[{label: 'Format', value: 'PDF only'}, {label: 'Password', value: 'The current password'}, {label: 'Per file', value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Your own archived PDFs', 'Documents from your employer', 'Old invoices', 'Personal scans', 'Backup copies']}/>
                <ToolFaq faqs={[
                    {question: 'What if I forgot the password?', answer: 'This tool cannot guess or recover a password. Ask the document owner for the correct password before unlocking.'},
                    {question: 'Does unlocking change document permissions?', answer: 'The unlocked copy opens without the password. Any owner-level permissions applied by the original document are not recreated.'},
                    {question: 'Is the PDF still protected after unlocking?', answer: 'No. The output is a new unprotected PDF. Protect it again with Protect PDF if you need a password later.'},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and the unlocked PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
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
                label="Removing PDF protection"
                steps={[{title: 'Uploading PDF'}, {title: 'Removing protection'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onDownload={download}
                actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Unlock another PDF" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle="Your unlocked PDF is ready"
                errorTitle="The PDF was not unlocked"
            />
            ) : <>
            <PdfPreviewProvider>
                {!inspection ? <div className="mx-auto max-w-3xl">
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)}`}>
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
