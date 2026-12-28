import {useEffect, useMemo, useState} from 'react';
import {router, usePage} from '@inertiajs/react';
import {AdSlot} from '@/components/ads/ad-slot';
import {DocumentPreview} from '@/components/documents/document-preview';
import {LineItemsEditor} from '@/components/documents/line-items-editor';
import {MoneyInput, RateInput} from '@/components/documents/number-inputs';
import {SectionCard, SimpleSelect, TextField, PartyFields} from '@/components/documents/fields';
import {TemplatePicker} from '@/components/documents/template-picker';
import {TotalsSummary} from '@/components/documents/totals-summary';
import {SeoHead} from '@/components/seo-head';
import {ToolSidebar, ToolSidebarPrimaryButton, ToolSidebarSecondaryButton, ToolSidebarSection} from '@/components/tools/tool-sidebar';
import {ToolSummaryLine} from '@/components/tools/tool-settings';
import {ToolWorkbench} from '@/components/tools/tool-workbench';
import {ToolWorkspaceHeader} from '@/components/tools/tool-workspace-header';
import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {Download, CheckCircle2, LockKeyhole, Plus, RotateCcw, Trash2} from '@/components/icons';
import {AppLayout} from '@/layouts/app-layout';
import {calculate} from '@/lib/documents/calculator';
import {CURRENCY_CODES, currencyInfo} from '@/lib/documents/currency';
import {createDocument, createLineItem, updateMeta, updateParty} from '@/lib/documents/state';
import {formatMoney} from '@/lib/documents/format';
import {formatFileSize} from '@/lib/format-file-size';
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
    defaults: DocumentDefaults;
};

const DISCOUNT_OPTIONS = [
    {value: 'none', label: 'None'},
    {value: 'percent', label: 'Percentage'},
    {value: 'fixed', label: 'Fixed amount'},
] as const;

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

