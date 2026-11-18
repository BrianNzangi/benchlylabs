import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {useForm} from '@inertiajs/react';
import {Check, Download, FilePlus2, Move} from 'lucide-react';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileResult} from '@/components/tools/file-result';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {ToolFilePreview} from '@/components/tools/tool-file-preview';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressDialog, type ToolProgressResult} from '@/components/tools/tool-progress-dialog';
import {ToolField, ToolOptionCards, ToolSettingsSection, ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolToolbarButton, ToolToolbarDivider, ToolToolbarStat} from '@/components/tools/tool-toolbar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {NativeSelect} from '@/components/ui/select';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {formatFileSize} from '@/lib/format-file-size';
import {parsePageRange} from '@/lib/page-range';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, Seo, Tool, WatermarkInspection, WatermarkLimits, WatermarkResult} from '@/types';

type Scope = 'all' | 'selected';
type Position = 'center' | 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
type Rotation = -45 | 0 | 45;
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: WatermarkLimits; fileActionManifest: FileActionManifest; flash?: {watermarkInspection?: WatermarkInspection | null; watermarkResult?: WatermarkResult | null}};
const toolId = 'pdf-watermark';

const positions: Array<{value: Position; label: string; area: string}> = [
    {value: 'top-left', label: 'Top left', area: 'items-start justify-start'}, {value: 'top-center', label: 'Top center', area: 'items-start justify-center'}, {value: 'top-right', label: 'Top right', area: 'items-start justify-end'},
    {value: 'center', label: 'Center', area: 'items-center justify-center'},
    {value: 'bottom-left', label: 'Bottom left', area: 'items-end justify-start'}, {value: 'bottom-center', label: 'Bottom center', area: 'items-end justify-center'}, {value: 'bottom-right', label: 'Bottom right', area: 'items-end justify-end'},
];
const quickPositions: Position[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'center'];

