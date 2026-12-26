import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {Trash2} from '@/components/icons';
import {MoneyInput, QuantityInput, RateInput} from '@/components/documents/number-inputs';
import {formatMoney} from '@/lib/documents/format';
import type {CurrencyCode, Discount, DocumentTotals, LineItem} from '@/lib/documents/types';

type LineItemsEditorProps = {
    items: LineItem[];
    currency: CurrencyCode;
    totals: DocumentTotals | null;
    maxItems: number;
    onAdd: () => void;
    onRemove: (index: number) => void;
    onUpdate: (index: number, patch: Partial<LineItem>) => void;
};

export function LineItemsEditor({items, currency, totals, maxItems, onAdd, onRemove, onUpdate}: LineItemsEditorProps) {
    return <div className="grid gap-3">
        {items.map((item, index) => {
            const line = totals?.lines[index];

            return <div key={index} className="rounded-lg border bg-slate-50/60 p-3">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Item {index + 1}</p>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-brand-strong" aria-live="polite">
                            {line ? formatMoney(line.totalMinor, currency) : '—'}
                        </span>
                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Remove item ${index + 1}`}
                            disabled={items.length === 1}
                            onClick={() => onRemove(index)}
                        >
                            <Trash2 size={14}/>
                        </Button>
                    </div>
                </div>

                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-12">
                    <Field label="Description" htmlFor={`item-${index}-description`} className="lg:col-span-4">
                        <Input
                            id={`item-${index}-description`}
                            value={item.description}
                            maxLength={1000}
                            placeholder="What are you billing for?"
                            onChange={event => onUpdate(index, {description: event.target.value})}
                        />
                    </Field>
                    <Field label="Qty" htmlFor={`item-${index}-quantity`} className="lg:col-span-1">
                        <QuantityInput
                            id={`item-${index}-quantity`}
                            ariaLabel={`Quantity for item ${index + 1}`}
                            valueMilli={item.quantityMilli}
                            onChange={value => onUpdate(index, {quantityMilli: value})}
                        />
                    </Field>
                    <Field label="Unit" htmlFor={`item-${index}-unit`} className="lg:col-span-1">
                        <Input
                            id={`item-${index}-unit`}
                            value={item.unit ?? ''}
                            maxLength={20}
                            placeholder="hr"
                            onChange={event => onUpdate(index, {unit: event.target.value === '' ? null : event.target.value})}
                        />
                    </Field>
                    <Field label="Unit price" htmlFor={`item-${index}-price`} className="lg:col-span-2">
                        <MoneyInput
                            id={`item-${index}-price`}
                            ariaLabel={`Unit price for item ${index + 1}`}
                            valueMinor={item.unitPriceMinor}
                            currency={currency}
                            onChange={value => onUpdate(index, {unitPriceMinor: value})}
                        />
                    </Field>
                    <Field label="Discount" htmlFor={`item-${index}-discount-type`} className="lg:col-span-1">
                        <select
                            id={`item-${index}-discount-type`}
                            className="min-h-11 w-full rounded-lg border bg-white px-2 py-2 text-sm font-medium text-brand-strong outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/20"
                            value={item.discount?.type ?? 'none'}
                            onChange={event => {
                                const value = event.target.value;
                                if (value === 'none') {
                                    onUpdate(index, {discount: null});
                                } else if (value === 'percent') {
                                    onUpdate(index, {discount: {type: 'percent', valueBps: 0}});
                                } else {
                                    onUpdate(index, {discount: {type: 'fixed', amountMinor: 0}});
                                }
                            }}
                        >
                            <option value="none">None</option>
                            <option value="percent">%</option>
                            <option value="fixed">Amount</option>
                        </select>
                    </Field>
                    <Field label="Value" htmlFor={`item-${index}-discount-value`} className="lg:col-span-1">
                        {item.discount === null
                            ? <Input id={`item-${index}-discount-value`} value="" disabled aria-label="No discount"/>
                            : item.discount.type === 'percent'
                                ? <RateInput
                                    id={`item-${index}-discount-value`}
                                    ariaLabel={`Discount percentage for item ${index + 1}`}
                                    valueBps={item.discount.valueBps}
                                    onChange={value => onUpdate(index, {discount: {type: 'percent', valueBps: value} satisfies Discount})}
                                />
                                : <MoneyInput
                                    id={`item-${index}-discount-value`}
                                    ariaLabel={`Discount amount for item ${index + 1}`}
                                    valueMinor={item.discount.amountMinor}
                                    currency={currency}
                                    onChange={value => onUpdate(index, {discount: {type: 'fixed', amountMinor: value} satisfies Discount})}
                                />}
                    </Field>
                    <Field label="Tax" htmlFor={`item-${index}-tax`} className="lg:col-span-1">
                        <RateInput
                            id={`item-${index}-tax`}
                            ariaLabel={`Tax rate for item ${index + 1}`}
                            valueBps={item.taxRateBps}
                            onChange={value => onUpdate(index, {taxRateBps: value})}
                        />
                    </Field>
                    <div className="hidden lg:col-span-1 lg:block"/>
                </div>
            </div>;
        })}

        <div>
            <Button variant="outline" onClick={onAdd} disabled={items.length >= maxItems}>Add line item</Button>
            {items.length >= maxItems && <p className="mt-1 text-xs text-slate-500">Up to {maxItems} line items per document.</p>}
        </div>
    </div>;
}