export function DocumentWorkspace({type, tool, seo, ads, limits, templates, currencies, accentColors, defaults}: DocumentToolProps & {type: DocumentType}) {
    const [document, setDocument] = useState<BusinessDocument>(() => initialDocument(type, defaults, templates));
    const [logo, setLogo] = useState<File | null>(null);
    const [logoUrl, setLogoUrl] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [notice, setNotice] = useState<string | null>(null);

    const flash = usePage<{flash: {documentResult?: DocumentRenderResult}}>().props.flash;
    const flashResult = flash?.documentResult ?? null;
    const [result, setResult] = useState<DocumentRenderResult | null>(flashResult);

    useEffect(() => {
        if (flashResult) {
            setResult(flashResult);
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
        .map(currency => ({value: currency.code, label: `${currency.code} — ${currency.label}`}));
    const paperSizeOptions = limits.paperSizes.map(size => ({value: size.id, label: size.label}));
    const templateOptions = templates.filter(candidate => candidate.paperSizes.includes(document.paperSize));
    const isReceipt = type === 'receipt';
    const isQuotation = type === 'quotation';

    const patch = (values: Partial<BusinessDocument>) => setDocument(current => ({...current, ...values}));
    const updateItem = (index: number, values: Partial<LineItem>) => setDocument(current => ({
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
        setNotice(null);

        if (problems.length > 0) {
            setErrors({document: problems.join(' ')});

            return;
        }

        router.post('/documents/render', {
            document: JSON.stringify(toPayload(document)),
            logo,
        }, {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onError: next => setErrors(next as Record<string, string>),
            onSuccess: page => {
                const nextResult = (page.props.flash as {documentResult?: DocumentRenderResult})?.documentResult;

                if (nextResult) {
                    setResult(nextResult);
                }

                setNotice('Your PDF is ready to download.');
                window.setTimeout(() => setNotice(null), 6000);
            },
        });
    };

    const print = () => {
        if (result) {
            window.open(result.downloadUrl, '_blank', 'noopener');
        }
    };

    const reset = () => {
        setDocument(initialDocument(type, defaults, templates));
        setLogo(null);
        setErrors({});
        setNotice(null);
        setResult(null);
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

    const addressField = (party: 'business' | 'customer') => ({
        value: document[party].addressLines,
        onChange: (lines: string[]) => setDocument(current => updateParty(current, party, {addressLines: lines})),
    });

    const formId = `document-${type}-form`;
    const typeLabel = `${type.charAt(0).toUpperCase()}${type.slice(1)}`;
    const submitLabel = processing ? 'Generating PDF...' : 'Download PDF';
    const submitButton = <button type="submit" form={formId} disabled={processing} className="inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">{submitLabel}</button>;
    const sidebar = <ToolSidebar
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
        <ToolSidebarSection title="Document summary">
            <div className="space-y-2 text-sm leading-6 text-slate-600">
                <p><strong className="font-semibold text-brand-strong">{typeLabel} {document.meta.number.trim() || 'draft'}</strong></p>
                <p>{template?.name ?? 'Standard'} · {document.paperSize === 'a4' ? 'A4' : 'US Letter'} · {document.currency}</p>
                {totals && <ToolSummaryLine>Total {formatMoney(totals.grandTotalMinor, totals.currency)}</ToolSummaryLine>}
            </div>
        </ToolSidebarSection>
        <ToolSidebarSection title="Privacy">
            <p className="flex gap-2 text-sm leading-6 text-slate-600"><LockKeyhole aria-hidden="true" size={16} className="mt-1 shrink-0"/><span>Your content stays in this browser until you export. No account required.</span></p>
        </ToolSidebarSection>
    </ToolSidebar>;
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
            workspaceHeader={workspaceHeader}
            feedbackToolId={tool.id}
            formId={formId}
            onSubmit={event => { event.preventDefault(); submit(); }}
            privacyTtlMinutes={limits.ttlMinutes}
        >
            <div className="w-full">
            {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-900">{notice}</p>}

            {result && <section aria-label="Download result" className="mt-4 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-emerald-700 ring-1 ring-emerald-200"><CheckCircle2 size={20}/></span>
                    <div>
                        <p className="font-semibold text-emerald-950">{result.filename}</p>
                        <p className="text-sm text-emerald-800">
                            {result.pageCount} {result.pageCount === 1 ? 'page' : 'pages'} · {formatFileSize(result.fileSize)} · link expires in {limits.ttlMinutes} minutes
                        </p>
                        <p className="mt-1 text-sm text-emerald-900">
                            Total {formatMoney(result.totals.grandTotalMinor, result.totals.currency)} · {result.totals.lines.length} line items
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button asChild>
                        <a href={result.downloadUrl} download>
                            <Download size={16}/> Download PDF
                        </a>
                    </Button>
                    <Button variant="outline" onClick={print}>Print</Button>
                </div>
            </section>}

            {errors.document && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">{errors.document}</p>}
            {errors.logo && <p role="alert" className="mt-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">{errors.logo}</p>}

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,46%)]">
                <div className="grid gap-4">
                    <SectionCard title="Your business" description="Shown in the document header.">
                        <PartyFields
                            party={document.business}
                            prefix="business"
                            nameLabel="Business name"
                            onChange={values => setDocument(current => updateParty(current, 'business', values))}
                        />
                        <Field label="Logo" htmlFor="business-logo" hint="JPEG, PNG or WebP, up to 4 MB. Not stored after export." error={errors.logo}>
                            <div className="flex flex-wrap items-center gap-3">
                                {logoUrl && <img src={logoUrl} alt="Logo preview" className="h-12 w-auto rounded border bg-white object-contain p-1"/>}
                                <Input
                                    id="business-logo"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="max-w-sm"
                                    onChange={event => onLogoSelected(event.target.files?.[0] ?? null)}
                                />
                                {logo && <Button variant="ghost" size="sm" onClick={() => onLogoSelected(null)}>Remove</Button>}
                            </div>
                        </Field>
                        <AddressFieldLines id="business-address" {...addressField('business')}/>
                    </SectionCard>

                    <SectionCard title="Customer" description={isReceipt ? 'Optional for a walk-in customer.' : 'Who this document is addressed to.'}>
                        <PartyFields
                            party={document.customer}
                            prefix="customer"
                            requiredName={!isReceipt}
                            showCompany={!isReceipt}
                            onChange={values => setDocument(current => updateParty(current, 'customer', values))}
                        />
                        <AddressFieldLines id="customer-address" {...addressField('customer')}/>
                    </SectionCard>

                    <SectionCard title="Document details">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <TextField
                                id="meta-number"
                                label={`${type.charAt(0).toUpperCase()}${type.slice(1)} number *`}
                                value={document.meta.number}
                                onChange={value => setDocument(current => updateMeta(current, {number: value}))}
                            />
                            <Field label="Currency" htmlFor="currency">
                                <SimpleSelect
                                    id="currency"
                                    ariaLabel="Currency"
                                    value={document.currency}
                                    options={currencyOptions}
                                    onChange={value => patch({currency: value as CurrencyCode})}
                                />
                            </Field>
                            <TextField
                                id="meta-issue"
                                type="date"
                                label="Issue date"
                                value={document.meta.issueDate}
                                onChange={value => setDocument(current => updateMeta(current, {issueDate: value}))}
                            />
                            {type === 'invoice' && <TextField
                                id="meta-due"
                                type="date"
                                label="Due date"
                                value={document.meta.dueDate ?? ''}
                                onChange={value => setDocument(current => updateMeta(current, {dueDate: value || null}))}
                            />}
                            {type === 'quotation' && <TextField
                                id="meta-valid"
                                type="date"
                                label="Valid until"
                                value={document.meta.validUntil ?? ''}
                                onChange={value => setDocument(current => updateMeta(current, {validUntil: value || null}))}
                            />}
                            {type === 'receipt' && <TextField
                                id="meta-paid"
                                type="date"
                                label="Payment date"
                                value={document.meta.paymentDate ?? ''}
                                onChange={value => setDocument(current => updateMeta(current, {paymentDate: value || null}))}
                            />}
                            <TextField
                                id="meta-reference"
                                label={isReceipt ? 'Transaction reference' : 'Reference'}
                                value={document.meta.reference ?? ''}
                                onChange={value => setDocument(current => updateMeta(current, {reference: value || null}))}
                            />
                            {type === 'invoice' && <TextField
                                id="meta-po"
                                label="Purchase order"
                                value={document.meta.purchaseOrder ?? ''}
                                onChange={value => setDocument(current => updateMeta(current, {purchaseOrder: value || null}))}
                            />}
                            {type === 'quotation' && <TextField
                                id="meta-project"
                                label="Project name"
                                value={document.meta.projectName ?? ''}
                                onChange={value => setDocument(current => updateMeta(current, {projectName: value || null}))}
                            />}
                            {isReceipt && <TextField
                                id="meta-method"
                                label="Payment method"
                                value={document.payment?.method ?? ''}
                                onChange={value => patch({payment: {...document.payment, method: value || null}})}
                            />}
                        </div>

                        <Field label="Paper size" htmlFor="paper-size">
                            <SimpleSelect
                                id="paper-size"
                                ariaLabel="Paper size"
                                value={document.paperSize}
                                options={paperSizeOptions}
                                onChange={value => {
                                    const paper = value as BusinessDocument['paperSize'];
                                    const compatible = templates.some(candidate => candidate.id === document.template && candidate.paperSizes.includes(paper));
                                    patch({paperSize: paper, template: compatible ? document.template : (templates[0]?.id ?? document.template)});
                                }}
                            />
                        </Field>

                        <Field label="Template" htmlFor="template">
                            <TemplatePicker
                                templates={templateOptions}
                                value={document.template}
                                paperSize={document.paperSize}
                                onChange={value => patch({template: value})}
                            />
                        </Field>

                        <Field label="Accent colour" htmlFor="accent-color" hint="Applied to headings, rules and the totals emphasis.">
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
                            </div>
                        </Field>
                    </SectionCard>

                    <SectionCard title="Line items" description="Quantities support up to three decimal places.">
                        <LineItemsEditor
                            items={document.items}
                            currency={document.currency}
                            totals={totals}
                            maxItems={limits.maxLineItems}
                            onAdd={addItem}
                            onRemove={removeItem}
                            onUpdate={updateItem}
                        />
                    </SectionCard>

                    <SectionCard title="Discounts and charges">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field label="Document discount" htmlFor="document-discount-type">
                                <SimpleSelect
                                    id="document-discount-type"
                                    ariaLabel="Document discount type"
                                    value={document.documentDiscount?.type ?? 'none'}
                                    options={DISCOUNT_OPTIONS.map(option => ({value: option.value, label: option.label}))}
                                    onChange={value => {
                                        if (value === 'none') {
                                            patch({documentDiscount: null});
                                        } else if (value === 'percent') {
                                            patch({documentDiscount: {type: 'percent', valueBps: 0}});
                                        } else {
                                            patch({documentDiscount: {type: 'fixed', amountMinor: 0}});
                                        }
                                    }}
                                />
                            </Field>
                            <Field label="Value" htmlFor="document-discount-value">
                                {document.documentDiscount === null
                                    ? <Input id="document-discount-value" value="" disabled aria-label="No document discount"/>
                                    : document.documentDiscount.type === 'percent'
                                        ? <RateInput
                                            id="document-discount-value"
                                            ariaLabel="Document discount percentage"
                                            valueBps={document.documentDiscount.valueBps}
                                            onChange={value => patch({documentDiscount: {type: 'percent', valueBps: value}})}
                                        />
                                        : <MoneyInput
                                            id="document-discount-value"
                                            ariaLabel="Document discount amount"
                                            valueMinor={document.documentDiscount.amountMinor}
                                            currency={document.currency}
                                            onChange={value => patch({documentDiscount: {type: 'fixed', amountMinor: value}})}
                                        />}
                            </Field>
                        </div>

                        <div className="grid gap-2">
                            {document.charges.map((charge, index) => <div key={index} className="grid gap-2 sm:grid-cols-[1fr_10rem_auto]">
                                <TextField
                                    id={`charge-${index}-label`}
                                    label={`Charge ${index + 1}`}
                                    value={charge.label}
                                    onChange={value => patch({charges: document.charges.map((item, position) => position === index ? {...item, label: value} : item)})}
                                />
                                <Field label="Amount" htmlFor={`charge-${index}-amount`}>
                                    <MoneyInput
                                        id={`charge-${index}-amount`}
                                        ariaLabel={`Charge ${index + 1} amount`}
                                        valueMinor={charge.amountMinor}
                                        currency={document.currency}
                                        onChange={value => patch({charges: document.charges.map((item, position) => position === index ? {...item, amountMinor: value} : item)})}
                                    />
                                </Field>
                                <div className="flex items-end">
                                    <Button variant="ghost" size="sm" aria-label={`Remove charge ${index + 1}`} onClick={() => patch({charges: document.charges.filter((_, position) => position !== index)})}>
                                        <Trash2 size={14}/>
                                    </Button>
                                </div>
                            </div>)}
                            <div>
                                <Button
                                    variant="outline"
                                    onClick={() => patch({charges: [...document.charges, {label: 'Delivery', amountMinor: 0}]})}
                                    disabled={document.charges.length >= limits.maxCharges}
                                >
                                    <Plus size={14}/> Add charge
                                </Button>
                            </div>
                        </div>
                    </SectionCard>

                    {!isQuotation && <SectionCard title={isReceipt ? 'Payment received' : 'Payment'}>
                        {!isReceipt && <div className="grid gap-3 sm:grid-cols-2">
                            <Field label="Amount paid" htmlFor="amount-paid">
                                <MoneyInput
                                    id="amount-paid"
                                    ariaLabel="Amount paid"
                                    valueMinor={document.amountPaidMinor ?? 0}
                                    currency={document.currency}
                                    onChange={value => patch({amountPaidMinor: value})}
                                />
                            </Field>
                        </div>}
                        {isReceipt && <div className="grid gap-3 sm:grid-cols-2">
                            <Field label="Amount received" htmlFor="amount-received">
                                <MoneyInput
                                    id="amount-received"
                                    ariaLabel="Amount received"
                                    valueMinor={document.amountPaidMinor ?? 0}
                                    currency={document.currency}
                                    onChange={value => patch({amountPaidMinor: value})}
                                />
                            </Field>
                        </div>}
                        {!isReceipt && <>
                            <Field label="Payment instructions" htmlFor="payment-instructions">
                                <Textarea
                                    id="payment-instructions"
                                    value={document.payment?.instructions ?? ''}
                                    onChange={event => patch({payment: {...document.payment, instructions: event.target.value || null}})}
                                />
                            </Field>
                            <Field label="Bank details" htmlFor="payment-bank">
                                <Textarea
                                    id="payment-bank"
                                    value={document.payment?.bankDetails ?? ''}
                                    onChange={event => patch({payment: {...document.payment, bankDetails: event.target.value || null}})}
                                />
                            </Field>
                            <Field label="Payment methods" htmlFor="payment-methods" hint="Separate multiple methods with commas.">
                                <Input
                                    id="payment-methods"
                                    value={(document.payment?.methods ?? []).join(', ')}
                                    onChange={event => patch({payment: {...document.payment, methods: event.target.value.split(',').map(value => value.trim()).filter(Boolean)}})}
                                />
                            </Field>
                            <Field label="Payment terms" htmlFor="payment-terms">
                                <Input
                                    id="payment-terms"
                                    value={document.payment?.terms ?? ''}
                                    onChange={event => patch({payment: {...document.payment, terms: event.target.value || null}})}
                                />
                            </Field>
                        </>}
                    </SectionCard>}

                    {isQuotation && <SectionCard title="Quotation details">
                        <Field label="Scope of work" htmlFor="scope">
                            <Textarea id="scope" value={document.scope ?? ''} onChange={event => patch({scope: event.target.value || null})}/>
                        </Field>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field label="Payment terms" htmlFor="quotation-payment-terms">
                                <Input id="quotation-payment-terms" value={document.payment?.terms ?? ''} onChange={event => patch({payment: {...document.payment, terms: event.target.value || null}})}/>
                            </Field>
                            <Field label="Delivery terms" htmlFor="delivery-terms">
                                <Input id="delivery-terms" value={document.deliveryTerms ?? ''} onChange={event => patch({deliveryTerms: event.target.value || null})}/>
                            </Field>
                            <Field label="Validity conditions" htmlFor="validity-conditions" className="sm:col-span-2">
                                <Input id="validity-conditions" value={document.validityConditions ?? ''} onChange={event => patch({validityConditions: event.target.value || null})}/>
                            </Field>
                        </div>
                    </SectionCard>}

                    {isQuotation && <SectionCard title="Acceptance" description="An optional signature area. This is not a legally binding e-signature.">
                        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                            <input
                                type="checkbox"
                                className="size-4 rounded border-slate-300"
                                checked={document.acceptance !== null && document.acceptance !== undefined}
                                onChange={event => patch({
                                    acceptance: event.target.checked
                                        ? {statement: 'I accept this quotation and its terms.', signatureLabel: 'Authorised signature', showDate: true}
                                        : null,
                                })}
                            />
                            Include an acceptance section
                        </label>
                        {document.acceptance && <div className="grid gap-3">
                            <Field label="Acceptance statement" htmlFor="acceptance-statement">
                                <Textarea
                                    id="acceptance-statement"
                                    value={document.acceptance.statement}
                                    onChange={event => patch({acceptance: {...document.acceptance!, statement: event.target.value}})}
                                />
                            </Field>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <Field label="Signature label" htmlFor="acceptance-signature">
                                    <Input
                                        id="acceptance-signature"
                                        value={document.acceptance.signatureLabel}
                                        onChange={event => patch({acceptance: {...document.acceptance!, signatureLabel: event.target.value}})}
                                    />
                                </Field>
                                <label className="flex items-end gap-3 pb-3 text-sm font-medium text-slate-700">
                                    <input
                                        type="checkbox"
                                        className="size-4 rounded border-slate-300"
                                        checked={document.acceptance.showDate}
                                        onChange={event => patch({acceptance: {...document.acceptance!, showDate: event.target.checked}})}
                                    />
                                    Show a date line
                                </label>
                            </div>
                        </div>}
                    </SectionCard>}

                    <SectionCard title="Notes and terms">
                        <Field label="Notes" htmlFor="notes">
                            <Textarea id="notes" value={document.notes ?? ''} onChange={event => patch({notes: event.target.value || null})}/>
                        </Field>
                        {!isReceipt && <Field label="Terms and conditions" htmlFor="terms">
                            <Textarea id="terms" value={document.terms ?? ''} onChange={event => patch({terms: event.target.value || null})}/>
                        </Field>}
                        {isReceipt && <>
                            <Field label="Thank-you message" htmlFor="thank-you">
                                <Input id="thank-you" value={document.thankYou ?? ''} onChange={event => patch({thankYou: event.target.value || null})}/>
                            </Field>
                            <Field label="Refund and return policy" htmlFor="refund-policy">
                                <Textarea id="refund-policy" value={document.refundPolicy ?? ''} onChange={event => patch({refundPolicy: event.target.value || null})}/>
                            </Field>
                        </>}
                    </SectionCard>
                </div>

                <aside className="grid gap-3 lg:sticky lg:top-24 lg:self-start">
                    <div className="rounded-xl border bg-white p-4 shadow-xs">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold text-brand-strong">Live preview</p>
                            <span className="text-xs text-slate-500">{document.paperSize === 'a4' ? 'A4' : 'US Letter'}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">Totals update immediately. The exported PDF is authoritative and paginates long content.</p>
                        <div className="mt-3" id="document-preview">
                            {totals !== null && template
                                ? <DocumentPreview
                                    document={document}
                                    totals={totals}
                                    template={{...template, accentColor: document.accentColor ?? template.accentColor}}
                                    logoUrl={logoUrl}
                                />
                                : <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Add a priced line item to see the preview and totals.</p>}
                        </div>
                        <div className="mt-3">
                            <TotalsSummary totals={totals} type={type}/>
                        </div>
                    </div>
                    <AdSlot placement="tool-result" config={ads}/>
                </aside>
            </div>
            </div>
        </ToolWorkbench>
    </AppLayout>;
}

function AddressFieldLines({id, value, onChange}: {id: string; value: string[]; onChange: (lines: string[]) => void}) {
    return <Field label="Address" htmlFor={id} hint="One line per row.">
        <Textarea
            id={id}
            rows={3}
            value={value.join('\n')}
            onChange={event => onChange(event.target.value.split('\n'))}
        />
    </Field>;
}

function toPayload(document: BusinessDocument): Record<string, unknown> {
    return JSON.parse(JSON.stringify(document)) as Record<string, unknown>;
}

