import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {useForm} from '@inertiajs/react';
import {Check, Files, FilePlus2, Move, Settings2, Type} from '@/components/icons';
import {FloatingInterstitial} from '@/components/ads/floating-interstitial';
import {FileWorkflowActions} from '@/components/tools/file-workflow-actions';
import {FileWorkflowHandoff} from '@/components/tools/file-workflow-handoff';
import {ToolFilePreview} from '@/components/tools/tool-file-preview';
import {PdfPreviewProvider} from '@/components/tools/pdf/pdf-preview-provider';
import {ToolFaq, ToolHowTo, ToolLimits, ToolSupportingShell, ToolUses, ToolWhatItDoes} from '@/components/tools/tool-supporting-content';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolField, ToolOptionCards, ToolSelectField} from '@/components/tools/tool-settings';
import {ToolSingleFileStage} from '@/components/tools/tool-single-file-stage';
import {ToolGrid} from '@/components/tools/tool-grid';
import {ToolToolbarButton, ToolToolbarDivider, ToolToolbarStat} from '@/components/tools/tool-toolbar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {formatFileSize} from '@/lib/format-file-size';
import {scrollToToolbar} from '@/lib/scroll-to-toolbar';
import {cn} from '@/lib/utils';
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

export default function Watermark({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; scope: Scope; selection: string; text: string; position: Position; rotation: Rotation; font_size: number; opacity: number}>({operation: '', capability: '', scope: 'all', selection: '', text: 'CONFIDENTIAL', position: 'center', rotation: -45, font_size: 48, opacity: 0.25});
    const [inspection, setInspection] = useState<WatermarkInspection | null>(flash?.watermarkInspection ?? null);
    const [result, setResult] = useState<WatermarkResult | null>(flash?.watermarkResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const selectedPages = useMemo(() => inspection && process.data.scope === 'selected' ? parsePageRange(process.data.selection, inspection.pageCount) : [], [inspection, process.data.scope, process.data.selection]);
    const watermarkedCount = inspection ? (process.data.scope === 'all' ? inspection.pageCount : selectedPages.length) : 0;
    const previewPosition = positions.find(item => item.value === process.data.position)?.area ?? 'items-center justify-center';
    const pageNumbers = useMemo(() => Array.from({length: inspection?.pageCount ?? 0}, (_, index) => index + 1), [inspection?.pageCount]);
    const selectedPageSet = useMemo(() => new Set(selectedPages), [selectedPages]);
    const previewFontSize = Math.max(10, process.data.font_size * 0.25);
    const positionLabel = positions.find(item => item.value === process.data.position)?.label ?? 'Center';
    const styleLabel = `${process.data.rotation}° · ${process.data.font_size}pt · ${Math.round(process.data.opacity * 100)}%`;

    useEffect(() => track('tool_viewed', {tool: 'pdf-watermark'}), []);
    useEffect(() => { if (flash?.watermarkInspection) { setInspection(flash.watermarkInspection); process.setData(data => ({...data, operation: flash.watermarkInspection!.operation, capability: flash.watermarkInspection!.capability})); } }, [flash?.watermarkInspection]);
    useEffect(() => { const value = flash?.watermarkResult; if (value) { setResult(value); setProgressOpen(true); } }, [flash?.watermarkResult]);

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
    const inspect = (file: File) => { setErrors([]); track('tool_started', {tool: 'pdf-watermark'}); upload.transform(data => ({...data, file})); upload.post('/pdf/watermark/inspect', {forceFormData: true, preserveScroll: true, onSuccess: scrollToToolbar, onError: collectErrors}); };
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
    const closeDialog = () => { if (process.processing) return; if (result) { reset(); return; } setProgressOpen(false); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf-watermark'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } };
    const openPicker = () => fileInput.current?.click();

    const canSubmit = Boolean(inspection) && !process.processing && watermarkedCount > 0 && process.data.text.trim().length > 0;
    const submitLabel = process.processing ? 'Adding watermark…' : 'Add Watermark';
    const submitButton = <button type="submit" form="watermark-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${result.watermarkedPageCount} watermarked`,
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
                <Popover>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<Type aria-hidden="true" size={16}/>} disabled={!inspection || process.processing}>Text</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-72 p-3" align="start">
                        <ToolField label="Watermark text" htmlFor="watermark-text" help={`Printable English letters, numbers and punctuation · ${process.data.text.length}/${limits.maxTextLength}`}>
                            <input id="watermark-text" maxLength={limits.maxTextLength} value={process.data.text} onChange={event => process.setData('text', event.target.value)} className="w-full rounded-lg border px-3 py-2"/>
                        </ToolField>
                    </PopoverContent>
                </Popover>
                <Popover>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<Files aria-hidden="true" size={16}/>} disabled={!inspection || process.processing}>Pages: {process.data.scope === 'all' ? 'All' : selectedPages.length}</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-3" align="start">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Pages</p>
                        <div className="mt-2">
                            <ToolOptionCards label="Page scope" name="watermark-scope" value={process.data.scope} onChange={value => process.setData('scope', value as Scope)} options={[{value: 'all', label: 'All pages'}, {value: 'selected', label: 'Selected pages'}]} columns={2} disabled={process.processing}/>
                        </div>
                        {process.data.scope === 'selected' && <div className="mt-3">
                            <label htmlFor="watermark-selection" className="text-sm font-medium">Pages to watermark</label>
                            <input id="watermark-selection" value={process.data.selection} onChange={event => process.setData('selection', event.target.value)} placeholder="1,3-5,8" className="mt-1 w-full rounded-lg border px-3 py-2"/>
                            <p className="mt-1 text-xs text-slate-500">Pages 1–{inspection?.pageCount ?? 0}; ranges and comma-separated pages are supported. {selectedPages.length} selected.</p>
                        </div>}
                    </PopoverContent>
                </Popover>
                <Popover>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<Move aria-hidden="true" size={16}/>} disabled={!inspection || process.processing}>Position: {positionLabel}</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-56 p-1" align="start">
                        {positions.map(item => <button key={item.value} type="button" onClick={() => process.setData('position', item.value)} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                            <span>{item.label}</span>
                            {process.data.position === item.value && <Check aria-hidden="true" size={15}/>}
                        </button>)}
                    </PopoverContent>
                </Popover>
                <Popover>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<Settings2 aria-hidden="true" size={16}/>} disabled={!inspection || process.processing}>Style: {styleLabel}</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-72 p-3" align="start">
                        <div className="grid gap-3">
                            <ToolSelectField label="Rotation" id="rotation" value={String(process.data.rotation)} onValueChange={value => process.setData('rotation', Number(value) as Rotation)} options={[-45, 0, 45].map(value => ({value: String(value), label: `${value}°`}))}/>
                            <ToolSelectField label="Size" id="watermark-font-size" value={String(process.data.font_size)} onValueChange={value => process.setData('font_size', Number(value))} options={limits.fontSizes.map(value => ({value: String(value), label: `${value} pt`}))}/>
                            <ToolSelectField label="Opacity" id="opacity" value={String(process.data.opacity)} onValueChange={value => process.setData('opacity', Number(value))} options={limits.opacityValues.map(value => ({value: String(value), label: `${Math.round(value * 100)}%`}))}/>
                        </div>
                    </PopoverContent>
                </Popover>
                <ToolToolbarDivider/>
                <ToolToolbarStat>{inspection ? `${watermarkedCount} ${watermarkedCount === 1 ? 'page' : 'pages'} will receive the watermark` : 'No file'}</ToolToolbarStat>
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
        >
            {progressOpen ? (<ToolProgressPanel
                toolId={toolId}
                open={progressOpen}
                label="Adding watermark"
                steps={[{title: 'Uploading PDF'}, {title: 'Adding watermark'}, {title: 'Ready to download'}]}
                stage={stage}
                progress={upload.progress?.percentage ?? null}
                summary={progressSummary}
                result={dialogResult}
                errors={errors}
                ttlMinutes={limits.ttlMinutes}
                onClose={closeDialog}
                onDownload={download}
                actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} layout="stacked" startAgainLabel="Watermark another PDF" onStartAgain={() => { reset(); openPicker(); }}/>}
                readyTitle="Your watermarked PDF is ready"
                errorTitle="The watermark was not added"
            />
            ) : <>
            <PdfPreviewProvider>
                <div className={cn('mx-auto', inspection ? 'max-w-none' : 'max-w-5xl')}>
                {!inspection ? <div>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)}`}>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </div> : <form id="watermark-form" onSubmit={submit}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={process.processing} inspection={inspection} showPreview={false} className="max-w-none" onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset}>
                            <div className="flex flex-wrap items-end justify-between gap-2">
                                <div>
                                    <p className="font-semibold text-brand-heading">Preview</p>
                                    <p className="mt-1 text-sm text-slate-500">{inspection.pageCount} {inspection.pageCount === 1 ? 'page' : 'pages'} · {watermarkedCount} watermarked</p>
                                </div>
                                <p className="text-xs text-slate-500">Approximate placement; final output is calculated per page.</p>
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                {pageNumbers.map(pageNumber => {
                                    const watermarked = process.data.scope === 'all' || selectedPageSet.has(pageNumber);

                                    return <figure key={pageNumber} className={cn('relative overflow-hidden rounded-lg border bg-white', watermarked ? 'border-brand-secondary/40' : 'opacity-60')}>
                                        <ToolFilePreview file={upload.data.file} format={sourceFormat} page={pageNumber} className="rounded-none border-0" alt={`Page ${pageNumber} of ${inspection.filename}`}/>
                                        <span className="absolute left-2 top-2 rounded-md bg-slate-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">Page {pageNumber}</span>
                                        {watermarked
                                            ? <div className={cn('pointer-events-none absolute inset-0 flex p-3', previewPosition)}>
                                                <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-bold text-slate-800" style={{opacity: process.data.opacity, fontSize: `${previewFontSize}px`, transform: `rotate(${process.data.rotation}deg)`}}>{process.data.text || 'CONFIDENTIAL'}</span>
                                            </div>
                                            : <span className="absolute right-2 top-2 rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">Skipped</span>}
                                    </figure>;
                                })}
                            </div>
                            <button type="submit" disabled={!canSubmit} className="flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden">{submitLabel}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form>}
                </div>
            </PdfPreviewProvider>
            </>}
        </ToolWorkbench>
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
