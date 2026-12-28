import {useEffect, useMemo, useRef, useState} from 'react';
import {router, usePage} from '@inertiajs/react';
import {SimpleSelect} from '@/components/documents/fields';
import {DocumentCanvas} from '@/components/documents/document-canvas';
import {TemplatePicker} from '@/components/documents/template-picker';
import {TotalsSummary} from '@/components/documents/totals-summary';
import {SeoHead} from '@/components/seo-head';
import {ToolProgressPanel, type ToolProgressResult} from '@/components/tools/tool-progress-panel';
import {ToolResultSidebar} from '@/components/tools/tool-result-sidebar';
import {ToolSidebar, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {Button} from '@/components/ui/button';
import {LockKeyhole, RotateCcw} from '@/components/icons';
import {AppLayout} from '@/layouts/app-layout';
import {calculate} from '@/lib/documents/calculator';
import {CURRENCY_CODES, currencyInfo} from '@/lib/documents/currency';
import {createDocument, createLineItem, updateMeta, updateParty} from '@/lib/documents/state';
import {formatMoney} from '@/lib/documents/format';
import type {
    BusinessDocument,
    CurrencyCode,
    CurrencyInfo,
    DocumentDefaults,
    DocumentLimits,
    DocumentRenderResult,
    DocumentTemplateInfo,
    DocumentType,
    LineItem,
    PaperSize,
} from '@/lib/documents/types';
import type {AdConfig, Seo, Tool} from '@/types';

export type DocumentToolProps = {
    tool: Tool;
    relatedTools: Tool[];
    seo: Seo;
    ads: AdConfig;
    limits: DocumentLimits;
    templates: DocumentTemplateInfo[];
    currencies: CurrencyInfo[];
    accentColors: string[];
    fontFamilies: {value: string; label: string}[];
    defaults: DocumentDefaults;
};

function initialDocument(type: DocumentType, defaults: DocumentDefaults, templates: DocumentTemplateInfo[]): BusinessDocument {
    const document = createDocument(type, defaults.currency);
    const template = templates.some(candidate => candidate.id === defaults.template)
        ? defaults.template
        : templates[0]?.id ?? document.template;

    return {
        ...document,
        template,
        paperSize: defaults.paperSize,
        meta: {
            ...document.meta,
            issueDate: defaults.issueDate,
            ...(type === 'invoice' ? {dueDate: defaults.dueDate} : {}),
            ...(type === 'quotation' ? {validUntil: defaults.validUntil} : {}),
            ...(type === 'receipt' ? {paymentDate: defaults.issueDate} : {}),
        },
        items: [createLineItem({description: '', quantityMilli: 1000, unitPriceMinor: 0})],
    };
}

export function DocumentWorkspace({type, tool, relatedTools, seo, ads, limits, templates, currencies, accentColors, fontFamilies, defaults}: DocumentToolProps & {type: DocumentType}) {
    const [document, setDocument] = useState<BusinessDocument>(() => initialDocument(type, defaults, templates));
    const [logo, setLogo] = useState<File | null>(null);
    const [logoUrl, setLogoUrl] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const logoInput = useRef<HTMLInputElement>(null);

    const flash = usePage<{flash: {documentResult?: DocumentRenderResult}}>().props.flash;
    const flashResult = flash?.documentResult ?? null;
    const [result, setResult] = useState<DocumentRenderResult | null>(flashResult);
    const [progressOpen, setProgressOpen] = useState(Boolean(flashResult));
    const [stage, setStage] = useState<'idle' | 'processing'>('idle');

    useEffect(() => {
        if (flashResult) {
            setResult(flashResult);
            setProgressOpen(true);
        }
    }, [flashResult]);

    useEffect(() => {
        if (logo === null) {
            setLogoUrl(null);

            return;
        }

        const url = URL.createObjectURL(logo);
        setLogoUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [logo]);

    const totals = useMemo(() => {
        try {
            return calculate(document, {allowZeroTotal: true});
        } catch {
            return null;
        }
    }, [document]);

    const template = templates.find(candidate => candidate.id === document.template) ?? templates[0];
    const currencyOptions = (currencies.length > 0 ? currencies : CURRENCY_CODES.map(code => currencyInfo(code)))
        .map(currency => ({value: currency.code, label: `${currency.code} - ${currency.label}`}));
    const paperSizeOptions = limits.paperSizes.map(size => ({value: size.id, label: size.label}));
    const isReceipt = type === 'receipt';
    const isQuotation = type === 'quotation';
    const activeAccent = /^#[0-9a-fA-F]{6}$/.test(document.accentColor ?? '')
        ? String(document.accentColor).toLowerCase()
        : template?.accentColor ?? '#0f172a';

    const patch = (values: Partial<BusinessDocument>) => setDocument(current => ({...current, ...values}));
    const updateItemState = (index: number, values: Partial<LineItem>) => setDocument(current => ({
        ...current,
        items: current.items.map((item, position) => position === index ? {...item, ...values} : item),
    }));

    const addItem = () => setDocument(current => ({
        ...current,
        items: [...current.items, createLineItem()],
    }));

    const removeItem = (index: number) => setDocument(current => ({
        ...current,
        items: current.items.filter((_, position) => position !== index),
    }));

    const validate = (): string[] => {
        const problems: string[] = [];

        if ((document.business.name ?? '').trim() === '') {
            problems.push('Add your business name.');
        }

        if (!isReceipt && (document.customer.name ?? '').trim() === '') {
            problems.push('Add the customer name.');
        }

        if (document.meta.number.trim() === '') {
            problems.push(`Add the ${type} number.`);
        }

        if (document.items.some(item => item.description.trim() === '')) {
            problems.push('Describe every line item.');
        }

        if (document.items.length === 0) {
            problems.push('Add at least one line item.');
        }

        if (totals === null) {
            problems.push('The total must be greater than zero.');
        } else if (totals.grandTotalMinor <= 0) {
            problems.push('Add a price so the total is greater than zero.');
        }

        const payload = JSON.stringify(toPayload(document));
        if (new Blob([payload]).size > limits.maxPayloadBytes) {
            problems.push('The document is too large. Reduce the notes or terms.');
        }

        return problems;
    };

    const submit = () => {
        const problems = validate();
        setErrors({});

        if (problems.length > 0) {
            setErrors({document: problems.join(' ')});

            return;
        }

        setStage('processing');
        setProgressOpen(true);
        router.post('/documents/render', {
            document: JSON.stringify(toPayload(document)),
            logo,
        }, {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => {
                setProcessing(true);
                setStage('processing');
                setProgressOpen(true);
            },
            onFinish: () => {
                setProcessing(false);
                setStage('idle');
            },
            onError: next => {
                setErrors(next as Record<string, string>);
                setProgressOpen(false);
            },
            onSuccess: page => {
                const nextResult = (page.props.flash as {documentResult?: DocumentRenderResult})?.documentResult;

                if (nextResult) {
                    setResult(nextResult);
                    setProgressOpen(true);
                }
            },
        });
    };

    const print = () => {
        if (result) {
            window.open(result.downloadUrl, '_blank', 'noopener');
        }
    };

    const keepEditing = () => {
        setProgressOpen(false);
        setResult(null);
        setErrors({});
    };

    const reset = () => {
        setDocument(initialDocument(type, defaults, templates));
        setLogo(null);
        setErrors({});
        setResult(null);
        setProgressOpen(false);
        setStage('idle');
    };

    const onLogoSelected = (file: File | null) => {
        setErrors(current => ({...current, logo: ''}));

        if (file === null) {
            setLogo(null);

            return;
        }

        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setErrors(current => ({...current, logo: 'Use a JPEG, PNG or WebP logo.'}));

            return;
        }

        if (file.size > limits.maxLogoSizeBytes) {
            setErrors(current => ({...current, logo: `The logo must be ${Math.round(limits.maxLogoSizeBytes / 1024 / 1024)} MB or smaller.`}));

            return;
        }

        setLogo(file);
    };

    const formId = `document-${type}-form`;
    const typeLabel = `${type.charAt(0).toUpperCase()}${type.slice(1)}`;
    const submitLabel = processing ? 'Generating PDF...' : 'Download PDF';
    const submitButton = <button type="submit" form={formId} disabled={processing} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const editorSidebar = <ToolSidebar
        title={tool.name}
        description={tool.description}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        settingsDisabled={processing}
        actions={<>
            <ToolSidebarPrimaryButton type="submit" disabled={processing}>{submitLabel}</ToolSidebarPrimaryButton>
            <div className="grid grid-cols-2 gap-2">
                <ToolSidebarSecondaryButton type="button" onClick={print} disabled={!result || processing}>Print</ToolSidebarSecondaryButton>
                <ToolSidebarSecondaryButton type="button" onClick={reset} disabled={processing}><RotateCcw aria-hidden="true" size={15}/>New task</ToolSidebarSecondaryButton>
            </div>
        </>}
    >
        <ToolSidebarSection title="Template">
            <TemplatePicker
                templates={templates}
                value={document.template}
                paperSize={document.paperSize}
                onChange={id => patch({template: id})}
            />
        </ToolSidebarSection>

        <ToolSidebarSection title="Accent colour">
            <div id="accent-color" role="radiogroup" aria-label="Accent colour" className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    role="radio"
                    aria-checked={document.accentColor === null}
                    onClick={() => patch({accentColor: null})}
                    className={`min-h-9 rounded-lg border px-3 text-xs font-semibold ${document.accentColor === null ? 'border-brand-secondary bg-brand-soft text-brand-strong ring-1 ring-brand-secondary' : 'bg-white text-slate-600'}`}
                >
                    Template
                </button>
                {accentColors.map(accent => <button
                    key={accent}
                    type="button"
                    role="radio"
                    aria-checked={document.accentColor === accent}
                    aria-label={`Accent colour ${accent}`}
                    title={accent}
                    onClick={() => patch({accentColor: accent})}
                    className={`size-9 rounded-full border-2 ${document.accentColor === accent ? 'border-brand-strong ring-2 ring-brand-secondary/40' : 'border-white'} shadow-xs`}
                    style={{backgroundColor: accent}}
                />)}
                <label className="relative grid size-9 cursor-pointer place-items-center rounded-full border-2 border-dashed border-slate-300 bg-white transition-colors hover:border-brand-secondary" title="Custom colour">
                    <input
                        type="color"
                        aria-label="Custom accent colour"
                        value={activeAccent}
                        onChange={event => patch({accentColor: event.target.value.toLowerCase()})}
                        className="absolute inset-0 size-full cursor-pointer opacity-0"
                    />
                    <span aria-hidden="true" className="size-5 rounded-full ring-1 ring-slate-200" style={{backgroundColor: activeAccent}}/>
                </label>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">Use the template colour, pick a preset, or choose your own custom colour.</p>
        </ToolSidebarSection>

        <ToolSidebarSection title="Document setup">
            <div className="grid gap-3">
                <div>
                    <label htmlFor="document-font" className="text-sm font-medium text-slate-800">Font</label>
                    <div className="mt-1.5">
                        <SimpleSelect
                            id="document-font"
                            ariaLabel="Font"
                            value={document.fontFamily ?? 'inter'}
                            options={fontFamilies.length > 0 ? fontFamilies : [{value: 'inter', label: 'Inter'}, {value: 'lora', label: 'Lora'}, {value: 'jetbrains-mono', label: 'JetBrains Mono'}, {value: 'dejavu', label: 'DejaVu Sans'}]}
                            onChange={value => patch({fontFamily: value})}
                        />
                    </div>
                </div>
                <div>
                    <label htmlFor="document-currency" className="text-sm font-medium text-slate-800">Currency</label>
                    <div className="mt-1.5">
                        <SimpleSelect
                            id="document-currency"
                            ariaLabel="Currency"
                            value={document.currency}
                            options={currencyOptions}
                            onChange={value => patch({currency: value as CurrencyCode})}
                        />
                    </div>
                </div>
                <div>
                    <label htmlFor="paper-size" className="text-sm font-medium text-slate-800">Paper size</label>
                    <div className="mt-1.5">
                        <SimpleSelect
                            id="paper-size"
                            ariaLabel="Paper size"
                            value={document.paperSize}
                            options={paperSizeOptions}
                            onChange={value => {
                                const paper = value as PaperSize;
                                const compatible = templates.some(candidate => candidate.id === document.template && candidate.paperSizes.includes(paper));
                                patch({paperSize: paper, template: compatible ? document.template : (templates[0]?.id ?? document.template)});
                            }}
                        />
                    </div>
                </div>
            </div>
        </ToolSidebarSection>

        <ToolSidebarSection title="Summary">
            <div className="rounded-lg border bg-slate-50/60 p-3">
                <p className="text-sm font-semibold text-brand-strong">{typeLabel} {document.meta.number.trim() || 'draft'}</p>
                <p className="mt-0.5 text-xs text-slate-500">{template?.name ?? 'Standard'} · {document.paperSize === 'a4' ? 'A4' : 'US Letter'} · {document.currency}</p>
                {totals && <p className="mt-1 text-sm font-semibold text-brand-ink">{formatMoney(totals.grandTotalMinor, totals.currency)}</p>}
            </div>
            <div className="mt-3"><TotalsSummary totals={totals} type={type}/></div>
        </ToolSidebarSection>

        <ToolSidebarSection title="Privacy">
            <p className="flex gap-2 text-sm leading-6 text-slate-600"><LockKeyhole aria-hidden="true" size={16} className="mt-1 shrink-0"/><span>Your content stays in this browser until you export. No account required.</span></p>
        </ToolSidebarSection>
    </ToolSidebar>;
    const dialogResult: ToolProgressResult | null = result ? {
        title: `Your ${type} is ready`,
        summary: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${formatMoney(result.totals.grandTotalMinor, result.totals.currency)} · ${result.totals.lines.length} ${result.totals.lines.length === 1 ? 'line item' : 'line items'}`,
        filename: result.filename,
        size: result.fileSize,
        metrics: [
            {label: 'Pages', value: String(result.pageCount)},
            {label: 'Total', value: formatMoney(result.totals.grandTotalMinor, result.totals.currency)},
            {label: 'Line items', value: String(result.totals.lines.length)},
        ],
        downloadUrl: result.downloadUrl,
        downloadLabel: `Download ${result.filename}`,
        expiresAt: result.expiresAt,
    } : null;
    const sidebar = dialogResult && progressOpen
        ? <ToolResultSidebar
            tool={tool}
            toolId={tool.id}
            result={dialogResult}
            ttlMinutes={limits.ttlMinutes}
            onKeepEditing={keepEditing}
            onNewTask={reset}
            onDeleteFiles={reset}
        />
        : editorSidebar;
    const workspaceHeader = <ToolWorkspaceHeader
        title={tool.name}
        icon={tool.icon}
        iconUrl={tool.iconUrl}
        iconBackground={tool.iconBackground}
        hasTask
        summary={`${typeLabel} ${document.meta.number.trim() || 'draft'} · ${template?.name ?? 'Standard'} · ${document.paperSize === 'a4' ? 'A4' : 'US Letter'}`}
        busy={processing}
        busyLabel={submitLabel}
        onNewTask={reset}
        newTaskDisabled={processing}
        primaryAction={submitButton}
    />;

    return <AppLayout showHeader={false} showFooter={false}>
        <SeoHead seo={seo}/>
        <ToolWorkbench
            title={tool.name}
            description={tool.description}
            ads={ads}
            app={tool}
            sidebar={sidebar}
            workspaceHeader={dialogResult && progressOpen ? undefined : workspaceHeader}
            feedbackToolId={tool.id}
            formId={formId}
            onSubmit={event => { event.preventDefault(); submit(); }}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            {progressOpen ? <ToolProgressPanel
                toolId={tool.id}
                open={progressOpen}
                label={`Creating your ${type}`}
                stage={stage}
                progress={null}
                summary={stage === 'processing' ? `Preparing your ${type} PDF` : `${typeLabel} draft`}
                items={[{name: `${typeLabel} ${document.meta.number.trim() || 'draft'}`, meta: `${document.items.length} ${document.items.length === 1 ? 'line item' : 'line items'} ? ${template?.name ?? 'Standard'}`}]}
                result={dialogResult}
                errors={Object.values(errors).filter((message): message is string => typeof message === 'string' && message !== '')}
                ttlMinutes={limits.ttlMinutes}
                onClose={() => { if (result) { reset(); } else { setProgressOpen(false); } }}
                onKeepEditing={keepEditing}
                relatedTools={relatedTools}
                actions={dialogResult ? <Button type="button" variant="outline" size="sm" onClick={print}>Print</Button> : undefined}
                readyTitle={`Your ${type} is ready`}
                errorTitle={`The ${type} could not be created`}
            /> : <div className="w-full">
                <input
                    ref={logoInput}
                    id="business-logo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Upload logo"
                    tabIndex={-1}
                    onChange={event => onLogoSelected(event.target.files?.[0] ?? null)}
                    className="sr-only"
                />

                {errors.document && <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">{errors.document}</p>}
                {errors.logo && <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">{errors.logo}</p>}
                {Object.entries(errors).filter(([key]) => !['document', 'logo'].includes(key)).map(([key, message]) => message && <p key={key} role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">{message}</p>)}

                <DocumentCanvas
                    document={document}
                    totals={totals}
                    template={template}
                    accentColor={activeAccent}
                    logoUrl={logoUrl}
                    limits={limits}
                    onAddLogo={() => logoInput.current?.click()}
                    onPatch={patch}
                    onPartyChange={(party, values) => setDocument(current => updateParty(current, party, values))}
                    onUpdateMeta={values => setDocument(current => updateMeta(current, values))}
                    onUpdatePayment={values => patch({payment: {...document.payment, ...values}})}
                    onUpdateItem={updateItemState}
                    onAddItem={addItem}
                    onRemoveItem={removeItem}
                />
            </div>}
        </ToolWorkbench>
    </AppLayout>;
}

function toPayload(document: BusinessDocument): Record<string, unknown> {
    return JSON.parse(JSON.stringify(document)) as Record<string, unknown>;
}