export default function Watermark({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; scope: Scope; selection: string; text: string; position: Position; rotation: Rotation; font_size: number; opacity: number}>({operation: '', capability: '', scope: 'all', selection: '', text: 'CONFIDENTIAL', position: 'center', rotation: -45, font_size: 48, opacity: 0.25});
    const [inspection, setInspection] = useState<WatermarkInspection | null>(flash?.watermarkInspection ?? null);
    const [result, setResult] = useState<WatermarkResult | null>(flash?.watermarkResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [positionOpen, setPositionOpen] = useState(false);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const selectedPages = useMemo(() => inspection && process.data.scope === 'selected' ? parsePageRange(process.data.selection, inspection.pageCount) : [], [inspection, process.data.scope, process.data.selection]);
    const watermarkedCount = inspection ? (process.data.scope === 'all' ? inspection.pageCount : selectedPages.length) : 0;
    const previewPosition = positions.find(item => item.value === process.data.position)?.area ?? 'items-center justify-center';

    useEffect(() => track('tool_viewed', {tool: 'pdf-watermark'}), []);
    useEffect(() => { if (flash?.watermarkInspection) { setInspection(flash.watermarkInspection); process.setData(data => ({...data, operation: flash.watermarkInspection!.operation, capability: flash.watermarkInspection!.capability})); } }, [flash?.watermarkInspection]);
    useEffect(() => { if (flash?.watermarkResult) setResult(flash.watermarkResult); }, [flash?.watermarkResult]);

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
    };
    const inspect = (event: FormEvent) => { event.preventDefault(); setErrors([]); track('tool_started', {tool: 'pdf-watermark'}); upload.post('/pdf/watermark/inspect', {forceFormData: true, preserveScroll: true, onError: collectErrors}); };
    const submit = (event: FormEvent) => {
        event.preventDefault();
        setErrors([]);
        const text = process.data.text.trim();
        if (!text) return setErrors(['Enter watermark text.']);
        if (text.length > limits.maxTextLength) return setErrors(['Watermark text is too long.']);
        if (!/^[\x20-\x7E]+$/.test(text)) return setErrors(['Use printable English letters, numbers, spaces, and punctuation only.']);
        if (process.data.scope === 'selected' && !selectedPages.length) return setErrors(['Enter page numbers or ranges such as 1, 3-5, 8.']);
        process.transform(data => ({...data, text: data.text.trim()}));
        setProgressOpen(true);
        setStage('processing');
        process.post('/pdf/watermark/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {watermarkResult?: WatermarkResult}).watermarkResult; if (value) { setResult(value); track('tool_completed', {tool: 'pdf-watermark', page_count: String(value.pageCount), watermarked_page_count: String(value.watermarkedPageCount), position: value.position, rotation: String(value.rotation), font_size: String(value.fontSize), opacity: String(value.opacity), duration: String(value.durationMilliseconds)}); } }, onError: values => { collectErrors(values); track('tool_failed', {tool: 'pdf-watermark'}); }, onFinish: () => setStage('idle')});
    };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf-watermark'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } setProgressOpen(false); };
    const openPicker = () => fileInput.current?.click();

    const canSubmit = Boolean(inspection) && !process.processing && watermarkedCount > 0 && process.data.text.trim().length > 0;
    const submitLabel = process.processing ? 'Adding watermark…' : 'Add Watermark';
    const submitButton = <button type="submit" form="watermark-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Watermarked', value: String(result.watermarkedPageCount)}, {label: 'Opacity', value: `${Math.round(result.opacity * 100)}%`}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download PDF',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${watermarkedCount} watermarked` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;

    return <AppLayout showHeader={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/watermark" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Add a controlled text watermark without rasterizing your PDF."
            ads={ads}
            actions={result ? undefined : submitButton}
            toolbar={result ? undefined : <>
                <ToolToolbarButton icon={<FilePlus2 aria-hidden="true" size={16}/>} onClick={openPicker} disabled={upload.processing || process.processing}>Replace file</ToolToolbarButton>
                <ToolToolbarDivider/>
                <Popover open={positionOpen} onOpenChange={setPositionOpen}>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<Move aria-hidden="true" size={16}/>} disabled={!inspection || process.processing} aria-haspopup="dialog" aria-expanded={positionOpen}>Position</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-52 p-1" align="start">
                        <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">Quick position</p>
                        {quickPositions.map(value => {
                            const item = positions.find(position => position.value === value)!;

                            return <button key={value} type="button" onClick={() => { process.setData('position', value); setPositionOpen(false); }} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                                <span>{item.label}</span>
                                {process.data.position === value && <Check aria-hidden="true" size={15}/>}
                            </button>;
                        })}
                    </PopoverContent>
                </Popover>
                <ToolToolbarStat>{inspection ? `${inspection.pageCount} pages · ${watermarkedCount} watermarked` : 'No file'}</ToolToolbarStat>
            </>}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How to watermark a PDF" steps={['Upload your PDF.', 'Enter your watermark text.', 'Choose the pages and position.', 'Adjust rotation, size and opacity.', 'Add the watermark and download your PDF.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">The watermark is placed above the existing content. Preview the opacity before sharing a confidential draft.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="Native text, not an image" items={['The watermark is added as selectable native PDF text.', 'Existing text, images, vectors, links, page sizes and rotations are preserved.', 'Rotation helps diagonal watermarks stay readable across a page.', 'Lower opacity keeps document content legible underneath.']}/>
                <ToolLimits items={[{label: 'Format', value: 'PDF only'}, {label: 'Max text', value: `${limits.maxTextLength} characters`}, {label: 'Character set', value: 'Printable ASCII'}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Confidential drafts', 'Internal review copies', 'Client proofs', 'Training material', 'Archive labels']}/>
                <ToolFaq faqs={[
                    {question: 'Can I add more than one watermark?', answer: 'Yes, but one pass adds one text watermark. Run the tool on the output again if you need a second watermark.'},
                    {question: 'Will the watermark hurt readability?', answer: 'Use lower opacity and a corner position to keep the document readable. Center diagonal watermarks are stronger.'},
                    {question: 'Is the watermark an image?', answer: 'No. It is added as native PDF text, so it stays sharp at any zoom level and remains selectable.'},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and the watermarked PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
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
                {result ? <div data-tool-result tabIndex={-1} className="outline-none"><FileResult title="Your watermarked PDF is ready" icon={<Download className="mx-auto text-emerald-600" size={44}/>} filename={result.filename} size={result.fileSize} metrics={[{label: 'Pages', value: String(result.pageCount)}, {label: 'Watermarked', value: String(result.watermarkedPageCount)}, {label: 'Opacity', value: `${Math.round(result.opacity * 100)}%`}]} downloadUrl={result.downloadUrl} downloadLabel="Download PDF" onDownload={() => track('download_started', {tool: 'pdf-watermark'})} actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} startAgainLabel="Watermark another PDF" onStartAgain={reset}/>}/></div>
                    : !inspection ? <form onSubmit={inspect}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)}`}>
                            <button type="submit" disabled={!upload.data.file || upload.processing} className="mx-auto flex min-h-11 w-full max-w-2xl items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40">{upload.processing ? 'Inspecting PDF…' : 'Continue'}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form> : <form id="watermark-form" onSubmit={submit}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={process.processing} inspection={inspection} showPreview={false} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset}>
                            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                                <div className="space-y-4">
                                    <ToolSettingsSection title="Watermark text">
                                        <ToolField label="Text" htmlFor="watermark-text" help={`Printable English letters, numbers and punctuation · ${process.data.text.length}/${limits.maxTextLength}`}>
                                            <input id="watermark-text" maxLength={limits.maxTextLength} value={process.data.text} onChange={event => process.setData('text', event.target.value)} className="w-full rounded-lg border px-4 py-3"/>
                                        </ToolField>
                                    </ToolSettingsSection>
                                    <ToolSettingsSection title="Pages" description="Watermark every page or only the pages you choose.">
                                        <ToolOptionCards label="Page scope" name="watermark-scope" value={process.data.scope} onChange={value => process.setData('scope', value as Scope)} options={[{value: 'all', label: 'All pages'}, {value: 'selected', label: 'Selected pages'}]} columns={2} disabled={process.processing}/>
                                        {process.data.scope === 'selected' && <div className="mt-4">
                                            <label htmlFor="watermark-selection" className="font-medium">Pages to watermark</label>
                                            <input id="watermark-selection" value={process.data.selection} onChange={event => process.setData('selection', event.target.value)} placeholder="1,3-5,8" className="mt-2 w-full rounded-lg border px-4 py-3"/>
                                            <p className="mt-1 text-sm text-slate-500">Pages 1–{inspection.pageCount}; ranges and comma-separated pages are supported. {selectedPages.length} selected.</p>
                                        </div>}
                                    </ToolSettingsSection>
                                    <ToolSettingsSection title="Position" description="Seven placements, from corners to centre.">
                                        <ToolOptionCards label="Position" name="watermark-position" value={process.data.position} onChange={value => process.setData('position', value as Position)} options={positions.map(item => ({value: item.value, label: item.label}))} columns={3} disabled={process.processing}/>
                                    </ToolSettingsSection>
                                    <div className="grid gap-4 sm:grid-cols-3">
                                        <ToolField label="Rotation" htmlFor="rotation">
                                            <NativeSelect id="rotation" value={process.data.rotation} onChange={event => process.setData('rotation', Number(event.target.value) as Rotation)}>
                                                {[-45, 0, 45].map(value => <option key={value} value={value}>{value}°</option>)}
                                            </NativeSelect>
                                        </ToolField>
                                        <ToolField label="Size" htmlFor="watermark-font-size">
                                            <NativeSelect id="watermark-font-size" value={process.data.font_size} onChange={event => process.setData('font_size', Number(event.target.value))}>
                                                {limits.fontSizes.map(value => <option key={value} value={value}>{value} pt</option>)}
                                            </NativeSelect>
                                        </ToolField>
                                        <ToolField label="Opacity" htmlFor="opacity">
                                            <NativeSelect id="opacity" value={process.data.opacity} onChange={event => process.setData('opacity', Number(event.target.value))}>
                                                {limits.opacityValues.map(value => <option key={value} value={value}>{Math.round(value * 100)}%</option>)}
                                            </NativeSelect>
                                        </ToolField>
                                    </div>
                                    <ToolSummaryLine>{watermarkedCount} {watermarkedCount === 1 ? 'page' : 'pages'} will receive the watermark above existing content.</ToolSummaryLine>
                                </div>
                                <aside>
                                    <p className="font-semibold">Approximate preview</p>
                                    <div className="relative mt-2 overflow-hidden rounded-lg border bg-white shadow-inner">
                                        <ToolFilePreview file={upload.data.file} format={sourceFormat}/>
                                        <div className={`pointer-events-none absolute inset-0 flex p-6 ${previewPosition}`}>
                                            <span className="max-w-full whitespace-nowrap font-bold text-slate-700" style={{opacity: process.data.opacity, fontSize: `${Math.max(12, process.data.font_size / 3)}px`, transform: `rotate(${process.data.rotation}deg)`}}>{process.data.text || 'CONFIDENTIAL'}</span>
                                        </div>
                                    </div>
                                    <p className="mt-2 text-xs text-slate-500">Preview is approximate. Long text is reduced safely per page.</p>
                                </aside>
                            </div>
                            <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form>}
                </div>
            </PdfPreviewProvider>
        </ToolWorkbench>

        <ToolProgressDialog
            open={progressOpen}
            label="Adding watermark"
            steps={[{title: 'Uploading PDF'}, {title: 'Adding watermark'}, {title: 'Ready to download'}]}
            stage={stage}
            progress={upload.progress?.percentage ?? null}
            summary={progressSummary}
            result={dialogResult}
            errors={errors}
            ttlMinutes={limits.ttlMinutes}
            onClose={() => setProgressOpen(false)}
            onDownload={download}
            readyTitle="Your watermarked PDF is ready"
            errorTitle="The watermark was not added"
        />
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
