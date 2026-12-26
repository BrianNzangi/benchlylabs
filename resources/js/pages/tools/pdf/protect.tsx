import {FormEvent, useEffect, useRef, useState, type MouseEvent} from 'react';
import {router, useForm} from '@inertiajs/react';
import {Eye, EyeOff, FilePlus2, RotateCcw} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolField, ToolInlineNotice, ToolSummaryLine} from '@/components/tools/tool-settings';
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
import type {AdConfig, ProtectResult, Seo, SplitInspection, Tool} from '@/types';

type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: {maxFileSizeBytes: number; ttlMinutes: number}; fileActionManifest: FileActionManifest; flash?: {protectInspection?: SplitInspection | null; protectResult?: ProtectResult | null}};
const toolId = 'protect-pdf';

export default function Protect({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; password: string; password_confirmation: string}>({operation: '', capability: '', password: '', password_confirmation: ''});
    const [inspection, setInspection] = useState<SplitInspection | null>(flash?.protectInspection ?? null);
    const [result, setResult] = useState<ProtectResult | null>(flash?.protectResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);

    useEffect(() => track('tool_viewed', {tool: 'pdf_protect'}), []);
    useEffect(() => {
        if (flash?.protectInspection) {
            setInspection(flash.protectInspection);
            process.setData({operation: flash.protectInspection.operation, capability: flash.protectInspection.capability, password: '', password_confirmation: ''});
        }
    }, [flash?.protectInspection]);
    useEffect(() => {
        if (flash?.protectResult) {
            setResult(flash.protectResult);
            setProgressOpen(true);
            process.setData('password', '');
            process.setData('password_confirmation', '');
        }
    }, [flash?.protectResult]);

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
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return setErrors(['Please choose a PDF file.']);
        upload.setData('file', file);
        setSourceFormat(format);
        inspect(file);
    };
    const inspect = (file: File) => {
        setErrors([]);
        upload.transform(data => ({...data, file})); upload.post('/pdf/protect/inspect', {forceFormData: true, preserveScroll: true, onSuccess: scrollToToolbar, onError: collectErrors});
    };
    const submit = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        if (process.data.password.length < 8) return setErrors(['Use at least 8 characters.']);
        if (process.data.password !== process.data.password_confirmation) return setErrors(['The passwords do not match.']);
        setProgressOpen(true);
        setStage('processing');
        process.post('/pdf/protect/process', {preserveScroll: true, onSuccess: page => {
            const value = (page.props.flash as {protectResult?: ProtectResult}).protectResult;
            if (value) {
                setResult(value);
                process.setData('password', '');
                process.setData('password_confirmation', '');
                track('tool_completed', {tool: 'pdf_protect'});
            }
        }, onError: collectErrors, onFinish: () => setStage('idle')});
    };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setShowPassword(false); setShowConfirmation(false); setProgressOpen(false); setStage('idle'); };
    const closeDialog = () => { if (process.processing) { router.cancelAll(); setProgressOpen(false); setStage('idle'); return; } if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf_protect'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const passwordTooShort = process.data.password.length > 0 && process.data.password.length < 8;
    const passwordsMismatch = process.data.password_confirmation.length > 0 && process.data.password !== process.data.password_confirmation;
    const canSubmit = Boolean(inspection) && !process.processing && process.data.password.length >= 8 && process.data.password === process.data.password_confirmation;
    const submitLabel = process.processing ? 'Protecting…' : 'Protect PDF';
    const submitButton = <button type="submit" form="protect-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · AES-256 protected`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download protected PDF',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · AES-256` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;
    const sidebar = <ToolSidebar
        title={tool.name}
        description="Add password protection to a PDF with AES-256 encryption."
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
        {inspection && <ToolSidebarSection title="Password protection" description="Anyone opening the file will need this password.">
            <div className="grid gap-3">
                <ToolField label="Password" htmlFor="protect-password">
                    <div className="relative">
                        <input id="protect-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={process.data.password} onChange={event => process.setData('password', event.target.value)} className="w-full rounded-lg border px-3 py-2 pr-11"/>
                        <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500">{showPassword ? <EyeOff aria-hidden="true" size={18}/> : <Eye aria-hidden="true" size={18}/>}</button>
                    </div>
                </ToolField>
                <ToolField label="Confirm password" htmlFor="protect-confirmation">
                    <div className="relative">
                        <input id="protect-confirmation" type={showConfirmation ? 'text' : 'password'} autoComplete="new-password" value={process.data.password_confirmation} onChange={event => process.setData('password_confirmation', event.target.value)} className="w-full rounded-lg border px-3 py-2 pr-11"/>
                        <button type="button" onClick={() => setShowConfirmation(value => !value)} aria-label={showConfirmation ? 'Hide password confirmation' : 'Show password confirmation'} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500">{showConfirmation ? <EyeOff aria-hidden="true" size={18}/> : <Eye aria-hidden="true" size={18}/>}</button>
                    </div>
                </ToolField>
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">Use at least 8 characters. You will need this password to open the protected PDF.</p>
            {passwordTooShort && <ToolInlineNotice tone="red" className="mt-3">Use at least 8 characters.</ToolInlineNotice>}
            {passwordsMismatch && <ToolInlineNotice tone="red" className="mt-3">The passwords do not match.</ToolInlineNotice>}
            <div className="mt-3"><ToolSummaryLine>{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} will be protected with AES-256 encryption.</ToolSummaryLine></div>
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
        <FileWorkflowHandoff route="/pdf/protect" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Add password protection to a PDF with AES-256 encryption."
            ads={ads}
            feedbackToolId={toolId}
            workspaceHeader={workspaceHeader}
            sidebar={sidebar}
            formId="protect-form"
            onSubmit={submit}
            privacyTtlMinutes={limits.ttlMinutes}
            privacyNote="Passwords are used only for processing and are never stored or logged."
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How PDF protection works" steps={['Upload your PDF.', 'Choose a password of at least 8 characters.', 'Confirm the same password.', 'Protect the PDF with AES-256 encryption.', 'Download the protected PDF.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">Keep the password somewhere safe. It cannot be recovered from the protected file.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="What AES-256 protection does" items={['Requires the password to open the protected PDF.', 'Encrypts the document with AES-256, a strong industry-standard algorithm.', 'Leaves the original file on your device untouched.', 'Never stores or logs the password on the server.']}/>
                <ToolLimits items={[{label: 'Format', value: 'PDF only'}, {label: 'Encryption', value: 'AES-256'}, {label: 'Password', value: '8+ characters'}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Confidential reports', 'Client documents', 'HR files', 'Financial records', 'Private drafts']}/>
                <ToolFaq faqs={[
                    {question: 'What happens if I lose the password?', answer: 'The password cannot be recovered from the encrypted file. Keep a copy in a password manager before sharing the PDF.'},
                    {question: 'Can I remove the protection later?', answer: 'Yes. Use Unlock PDF with the same password to create an unprotected copy.'},
                    {question: 'Are document permissions changed?', answer: 'The protected file requires the password to open. Editing and printing permissions follow the encryption profile applied by the tool.'},
                    {question: 'Can I protect an already encrypted PDF?', answer: 'Unlock the PDF first. Protected or encrypted inputs are rejected before the encryption step.'},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and the protected PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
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
                label="Encrypting PDF"
                steps={[{title: 'Uploading PDF'}, {title: 'Encrypting with AES-256'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                items={inspection ? [{name: inspection.filename, meta: `${inspection.pageCount} ${inspection.pageCount === 1 ? 'page' : 'pages'} · ${formatFileSize(inspection.fileSize)}`}] : []}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onDownload={download}
                actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Protect another PDF" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle="Your protected PDF is ready"
                errorTitle="The PDF was not protected"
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
