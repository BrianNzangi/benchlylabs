import type {CSSProperties} from 'react';
import {Plus, Repeat2, Trash2} from '@/components/icons';
import {MoneyInput, QuantityInput, RateInput} from '@/components/documents/number-inputs';
import {currencyInfo} from '@/lib/documents/currency';
import {formatMoney} from '@/lib/documents/format';
import {previewTitle, previewTotalsRows} from '@/lib/documents/preview';
import type {
    BusinessDocument,
    Charge,
    DocumentLimits,
    DocumentTemplateInfo,
    DocumentTotals,
    LineItem,
    Party,
} from '@/lib/documents/types';

const CANVAS_INPUT = 'min-h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 shadow-none outline-none placeholder:text-slate-400 focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/20';

type Props = {
    document: BusinessDocument;
    totals: DocumentTotals | null;
    template: DocumentTemplateInfo | undefined;
    accentColor: string;
    logoUrl: string | null;
    limits: DocumentLimits;
    onAddLogo: () => void;
    onPatch: (patch: Partial<BusinessDocument>) => void;
    onPartyChange: (party: 'business' | 'customer', patch: Partial<Party>) => void;
    onUpdateMeta: (patch: Partial<BusinessDocument['meta']>) => void;
    onUpdatePayment: (patch: Partial<NonNullable<BusinessDocument['payment']>>) => void;
    onUpdateItem: (index: number, patch: Partial<LineItem>) => void;
    onAddItem: () => void;
    onRemoveItem: (index: number) => void;
};

