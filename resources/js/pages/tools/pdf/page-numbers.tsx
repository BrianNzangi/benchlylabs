import {FormEvent, useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';
import {useForm} from '@inertiajs/react';
import {Check, Download, FilePlus2, ListOrdered} from 'lucide-react';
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
import {ToolSegmentedControl, ToolToolbarButton, ToolToolbarDivider, ToolToolbarStat} from '@/components/tools/tool-toolbar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {NativeSelect} from '@/components/ui/select';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import {track} from '@/lib/analytics';
import {formatFileSize} from '@/lib/format-file-size';
import {parsePageRange} from '@/lib/page-range';
import type {FileActionManifest} from '@/lib/file-router';
import type {AdConfig, PageNumbersInspection, PageNumbersLimits, PageNumbersResult, Seo, Tool} from '@/types';

type Scope = 'all' | 'selected';
type Position = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
type NumberFormat = 'number' | 'page-number' | 'number-of-total' | 'page-number-of-total';
type Props = {tool: Tool; relatedTools: Tool[]; seo: Seo; ads: AdConfig; limits: PageNumbersLimits; fileActionManifest: FileActionManifest; flash?: {pageNumbersInspection?: PageNumbersInspection | null; pageNumbersResult?: PageNumbersResult | null}};
const toolId = 'pdf-page-numbers';

const positions: Array<{value: Position; label: string; short: string; area: string}> = [
    {value: 'top-left', label: 'Top left', short: 'TL', area: 'items-start justify-start'},
    {value: 'top-center', label: 'Top center', short: 'TC', area: 'items-start justify-center'},
    {value: 'top-right', label: 'Top right', short: 'TR', area: 'items-start justify-end'},
    {value: 'bottom-left', label: 'Bottom left', short: 'BL', area: 'items-end justify-start'},
    {value: 'bottom-center', label: 'Bottom center', short: 'BC', area: 'items-end justify-center'},
    {value: 'bottom-right', label: 'Bottom right', short: 'BR', area: 'items-end justify-end'},
];
const formats: Array<{value: NumberFormat; label: string}> = [
    {value: 'number', label: '1'}, {value: 'page-number', label: 'Page 1'}, {value: 'number-of-total', label: '1 of N'}, {value: 'page-number-of-total', label: 'Page 1 of N'},
];

export default function PageNumbers({tool, relatedTools, seo, ads, limits, fileActionManifest, flash}: Props) {
    const upload = useForm<{file: File | null}>({file: null});
    const process = useForm<{operation: string; capability: string; scope: Scope; selection: string; starting_number: number; format: NumberFormat; position: Position; font_size: number}>({operation: '', capability: '', scope: 'all', selection: '', starting_number: 1, format: 'number', position: 'bottom-center', font_size: 10});
    const [inspection, setInspection] = useState<PageNumbersInspection | null>(flash?.pageNumbersInspection ?? null);
    const [result, setResult] = useState<PageNumbersResult | null>(flash?.pageNumbersResult ?? null);
    const [errors, setErrors] = useState<string[]>([]);
    const [sourceFormat, setSourceFormat] = useState<string | null>(null);
    const [positionOpen, setPositionOpen] = useState(false);
    const [progressOpen, setProgressOpen] = useState(false);
    const [stage, setStage] = useState<'idle' | 'uploading' | 'processing'>('idle');
    const fileInput = useRef<HTMLInputElement>(null);
    const selectedPages = useMemo(() => inspection && process.data.scope === 'selected' ? parsePageRange(process.data.selection, inspection.pageCount) : [], [inspection, process.data.scope, process.data.selection]);
    const numberedCount = inspection ? (process.data.scope === 'all' ? inspection.pageCount : selectedPages.length) : 0;

    useEffect(() => track('tool_viewed', {tool: 'pdf-page-numbers'}), []);
    useEffect(() => { if (flash?.pageNumbersInspection) { setInspection(flash.pageNumbersInspection); process.setData(data => ({...data, operation: flash.pageNumbersInspection!.operation, capability: flash.pageNumbersInspection!.capability})); } }, [flash?.pageNumbersInspection]);
    useEffect(() => { if (flash?.pageNumbersResult) setResult(flash.pageNumbersResult); }, [flash?.pageNumbersResult]);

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
    const inspect = (event: FormEvent) => { event.preventDefault(); setErrors([]); track('tool_started', {tool: 'pdf-page-numbers'}); upload.post('/pdf/page-numbers/inspect', {forceFormData: true, preserveScroll: true, onError: collectErrors}); };
    const submit = (event: FormEvent) => { event.preventDefault(); setErrors([]); if (process.data.scope === 'selected' && !selectedPages.length) return setErrors(['Enter page numbers or ranges such as 1, 3-5, 8.']); if (process.data.starting_number < 1 || process.data.starting_number > 999999) return setErrors(['Enter a valid starting page number.']); setProgressOpen(true); setStage('processing'); process.post('/pdf/page-numbers/process', {preserveScroll: true, onSuccess: page => { const value = (page.props.flash as {pageNumbersResult?: PageNumbersResult}).pageNumbersResult; if (value) { setResult(value); track('tool_completed', {tool: 'pdf-page-numbers', page_count: String(value.pageCount), numbered_page_count: String(value.numberedPageCount), position: value.position, format: value.format, duration: String(value.durationMilliseconds)}); } }, onError: values => { collectErrors(values); track('tool_failed', {tool: 'pdf-page-numbers'}); }, onFinish: () => setStage('idle')}); };
    const reset = () => { upload.reset(); process.reset(); upload.clearErrors(); process.clearErrors(); setInspection(null); setResult(null); setErrors([]); setSourceFormat(null); setProgressOpen(false); setStage('idle'); };
    const download = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); track('download_started', {tool: 'pdf-page-numbers'}); if (result) { const link = document.createElement('a'); link.href = result.downloadUrl; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove(); } setProgressOpen(false); };
    const openPicker = () => fileInput.current?.click();

    const canSubmit = Boolean(inspection) && !process.processing && numberedCount > 0;
    const submitLabel = process.processing ? 'Adding numbers…' : 'Add Page Numbers';
    const submitButton = <button type="submit" form="page-numbers-form" disabled={!canSubmit} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const dialogResult: ToolProgressResult | null = result ? {
        filename: result.filename,
        size: result.fileSize,
        metrics: [{label: 'Pages', value: String(result.pageCount)}, {label: 'Numbered', value: String(result.numberedPageCount)}, {label: 'Starts at', value: String(result.startingNumber)}],
        downloadUrl: result.downloadUrl,
        downloadLabel: 'Download PDF',
        expiresAt: result.expiresAt,
    } : null;
    const progressSummary = inspection ? `${inspection.pageCount} pages · ${numberedCount} numbered` : 'Preparing your PDF';
    const interstitialVisible = Boolean(inspection) && !result && stage === 'idle' && !process.processing;
    const position = positions.find(item => item.value === process.data.position) ?? positions[4];
    const previewText = process.data.format === 'page-number' ? `Page ${process.data.starting_number}` : process.data.format === 'number-of-total' ? `${process.data.starting_number} of ${numberedCount}` : process.data.format === 'page-number-of-total' ? `Page ${process.data.starting_number} of ${numberedCount}` : String(process.data.starting_number);

    return <AppLayout showHeader={false}><SeoHead seo={seo}/>
        <FileWorkflowHandoff route="/pdf/page-numbers" acceptedFormats={['pdf']} toolId={toolId} onClaim={(file, format) => choose([file], format)}/>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) choose([file]); }}/>

        <ToolWorkbench
            title={tool.name}
            description="Add page numbers to your PDF and choose where they appear. Numbers stay selectable."
            ads={ads}
            actions={result ? undefined : submitButton}
            toolbar={result ? undefined : <>
                <ToolToolbarButton icon={<FilePlus2 aria-hidden="true" size={16}/>} onClick={openPicker} disabled={upload.processing || process.processing}>Replace file</ToolToolbarButton>
                <ToolToolbarDivider/>
                <ToolSegmentedControl label="Pages to number" value={process.data.scope} onChange={value => process.setData('scope', value as Scope)} options={[{value: 'all', label: 'All pages'}, {value: 'selected', label: 'Selected'}]}/>
                <Popover open={positionOpen} onOpenChange={setPositionOpen}>
                    <PopoverTrigger asChild>
                        <ToolToolbarButton icon={<ListOrdered aria-hidden="true" size={16}/>} disabled={!inspection || process.processing} aria-haspopup="dialog" aria-expanded={positionOpen}>Position</ToolToolbarButton>
                    </PopoverTrigger>
                    <PopoverContent className="w-52 p-1" align="start">
                        <p className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">Position</p>
                        {positions.map(item => <button key={item.value} type="button" onClick={() => { process.setData('position', item.value); setPositionOpen(false); }} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary">
                            <span>{item.label}</span>
                            {process.data.position === item.value && <Check aria-hidden="true" size={15}/>}
                        </button>)}
                    </PopoverContent>
                </Popover>
                <ToolToolbarStat>{inspection ? `${inspection.pageCount} pages · ${numberedCount} numbered` : 'No file'}</ToolToolbarStat>
            </>}
            privacyTtlMinutes={limits.ttlMinutes}
            supporting={<ToolSupportingShell>
                <ToolHowTo title="How to add page numbers to a PDF" steps={['Upload your PDF.', 'Choose which pages to number.', 'Select the format and position.', 'Choose the starting number and font size.', 'Add the numbers and download your PDF.']}>
                    <p className="mt-3 text-md leading-6 text-slate-500">Numbers are added as selectable vector text. Existing text, images, links, page sizes and rotations are preserved.</p>
                </ToolHowTo>
                <ToolWhatItDoes title="Positions and formats" items={['Six positions place the number in a page corner or edge centre.', 'Plain numbers, “Page 1”, “1 of N” and “Page 1 of N” are supported.', 'For “of N” formats, N is the number of selected pages.', 'The preview follows your position, format and font size.']}/>
                <ToolLimits items={[{label: 'Format', value: 'PDF only'}, {label: 'Per file', value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`}, {label: 'Font sizes', value: limits.fontSizes.map(size => `${size} pt`).join(', ')}, {label: 'Files deleted', value: `After ${limits.ttlMinutes} minutes`}]}/>
                <ToolUses uses={['Reports', 'Contracts', 'Manuscripts', 'Printed handouts', 'Court filings']}/>
                <ToolFaq faqs={[
                    {question: 'Are the numbers selectable text?', answer: 'Yes. Numbers are added as native vector text, not baked into a screenshot.'},
                    {question: 'What if the PDF already has numbers?', answer: 'The tool adds another number layer. Choose a different position or start from a PDF without existing numbers for a clean result.'},
                    {question: 'How do mixed page sizes work?', answer: 'Each page keeps its own size and orientation. The number is placed relative to that page.'},
                    {question: 'When are my files deleted?', answer: `Uploaded copies and the numbered PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`},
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
                {result ? <div data-tool-result tabIndex={-1} className="outline-none"><FileResult title="Your numbered PDF is ready" icon={<Download className="mx-auto text-emerald-600" size={44}/>} filename={result.filename} size={result.fileSize} metrics={[{label: 'Pages', value: String(result.pageCount)}, {label: 'Numbered', value: String(result.numberedPageCount)}, {label: 'Starts at', value: String(result.startingNumber)}]} downloadUrl={result.downloadUrl} downloadLabel="Download PDF" onDownload={() => track('download_started', {tool: 'pdf-page-numbers'})} actions={<FileWorkflowActions file={upload.data.file} sourceFormat={sourceFormat} manifest={fileActionManifest} currentToolId={toolId} startAgainLabel="Number another PDF" onStartAgain={reset}/>}/></div>
                    : !inspection ? <form onSubmit={inspect}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={upload.processing} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset} progress={upload.progress?.percentage ?? null} notes={`PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)}`}>
                            <button type="submit" disabled={!upload.data.file || upload.processing} className="mx-auto flex min-h-11 w-full max-w-2xl items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40">{upload.processing ? 'Inspecting PDF…' : 'Continue'}</button>
                        </ToolSingleFileStage>
                        {errors.length > 0 && <div role="alert" className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><ul className="list-disc pl-5">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
                    </form> : <form id="page-numbers-form" onSubmit={submit}>
                        <ToolSingleFileStage file={upload.data.file} format={sourceFormat} accept="application/pdf,.pdf" disabled={process.processing} inspection={inspection} showPreview={false} onChoose={files => choose(files)} onReplace={file => choose([file])} onRemove={reset}>
                            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                                <div className="space-y-4">
                                    <ToolSettingsSection title="Pages" description="Number every page or only the pages you choose.">
                                        <ToolOptionCards label="Page scope" name="number-scope" value={process.data.scope} onChange={value => process.setData('scope', value as Scope)} options={[{value: 'all', label: 'All pages'}, {value: 'selected', label: 'Selected pages'}]} columns={2} disabled={process.processing}/>
                                        {process.data.scope === 'selected' && <div className="mt-4">
                                            <label htmlFor="number-selection" className="font-medium">Pages to number</label>
                                            <input id="number-selection" value={process.data.selection} onChange={event => process.setData('selection', event.target.value)} placeholder="1,3-5,8" className="mt-2 w-full rounded-lg border px-4 py-3"/>
                                            <p className="mt-1 text-sm text-slate-500">Pages 1–{inspection.pageCount}; ranges and comma-separated pages are supported. {selectedPages.length} selected.</p>
                                        </div>}
                                    </ToolSettingsSection>
                                    <ToolSettingsSection title="Position" description="Avoid placing numbers over important content.">
                                        <ToolOptionCards label="Position" name="number-position" value={process.data.position} onChange={value => process.setData('position', value as Position)} options={positions.map(item => ({value: item.value, label: item.short, ariaLabel: item.label}))} columns={3} disabled={process.processing}/>
                                    </ToolSettingsSection>
                                    <ToolSettingsSection title="Number format">
                                        <ToolOptionCards label="Number format" name="number-format" value={process.data.format} onChange={value => process.setData('format', value as NumberFormat)} options={formats} columns={4} disabled={process.processing}/>
                                    </ToolSettingsSection>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <ToolField label="Start numbering at" htmlFor="starting-number">
                                            <input id="starting-number" type="number" min="1" max="999999" value={process.data.starting_number} onChange={event => process.setData('starting_number', Number(event.target.value))} className="w-full rounded-lg border px-4 py-3"/>
                                        </ToolField>
                                        <ToolField label="Font size" htmlFor="font-size">
                                            <NativeSelect id="font-size" value={process.data.font_size} onChange={event => process.setData('font_size', Number(event.target.value))}>
                                                {limits.fontSizes.map(size => <option value={size} key={size}>{size} pt</option>)}
                                            </NativeSelect>
                                        </ToolField>
                                    </div>
                                    <ToolSummaryLine>{numberedCount} {numberedCount === 1 ? 'page' : 'pages'} will be numbered, starting at {process.data.starting_number}.</ToolSummaryLine>
                                    <p className="text-sm text-slate-500">Choose a position that doesn&apos;t overlap important document content.</p>
                                </div>
                                <aside>
                                    <p className="font-semibold">Approximate preview</p>
                                    <div className="relative mt-2 overflow-hidden rounded-lg border bg-white shadow-inner">
                                        <ToolFilePreview file={upload.data.file} format={sourceFormat}/>
                                        <div className={`pointer-events-none absolute inset-0 flex p-4 ${position.area}`}>
                                            <span className="whitespace-nowrap font-semibold text-slate-800" style={{fontSize: `${Math.max(9, process.data.font_size * 1.2)}px`}}>{previewText}</span>
                                        </div>
                                    </div>
                                    <p className="mt-2 text-xs text-slate-500">Preview is approximate. Final placement is calculated per page.</p>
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
            label="Adding page numbers"
            steps={[{title: 'Uploading PDF'}, {title: 'Adding numbers'}, {title: 'Ready to download'}]}
            stage={stage}
            progress={upload.progress?.percentage ?? null}
            summary={progressSummary}
            result={dialogResult}
            errors={errors}
            ttlMinutes={limits.ttlMinutes}
            onClose={() => setProgressOpen(false)}
            onDownload={download}
            readyTitle="Your numbered PDF is ready"
            errorTitle="Page numbers were not added"
        />
        <FloatingInterstitial placement="tool-interstitial" config={ads} visible={interstitialVisible}/>
    </AppLayout>;
}
