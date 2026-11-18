import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {useForm} from '@inertiajs/react';
import {Download, FilePlus2, RotateCcw, RotateCw} from 'lucide-react';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileResult} from '@/components/tools/file-result';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressDialog, type ToolProgressResult} from '@/components/tools/tool-progress-dialog';
import {ToolOptionCards, ToolSettingsSection, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolSegmentedControl, ToolToolbarButton, ToolToolbarDivider, ToolToolbarStat} from '@/components/tools/tool-toolbar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {formatFileSize} from '@/lib/format-file-size';
import {parsePageRange} from '@/lib/page-range';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, RotateInspection, RotateLimits, RotateResult, Seo, Tool} from '@/types';

type Scope = 'all' | 'selected';
type Rotation = 'clockwise' | 'counterclockwise' | 'half-turn';
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: RotateLimits; fileActionManifest: FileActionManifest; flash?: {rotateInspection?: RotateInspection | null; rotateResult?: RotateResult | null}};

const rotations: Array<{value: Rotation; label: string; icon: typeof RotateCw; degrees: number}> = [
    {value: 'counterclockwise', label: '90° left', icon: RotateCcw, degrees: -90},
    {value: 'clockwise', label: '90° right', icon: RotateCw, degrees: 90},
    {value: 'half-turn', label: '180°', icon: RotateCw, degrees: 180},
];
const toolId = 'rotate-pdf';