export function DocumentCanvas({
    document,
    totals,
    template,
    accentColor,
    logoUrl,
    limits,
    onAddLogo,
    onPatch,
    onPartyChange,
    onUpdateMeta,
    onUpdatePayment,
    onUpdateItem,
    onAddItem,
    onRemoveItem,
}: Props) {
    const isReceipt = document.type === 'receipt';
    const isQuotation = document.type === 'quotation';
    const title = previewTitle(document.type);
    const rows = totals ? previewTotalsRows(totals, document.type) : [];
    const accentStyle = {backgroundColor: accentColor};
    const accentTextStyle = {color: accentColor};
    const accentBorderStyle = {borderColor: accentColor};
    const fontStacks: Record<string, string> = {
        inter: '"Inter", ui-sans-serif, system-ui, sans-serif',
        lora: '"Lora", Georgia, serif',
        'jetbrains-mono': '"JetBrains Mono", ui-monospace, monospace',
        dejavu: 'ui-sans-serif, system-ui, sans-serif',
    };
    const bodyStyle = {color: template?.textColor ?? '#111827', fontFamily: fontStacks[document.fontFamily ?? 'inter'] ?? fontStacks.inter};

    const {prefix: currencyPrefix, exponent: currencyExponent} = currencyInfo(document.currency);
    const toAmountMinor = (valueBps: number) => Math.round((valueBps / 100) * 10 ** currencyExponent);
    const toRateBps = (valueMinor: number) => Math.round((valueMinor / 10 ** currencyExponent) * 100);

    const discountMode = document.documentDiscount?.type ?? 'percent';
    const discountBps = document.documentDiscount?.type === 'percent' ? document.documentDiscount.valueBps : 0;
    const discountMinor = document.documentDiscount?.type === 'fixed' ? document.documentDiscount.amountMinor : 0;
    const toggleDiscountMode = () => {
        if (discountMode === 'percent') {
            onPatch({documentDiscount: {type: 'fixed', amountMinor: Math.max(0, toAmountMinor(discountBps))}});
        } else {
            onPatch({documentDiscount: {type: 'percent', valueBps: Math.max(0, toRateBps(discountMinor))}});
        }
    };

    const documentTax = document.documentTax ?? null;
    const taxMode = documentTax?.type ?? 'percent';
    const taxBps = documentTax?.type === 'percent' ? documentTax.valueBps : 0;
    const taxMinor = documentTax?.type === 'fixed' ? documentTax.amountMinor : 0;
    const toggleTaxMode = () => {
        if (taxMode === 'percent') {
            onPatch({documentTax: {type: 'fixed', amountMinor: Math.max(0, toAmountMinor(taxBps))}});
        } else {
            onPatch({documentTax: {type: 'percent', valueBps: Math.max(0, toRateBps(taxMinor))}});
        }
    };

    const shippingIndex = document.charges.findIndex(charge => charge.label.trim().toLowerCase() === 'shipping');
    const shippingCharge = shippingIndex >= 0 ? document.charges[shippingIndex] : null;
    const otherCharges = document.charges.filter((_, index) => index !== shippingIndex);
    const updateShipping = (valueMinor: number) => {
        if (shippingIndex >= 0) {
            if (valueMinor === 0) {
                onPatch({charges: document.charges.filter((_, index) => index !== shippingIndex)});
            } else {
                updateCharge(shippingIndex, {amountMinor: valueMinor});
            }

            return;
        }

        if (valueMinor > 0) {
            onPatch({charges: [...document.charges, {label: 'Shipping', amountMinor: valueMinor}]});
        }
    };
    const balanceRows = totals ? previewTotalsRows(totals, document.type).filter(row => ['Balance due', 'Change returned'].includes(row.label)) : [];

    const updateCharge = (index: number, patch: Partial<Charge>) => {
        onPatch({charges: document.charges.map((charge, position) => position === index ? {...charge, ...patch} : charge)});
    };

    const removeCharge = (index: number) => {
        onPatch({charges: document.charges.filter((_, position) => position !== index)});
    };

    const addCharge = () => {
        onPatch({charges: [...document.charges, {label: 'Delivery', amountMinor: 0}]});
    };

    const metaField = (label: string, id: string, value: string, onChange: (value: string) => void, type = 'text', placeholder?: string) => (
        <label key={id} htmlFor={id} className="grid grid-cols-[86px_minmax(0,1fr)] items-center gap-2">
            <span className="text-right text-xs font-medium text-slate-500">{label}</span>
            <input
                id={id}
                aria-label={label}
                type={type}
                value={value}
                placeholder={placeholder}
                onChange={event => onChange(event.target.value)}
                className={`${CANVAS_INPUT} text-right`}
            />
        </label>
    );

    return <div className="mx-auto w-full max-w-[980px]">
        <div
            data-testid="document-canvas"
            aria-label={`${title} canvas`}
            className="paper-surface mx-auto w-full rounded-sm bg-white p-5 shadow-xl ring-1 ring-slate-200 [&_button]:[font-family:inherit] [&_input]:[font-family:inherit] [&_select]:[font-family:inherit] [&_textarea]:[font-family:inherit] sm:p-8 lg:p-10"
            style={bodyStyle}
        >
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
                <div className="min-w-0">
                    <button
                        type="button"
                        onClick={onAddLogo}
                        aria-label={logoUrl ? 'Change logo' : 'Add your logo'}
                        className="flex min-h-[112px] w-full max-w-[220px] items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-2 text-sm font-semibold text-slate-500 transition-colors hover:border-brand-secondary hover:bg-brand-soft/40 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                    >
                        {logoUrl ? <img src={logoUrl} alt="Business logo" className="max-h-[96px] max-w-full object-contain"/> : <span className="inline-flex items-center gap-1.5"><Plus aria-hidden="true" size={17}/>Add Your Logo</span>}
                    </button>

                    <div className="mt-4">
                        <label htmlFor="business-name" className="sr-only">Who is this from?</label>
                        <input
                            id="business-name"
                            aria-label="Who is this from?"
                            value={document.business.name ?? ''}
                            placeholder="Who is this from?"
                            onChange={event => onPartyChange('business', {name: event.target.value})}
                            className={`${CANVAS_INPUT} text-base font-semibold`}
                        />
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <CanvasTextInput id="business-company" label="Company" value={document.business.company ?? ''} onChange={value => onPartyChange('business', {company: value})}/>
                        <CanvasTextInput id="business-email" label="Email" type="email" value={document.business.email ?? ''} onChange={value => onPartyChange('business', {email: value})}/>
                        <CanvasTextInput id="business-phone" label="Phone" value={document.business.phone ?? ''} onChange={value => onPartyChange('business', {phone: value})}/>
                        <CanvasTextInput id="business-website" label="Website" value={document.business.website ?? ''} onChange={value => onPartyChange('business', {website: value})}/>
                        <CanvasTextInput id="business-tax" label="Tax / VAT number" value={document.business.taxId ?? ''} onChange={value => onPartyChange('business', {taxId: value})}/>
                    </div>
                    <label htmlFor="business-address" className="mt-2 block">
                        <span className="sr-only">Business address</span>
                        <textarea
                            id="business-address"
                            aria-label="Business address"
                            rows={2}
                            value={document.business.addressLines.join('\n')}
                            placeholder="Business address (one line per row)"
                            onChange={event => onPartyChange('business', {addressLines: event.target.value.split('\n')})}
                            className={`${CANVAS_INPUT} resize-y`}
                        />
                    </label>
                </div>

                <div className="min-w-0">
                    <h2 className="text-right text-3xl font-extrabold uppercase leading-none tracking-tight sm:text-4xl" style={accentTextStyle}>{title}</h2>
                    <div className="mt-4 flex items-center gap-2">
                        <span className="text-lg font-semibold text-slate-500">#</span>
                        <input
                            id="meta-number"
                            aria-label={`${title.charAt(0)}${title.slice(1).toLowerCase()} number`}
                            value={document.meta.number}
                            placeholder="Number"
                            onChange={event => onUpdateMeta({number: event.target.value})}
                            className={`${CANVAS_INPUT} text-right font-semibold`}
                        />
                    </div>

                    <div className="mt-4 grid gap-2">
                        {metaField('Issue date', 'meta-issue', document.meta.issueDate, value => onUpdateMeta({issueDate: value}), 'date')}
                        {isQuotation && metaField('Valid until', 'meta-valid', document.meta.validUntil ?? '', value => onUpdateMeta({validUntil: value || null}), 'date')}
                        {(document.type === 'invoice' || isQuotation) && metaField('Payment terms', 'payment-terms', document.payment?.terms ?? '', value => onUpdatePayment({terms: value || null}), 'text', 'Due on receipt')}
                        {document.type === 'invoice' && metaField('Due date', 'meta-due', document.meta.dueDate ?? '', value => onUpdateMeta({dueDate: value || null}), 'date')}
                        {document.type === 'invoice' && metaField('PO number', 'meta-po', document.meta.purchaseOrder ?? '', value => onUpdateMeta({purchaseOrder: value || null}))}
                        {isReceipt && metaField('Payment date', 'meta-paid', document.meta.paymentDate ?? '', value => onUpdateMeta({paymentDate: value || null}), 'date')}
                        {isReceipt && metaField('Payment method', 'meta-method', document.payment?.method ?? '', value => onUpdatePayment({method: value || null}))}
                        {isQuotation && metaField('Project name', 'meta-project', document.meta.projectName ?? '', value => onUpdateMeta({projectName: value || null}))}
                        {(document.type === 'invoice' || isReceipt) && metaField('Reference', 'meta-reference', document.meta.reference ?? '', value => onUpdateMeta({reference: value || null}))}
                    </div>
                </div>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <section>
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{isReceipt ? 'Customer' : isQuotation ? 'Prepared for' : 'Bill To'}</h3>
                    <div className="mt-2 grid gap-2">
                        <input
                            id="customer-name"
                            aria-label={isReceipt ? 'Customer name' : 'Bill to'}
                            value={document.customer.name ?? ''}
                            placeholder={isReceipt ? 'Customer (optional)' : 'Who is this to?'}
                            onChange={event => onPartyChange('customer', {name: event.target.value})}
                            className={CANVAS_INPUT}
                        />
                        <input
                            id="customer-company"
                            aria-label="Customer company"
                            value={document.customer.company ?? ''}
                            placeholder="Company"
                            onChange={event => onPartyChange('customer', {company: event.target.value})}
                            className={CANVAS_INPUT}
                        />
                    </div>
                </section>
                <section>
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Customer contact</h3>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <CanvasTextInput id="customer-email" label="Customer email" type="email" value={document.customer.email ?? ''} onChange={value => onPartyChange('customer', {email: value})}/>
                        <CanvasTextInput id="customer-phone" label="Customer phone" value={document.customer.phone ?? ''} onChange={value => onPartyChange('customer', {phone: value})}/>
                        <CanvasTextInput id="customer-tax" label="Customer tax / VAT" value={document.customer.taxId ?? ''} onChange={value => onPartyChange('customer', {taxId: value})}/>
                    </div>
                    <textarea
                        id="customer-address"
                        aria-label="Customer address"
                        rows={2}
                        value={document.customer.addressLines.join('\n')}
                        placeholder="Customer address (one line per row)"
                        onChange={event => onPartyChange('customer', {addressLines: event.target.value.split('\n')})}
                        className={`${CANVAS_INPUT} mt-2 resize-y`}
                    />
                </section>
            </div>

            <div className="mt-8 overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-sm">
                    <thead>
                        <tr style={accentStyle} className="text-white">
                            <th className="w-[44%] px-2 py-2.5 text-left text-xs font-semibold">Item</th>
                            <th className="w-[10%] px-1.5 py-2.5 text-right text-xs font-semibold">Qty</th>
                            <th className="w-[10%] px-1.5 py-2.5 text-left text-xs font-semibold">Unit</th>
                            <th className="w-[16%] px-1.5 py-2.5 text-right text-xs font-semibold">Rate</th>
                            <th className="w-[16%] px-2 py-2.5 text-right text-xs font-semibold">Amount</th>
                            <th className="w-9 px-1 py-2.5"><span className="sr-only">Remove</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {document.items.map((item, index) => {
                            const line = totals?.lines[index];

                            return <tr key={index} className="border-b border-slate-200 align-top">
                                <td className="px-1 py-1.5">
                                    <input
                                        id={`item-${index}-description`}
                                        aria-label={`Description for item ${index + 1}`}
                                        value={item.description}
                                        maxLength={limits.maxDescriptionLength}
                                        placeholder="Description of item/service..."
                                        onChange={event => onUpdateItem(index, {description: event.target.value})}
                                        className={CANVAS_INPUT}
                                    />
                                </td>
                                <td className="px-1 py-1.5">
                                    <QuantityInput
                                        id={`item-${index}-quantity`}
                                        ariaLabel={`Quantity for item ${index + 1}`}
                                        valueMilli={item.quantityMilli}
                                        onChange={value => onUpdateItem(index, {quantityMilli: value})}
                                        className={`${CANVAS_INPUT} min-w-[64px] text-right`}
                                    />
                                </td>
                                <td className="px-1 py-1.5">
                                    <input
                                        id={`item-${index}-unit`}
                                        aria-label={`Unit for item ${index + 1}`}
                                        value={item.unit ?? ''}
                                        maxLength={20}
                                        placeholder="hr"
                                        onChange={event => onUpdateItem(index, {unit: event.target.value === '' ? null : event.target.value})}
                                        className={`${CANVAS_INPUT} min-w-[58px]`}
                                    />
                                </td>
                                <td className="px-1 py-1.5">
                                    <MoneyInput
                                        id={`item-${index}-price`}
                                        ariaLabel={`Unit price for item ${index + 1}`}
                                        valueMinor={item.unitPriceMinor}
                                        currency={document.currency}
                                        onChange={value => onUpdateItem(index, {unitPriceMinor: value})}
                                        className={`${CANVAS_INPUT} min-w-[90px] text-right`}
                                    />
                                </td>
                                <td className="px-2 py-1.5 text-right text-sm font-semibold" style={bodyStyle}>{formatMoney(line?.grossMinor ?? 0, document.currency)}</td>
                                <td className="px-1 py-1.5 text-center">
                                    <button
                                        type="button"
                                        onClick={() => onRemoveItem(index)}
                                        disabled={document.items.length === 1}
                                        aria-label={`Remove item ${index + 1}`}
                                        title={`Remove item ${index + 1}`}
                                        className="grid size-8 place-items-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                                    >
                                        <Trash2 aria-hidden="true" size={14}/>
                                    </button>
                                </td>
                            </tr>;
                        })}
                    </tbody>
                </table>
                <button
                    type="button"
                    onClick={onAddItem}
                    disabled={document.items.length >= limits.maxLineItems}
                    className="mt-2 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-md bg-slate-100 px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Plus aria-hidden="true" size={14}/>Line Item
                </button>
                {document.items.length >= limits.maxLineItems && <p className="mt-1 text-center text-xs text-slate-500">Up to {limits.maxLineItems} line items per document.</p>}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(290px,0.95fr)]">
                <div className="grid content-start gap-3">
                    {isQuotation && <>
                        <CanvasTextarea id="scope" label="Scope of work" value={document.scope ?? ''} onChange={value => onPatch({scope: value || null})}/>
                        <div className="grid gap-2 sm:grid-cols-2">
                            <CanvasTextInput id="delivery-terms" label="Delivery terms" value={document.deliveryTerms ?? ''} onChange={value => onPatch({deliveryTerms: value || null})}/>
                            <CanvasTextInput id="validity-conditions" label="Validity conditions" value={document.validityConditions ?? ''} onChange={value => onPatch({validityConditions: value || null})}/>
                        </div>
                    </>}
                    {document.type === 'invoice' && <>
                        <CanvasTextarea id="payment-instructions" label="Payment instructions" value={document.payment?.instructions ?? ''} onChange={value => onUpdatePayment({instructions: value || null})}/>
                        <div className="grid gap-2 sm:grid-cols-2">
                            <CanvasTextarea id="payment-bank" label="Bank details" value={document.payment?.bankDetails ?? ''} onChange={value => onUpdatePayment({bankDetails: value || null})}/>
                            <CanvasTextarea id="payment-methods" label="Payment methods" value={(document.payment?.methods ?? []).join(', ')} onChange={value => onUpdatePayment({methods: value.split(',').map(method => method.trim()).filter(Boolean)})}/>
                        </div>
                    </>}
                    <div className="grid gap-2 sm:grid-cols-2">
                        <CanvasTextarea id="notes" label="Notes" placeholder="Notes - any relevant information not already covered" value={document.notes ?? ''} onChange={value => onPatch({notes: value || null})}/>
                        {isReceipt
                            ? <CanvasTextarea id="thank-you" label="Thank-you message" value={document.thankYou ?? ''} onChange={value => onPatch({thankYou: value || null})}/>
                            : <CanvasTextarea id="terms" label="Terms and conditions" placeholder="Terms and conditions - late fees, payment methods, delivery schedule" value={document.terms ?? ''} onChange={value => onPatch({terms: value || null})}/>}
                    </div>
                    {isReceipt && <CanvasTextarea id="refund-policy" label="Refund and return policy" value={document.refundPolicy ?? ''} onChange={value => onPatch({refundPolicy: value || null})}/>}

                    {isQuotation && <section className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                            <input
                                type="checkbox"
                                className="size-4 rounded border-slate-300 accent-brand-secondary"
                                checked={document.acceptance !== null && document.acceptance !== undefined}
                                onChange={event => onPatch({
                                    acceptance: event.target.checked
                                        ? {statement: 'I accept this quotation and its terms.', signatureLabel: 'Authorised signature', showDate: true}
                                        : null,
                                })}
                            />
                            Include an acceptance section
                        </label>
                        {document.acceptance && <div className="mt-3 grid gap-2">
                            <CanvasTextarea id="acceptance-statement" label="Acceptance statement" value={document.acceptance.statement} onChange={value => onPatch({acceptance: {...document.acceptance!, statement: value}})}/>
                            <div className="grid gap-2 sm:grid-cols-2">
                                <CanvasTextInput id="acceptance-signature" label="Signature label" value={document.acceptance.signatureLabel} onChange={value => onPatch({acceptance: {...document.acceptance!, signatureLabel: value}})}/>
                                <label className="flex min-h-9 items-center gap-2 text-sm font-medium text-slate-600">
                                    <input
                                        type="checkbox"
                                        className="size-4 rounded border-slate-300 accent-brand-secondary"
                                        checked={document.acceptance.showDate}
                                        onChange={event => onPatch({acceptance: {...document.acceptance!, showDate: event.target.checked}})}
                                    />
                                    Show a date line
                                </label>
                            </div>
                        </div>}
                    </section>}
                </div>

                <section className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Totals</h3>

                    <div className="mt-4 space-y-2 text-sm">
                        <div className="flex items-baseline justify-between gap-4 py-0.5">
                            <span className="text-slate-600">Subtotal</span>
                            <span className="font-medium text-slate-800">{formatMoney(totals?.grossSubtotalMinor ?? 0, document.currency)}</span>
                        </div>

                        <div className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2">
                            <label htmlFor="document-discount-value" className="text-slate-600">Discount</label>
                            <TotalsModeInput
                                id="document-discount-value"
                                label="Discount"
                                mode={discountMode}
                                valueBps={discountBps}
                                valueMinor={discountMinor}
                                currency={document.currency}
                                onPercentChange={value => onPatch({documentDiscount: {type: 'percent', valueBps: value}})}
                                onFixedChange={value => onPatch({documentDiscount: {type: 'fixed', amountMinor: value}})}
                                onToggle={toggleDiscountMode}
                                toggleLabel={discountMode === 'percent' ? 'Switch discount to fixed amount' : 'Switch discount to percentage'}
                            />
                        </div>

                        <div className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2">
                            <label htmlFor="document-tax-value" className="text-slate-600">Tax</label>
                            <TotalsModeInput
                                id="document-tax-value"
                                label="Tax"
                                mode={taxMode}
                                valueBps={taxBps}
                                valueMinor={taxMinor}
                                currency={document.currency}
                                onPercentChange={value => onPatch({documentTax: {type: 'percent', valueBps: value}})}
                                onFixedChange={value => onPatch({documentTax: {type: 'fixed', amountMinor: value}})}
                                onToggle={toggleTaxMode}
                                toggleLabel={taxMode === 'percent' ? 'Switch tax to fixed amount' : 'Switch tax to percentage'}
                            />
                        </div>

                        <div className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2">
                            <label htmlFor="document-shipping" className="text-slate-600">Shipping</label>
                            <div className="flex min-h-10 items-stretch overflow-hidden rounded-lg border border-slate-200 bg-white">
                                <span className="grid place-items-center pl-3 text-sm text-slate-500">{currencyPrefix}</span>
                                <MoneyInput
                                    id="document-shipping"
                                    ariaLabel="Shipping"
                                    valueMinor={shippingCharge?.amountMinor ?? 0}
                                    currency={document.currency}
                                    onChange={updateShipping}
                                    className={`${CANVAS_INPUT} min-h-10 rounded-none border-0 px-2 text-right shadow-none focus:ring-0`}
                                />
                            </div>
                        </div>

                        {document.charges.map((charge, index) => index === shippingIndex ? null : <div key={index} className="grid grid-cols-[minmax(0,1fr)_132px_30px] items-center gap-1.5">
                            <input
                                id={`charge-${index}-label`}
                                aria-label={`Charge ${index + 1} label`}
                                value={charge.label}
                                onChange={event => updateCharge(index, {label: event.target.value})}
                                className={CANVAS_INPUT}
                            />
                            <MoneyInput
                                id={`charge-${index}-amount`}
                                ariaLabel={`Charge ${index + 1} amount`}
                                valueMinor={charge.amountMinor}
                                currency={document.currency}
                                onChange={value => updateCharge(index, {amountMinor: value})}
                                className={`${CANVAS_INPUT} text-right`}
                            />
                            <button
                                type="button"
                                onClick={() => removeCharge(index)}
                                aria-label={`Remove charge ${index + 1}`}
                                className="grid size-8 place-items-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                            >
                                <Trash2 aria-hidden="true" size={14}/>
                            </button>
                        </div>)}
                        <button
                            type="button"
                            onClick={addCharge}
                            disabled={document.charges.length >= limits.maxCharges}
                            className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-brand-secondary transition-colors hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Plus aria-hidden="true" size={13}/>Add charge
                        </button>
                    </div>

                    <div className="mt-4 border-t border-slate-200 pt-3">
                        <div className="flex items-baseline justify-between gap-4 py-0.5">
                            <span className="text-base font-bold text-slate-800">Total</span>
                            <span className="text-lg font-extrabold" style={accentTextStyle}>{formatMoney(totals?.grandTotalMinor ?? 0, document.currency)}</span>
                        </div>

                        {(document.type === 'invoice' || isReceipt) && <div className="mt-3 grid grid-cols-[minmax(0,1fr)_146px] items-center gap-2">
                            <span className="text-sm text-slate-600">{isReceipt ? 'Amount received' : 'Amount paid'}</span>
                            <MoneyInput
                                id="amount-paid"
                                ariaLabel={isReceipt ? 'Amount received' : 'Amount paid'}
                                valueMinor={document.amountPaidMinor ?? 0}
                                currency={document.currency}
                                onChange={value => onPatch({amountPaidMinor: value})}
                                className={`${CANVAS_INPUT} text-right`}
                            />
                        </div>}

                        {balanceRows.map((row, index) => (
                            <div key={`${row.label}-${index}`} className="mt-3 flex items-baseline justify-between gap-4 border-t border-slate-300 pt-2 text-base font-extrabold" style={accentTextStyle}>
                                <span>{row.label}</span>
                                <span>{row.value}</span>
                            </div>
                        ))}
                        {totals === null && <p role="status" className="mt-2 rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">Add a priced line item to calculate totals.</p>}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-500">
                        <span>{document.currency}</span>
                        <span>{document.paperSize === 'a4' ? 'A4' : 'US Letter'}</span>
                    </div>
                </section>
            </div>

            <footer className="mt-10 flex items-center justify-between border-t pt-3 text-[11px] text-slate-400" style={accentBorderStyle}>
                <span>{document.business.name?.trim() || 'Your business'}</span>
                <span>Built with Benchly Labs</span>
            </footer>
        </div>
    </div>;
}

