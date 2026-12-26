import {previewTotalsRows} from '@/lib/documents/preview';
import type {DocumentTotals, DocumentType} from '@/lib/documents/types';

export function TotalsSummary({totals, type}: {totals: DocumentTotals | null; type: DocumentType}) {
    if (totals === null) {
        return <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Add a line item with a quantity and price to calculate totals.
        </p>;
    }

    const rows = previewTotalsRows(totals, type);

    return <dl className="grid gap-1.5 rounded-lg border bg-slate-50/70 p-3 text-sm" data-testid="totals-summary">
        {rows.map((row, index) => <div key={`${row.label}-${index}`} className="flex items-baseline justify-between gap-4">
            <dt className={row.emphasis ? 'font-semibold text-brand-strong' : 'text-slate-600'}>{row.label}</dt>
            <dd className={row.emphasis ? 'font-semibold text-brand-strong' : 'text-slate-700'}>{row.value}</dd>
        </div>)}
    </dl>;
}