export default function Rotate({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; scope: Scope; rotation: Rotation; selection: string}>({operation: '', capability: '', scope: 'all', rotation: 'clockwise', selection: ''});
    const [inspection, setInspection] = useState<RotateInspection | null>(flash?.rotateInspection ?? null);
    const [result, setResult] = useState<RotateResult | null>(flash?.rotateResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const selected = useMemo(() => inspection && process.data.scope === 'selected' ? parsePageRange(process.data.selection, inspection.pageCount) : [], [inspection, process.data.scope, process.data.selection]);

    useEffect(() => track('tool_viewed', {tool: 'pdf_rotate'}), []);
    useEffect(() => { if (flash?.rotateInspection) { setInspection(flash.rotateInspection); process.setData(data => ({...data, operation: flash.rotateInspection!.operation, capability: flash.rotateInspection!.capability})); } }, [flash?.rotateInspection]);
    useEffect(() => { if (flash?.rotateResult) setResult(flash.rotateResult); }, [flash?.rotateResult]);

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
    const inspect = (event: FormEvent) => { event.preventDefault(); setErrors([]); upload.post('/pdf/rotate/inspect', {forceFormData: true, preserveScroll: true, onError: collectErrors}); };
    const submit = (event: FormEvent) => { event.preventDefault(); setErrors([]); if (process.data.scope === 'selected' && !selected.length) return setErrors(['Enter at least one valid page to rotate.']); setProgressOpen(true); setStage('processing'); process.post('/pdf/rotate/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {rotateResult?: RotateResult}).rotateResult; if (value) { setResult(value); track('tool_completed', {tool: 'pdf_rotate', rotation: value.rotation, scope: value.scope}); } }, onError: values => { collectErrors(values); track('tool_failed', {tool: 'pdf_rotate'}); }, onFinish: () => setStage('idle')}); };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf_rotate'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } setProgressOpen(false); };
    const openPicker = () => fileInput.current?.click();

    const rotation = rotations.find(item => item.value === process.data.rotation) ?? rotations[1];
    const rotationLabel = rotation.label;
    const selectedCount = process.data.scope === 'all' ? inspection?.pageCount ?? 0 : selected.length;
    const canSubmit = Boolean(inspection) && !process.processing && selectedCount > 0;
    const submitLabel = process.processing ? 'Rotating…' : 'Rotate PDF';
    const submitButton = <button type="submit" form="rotate-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Rotated', value: result.scope === 'all' ? `All ${result.pageCount}` : String(result.rotatedPageCount)}, {label: 'Rotation', value: rotationLabel}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download rotated PDF',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${rotationLabel}` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;

    return <AppLayout showHeader={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/rotate" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Rotate all pages or selected pages in a PDF."
            ads={ads}
            actions={result ? undefined : submitButton}
            toolbar={result ? undefined : <>
                <ToolToolbarButton icon={<FilePlus2 aria-hidden="true" size={16}/>} onClick={openPicker} disabled={upload.processing || process.processing}>Replace file</ToolToolbarButton>
                <ToolToolbarDivider/>
                {rotations.map(item => {
                    const Icon = item.icon;
                    const active = process.data.rotation === item.value;

                    return <ToolToolbarButton key={item.value} icon={<Icon aria-hidden="true" size={16}/>} aria-pressed={active} onClick={() => process.setData('rotation', item.value)} disabled={!inspection || process.processing} className={active ? 'bg-brand-soft text-brand-ink' : undefined}>{item.label}</ToolToolbarButton>;
                })}
                <ToolToolbarDivider/>
                <ToolSegmentedControl label="Page scope" value={process.data.scope} onChange={value => process.setData('scope', value as Scope)} options={[{value: 'all', label: 'All pages'}, {value: 'selected', label: 'Selected'}]}/>
                <ToolToolbarStat>{inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : 'No file'}</ToolToolbarStat>
            </>}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How to rotate a PDF" steps={['Upload your PDF.', 'Choose to rotate all pages or selected pages.', 'Pick a rotation direction.', 'Rotate the pages and download your PDF.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">Rotating changes the page orientation only. Text, images and links stay intact.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="All pages or selected pages" items={['All pages applies the same rotation to every page in the document.', 'Selected pages rotates only the pages you list, such as 1, 3-5.', 'Use 180° when a page was scanned upside down.', 'The preview shows the chosen rotation without changing the source file.']}/>
                <ToolLimits items={[{label: 'Format', value: 'PDF only'}, {label: 'Per file', value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`}, {label: 'Rotations', value: '90° left, 90° right, 180°'}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Upside-down scans', 'Landscape tables', 'Phone photos in PDFs', 'Presentation handouts', 'Print-ready pages']}/>
                <ToolFaq faqs={[
                    {question: 'Does rotation reduce quality?', answer: 'No. The page orientation changes without rasterizing the content, so text and images keep their original quality.'},
                    {question: 'Can I rotate a page twice?', answer: 'Yes. Each rotation applies to the current orientation, so two 90° rotations produce a 180° result. Start from the original if you want a clean pass.'},
                    {question: 'What about mixed page sizes?', answer: 'Every page keeps its own size and orientation. Rotating one page does not resize the others.'},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and the rotated PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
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
                {result ? <div data-tool-result tabIndex={-1} className="outline-none"><FileResult title="Your rotated PDF is ready" icon={<Download className="mx-auto text-emerald-600" size={44}/>} filename={result.filename} size={result.fileSize} metrics={[{label: 'Pages', value: String(result.pageCount)}, {label: 'Rotated', value: result.scope === 'all' ? `All ${result.pageCount}` : String(result.rotatedPageCount)}, {label: 'Rotation', value: rotationLabel}]} downloadUrl={result.downloadUrl} downloadLabel="Download rotated PDF" onDownload={() => track('download_started', {tool: 'pdf_rotate'})} actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} startAgainLabel="Rotate another PDF" onStartAgain={reset}/>}/></div>
                    : !inspection ? <form onSubmit={inspect}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)}`}>
                            <button type="submit" disabled={!upload.data.file || upload.processing} className="mx-auto flex min-h-11 w-full max-w-2xl items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40">{upload.processing ? 'Inspecting PDF…' : 'Continue'}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form> : <form id="rotate-form" onSubmit={submit}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={process.processing} inspection={inspection} rotation={rotation.degrees} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset}>
                            <ToolSettingsSection title="Pages" description="Rotate every page or only the pages you choose.">
                                <ToolOptionCards label="Page scope" name="rotate-scope" value={process.data.scope} onChange={value => process.setData('scope', value as Scope)} options={[{value: 'all', label: 'All pages'}, {value: 'selected', label: 'Selected pages'}]} columns={2} disabled={process.processing}/>
                                {process.data.scope === 'selected' && <div className="mt-4">
                                    <label htmlFor="rotate-selection" className="font-medium">Pages to rotate</label>
                                    <input id="rotate-selection" value={process.data.selection} onChange={event => process.setData('selection', event.target.value)} placeholder="1,3-5,8" className="mt-2 w-full rounded-lg border px-4 py-3"/>
                                    <p className="mt-1 text-sm text-slate-500">Pages 1–{inspection.pageCount}; ranges and comma-separated pages are supported. {selected.length} selected.</p>
                                </div>}
                            </ToolSettingsSection>
                            <ToolSettingsSection title="Rotation" description="The preview follows this choice.">
                                <ToolOptionCards label="Rotation" name="rotate-rotation" value={process.data.rotation} onChange={value => process.setData('rotation', value as Rotation)} options={rotations.map(item => ({value: item.value, label: item.label, icon: <item.icon aria-hidden="true" size={20}/>}))} disabled={process.processing}/>
                            </ToolSettingsSection>
                            <ToolSummaryLine>{selectedCount} {selectedCount === 1 ? 'page' : 'pages'} will be rotated {rotationLabel}.</ToolSummaryLine>
                            <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form>}
                </div>
            </PdfPreviewProvider>
        </ToolWorkbench>

        <ToolProgressDialog
            open={progressOpen}
            label="Rotating PDF"
            steps={[{title: 'Uploading PDF'}, {title: 'Rotating pages'}, {title: 'Ready to download'}]}
            stage={stage}
            progress={upload.progress?.percentage ?? null}
            summary={progressSummary}
            result={dialogResult}
            errors={errors}
            ttlMinutes={limits.ttlMinutes}
            onClose={() => setProgressOpen(false)}
            onDownload={download}
            readyTitle="Your rotated PDF is ready"
            errorTitle="The PDF was not rotated"
        />
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