function TotalsModeInput({id, label, mode, valueBps, valueMinor, currency, onPercentChange, onFixedChange, onToggle, toggleLabel}: {
    id: string;
    label: string;
    mode: 'percent' | 'fixed';
    valueBps: number;
    valueMinor: number;
    currency: BusinessDocument['currency'];
    onPercentChange: (value: number) => void;
    onFixedChange: (value: number) => void;
    onToggle: () => void;
    toggleLabel: string;
}) {
    return <div className="flex min-h-10 items-stretch overflow-hidden rounded-lg border border-slate-200 bg-white">
        {mode === 'percent'
            ? <div className="min-w-0 flex-1">
                <RateInput
                    id={id}
                    ariaLabel={label}
                    valueBps={valueBps}
                    onChange={onPercentChange}
                    className={`${CANVAS_INPUT} min-h-10 rounded-none border-0 px-3 pr-8 text-right shadow-none focus:ring-0`}
                />
            </div>
            : <div className="flex min-w-0 flex-1 items-center">
                <span className="pl-3 text-sm text-slate-500">{currencyInfo(currency).prefix}</span>
                <MoneyInput
                    id={id}
                    ariaLabel={label}
                    valueMinor={valueMinor}
                    currency={currency}
                    onChange={onFixedChange}
                    className={`${CANVAS_INPUT} min-h-10 rounded-none border-0 px-2 text-right shadow-none focus:ring-0`}
                />
            </div>}
        <button
            type="button"
            onClick={onToggle}
            aria-label={toggleLabel}
            title={toggleLabel}
            className="grid w-10 shrink-0 place-items-center border-l border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary"
        >
            <Repeat2 aria-hidden="true" size={16}/>
        </button>
    </div>;
}

function CanvasTextInput({id, label, value, onChange, type = 'text', placeholder}: {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
}) {
    return <label htmlFor={id} className="block">
        <span className="sr-only">{label}</span>
        <input
            id={id}
            aria-label={label}
            type={type}
            value={value}
            placeholder={placeholder ?? label}
            onChange={event => onChange(event.target.value)}
            className={CANVAS_INPUT}
        />
    </label>;
}

function CanvasTextarea({id, label, value, onChange, placeholder}: {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    return <label htmlFor={id} className="block">
        <span className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-slate-500">{label}</span>
        <textarea
            id={id}
            rows={2}
            value={value}
            placeholder={placeholder ?? label}
            onChange={event => onChange(event.target.value)}
            className={`${CANVAS_INPUT} resize-y`}
        />
    </label>;
}
