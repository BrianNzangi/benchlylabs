import {formatDate, formatMoney, formatRate} from './format.ts';
import type {BusinessDocument, DocumentTotals, DocumentType, TotalsLine} from './types';

export type PreviewRow = {label: string; value: string; emphasis?: boolean};

export function previewTitle(type: DocumentType): string {
    return type.toUpperCase();
}

export function previewMetaRows(document: BusinessDocument): {label: string; value: string}[] {
    const rows: {label: string; value: string}[] = [
        {label: 'Issue date', value: formatDate(document.meta.issueDate)},
    ];

    if (document.meta.dueDate) {
        rows.push({label: 'Due date', value: formatDate(document.meta.dueDate)});
    }

    if (document.meta.validUntil) {
        rows.push({label: 'Valid until', value: formatDate(document.meta.validUntil)});
    }

    if (document.meta.paymentDate) {
        rows.push({label: 'Payment date', value: formatDate(document.meta.paymentDate)});
    }

    if (document.meta.reference) {
        rows.push({label: 'Reference', value: document.meta.reference});
    }

    if (document.meta.purchaseOrder) {
        rows.push({label: 'Purchase order', value: document.meta.purchaseOrder});
    }

    if (document.meta.projectName) {
        rows.push({label: 'Project', value: document.meta.projectName});
    }

    if (document.type === 'receipt' && document.payment?.method) {
        rows.push({label: 'Payment method', value: document.payment.method});
    }

    return rows;
}

export function previewTotalsRows(totals: DocumentTotals, type: DocumentType): PreviewRow[] {
    const money = (value: number) => formatMoney(value, totals.currency);
    const rows: PreviewRow[] = [
        {label: totals.pricesIncludeTax ? 'Subtotal (incl. tax)' : 'Subtotal', value: money(totals.grossSubtotalMinor)},
    ];

    if (totals.discountTotalMinor > 0) {
        rows.push({label: 'Discount', value: `-${money(totals.discountTotalMinor)}`});
    }

    if (totals.taxTotalMinor > 0) {
        const multiple = totals.taxBreakdown.length > 1;
        totals.taxBreakdown.forEach(breakdown => {
            if (breakdown.taxMinor === 0) {
                return;
            }
            rows.push({
                label: `${totals.pricesIncludeTax ? 'Tax included' : 'Tax'}${multiple ? ` (${formatRate(breakdown.rateBps)})` : ''}`,
                value: money(breakdown.taxMinor),
            });
        });
    }

    if (totals.chargesTotalMinor > 0) {
        rows.push({label: 'Additional charges', value: money(totals.chargesTotalMinor)});
    }

    rows.push({label: 'Total', value: money(totals.grandTotalMinor), emphasis: true});

    if (type === 'receipt') {
        if (totals.amountPaidMinor > 0) {
            rows.push({label: 'Amount received', value: money(totals.amountPaidMinor)});
        }
        if (totals.changeMinor > 0) {
            rows.push({label: 'Change returned', value: money(totals.changeMinor)});
        }
        if (totals.balanceDueMinor > 0) {
            rows.push({label: 'Balance due', value: money(totals.balanceDueMinor), emphasis: true});
        }

        return rows;
    }

    if (type === 'invoice' && totals.amountPaidMinor > 0) {
        rows.push({label: 'Amount paid', value: money(totals.amountPaidMinor)});
        rows.push({label: 'Balance due', value: money(totals.balanceDueMinor), emphasis: true});
    }

    return rows;
}

export function previewSections(document: BusinessDocument): {title: string; body: string}[] {
    const sections: {title: string; body: string}[] = [];
    const add = (title: string, body: string | null | undefined) => {
        if (body && body.trim() !== '') {
            sections.push({title, body});
        }
    };

    if (document.type === 'invoice') {
        add('Payment instructions', document.payment?.instructions);
        add('Bank details', document.payment?.bankDetails);
        if (document.payment?.methods && document.payment.methods.length > 0) {
            add('Payment methods', document.payment.methods.join(', '));
        }
        add('Payment terms', document.payment?.terms);
        add('Notes', document.notes);
        add('Terms and conditions', document.terms);

        return sections;
    }

    if (document.type === 'receipt') {
        add('Notes', document.notes);
        add('Thank you', document.thankYou);
        add('Refund and return policy', document.refundPolicy);

        return sections;
    }

    add('Scope of work', document.scope);
    add('Payment terms', document.payment?.terms);
    add('Delivery terms', document.deliveryTerms);
    add('Validity', document.validityConditions);
    add('Notes', document.notes);
    add('Terms and conditions', document.terms);

    return sections;
}

export function previewItems(document: BusinessDocument, totals: DocumentTotals): {
    showUnit: boolean;
    showDiscount: boolean;
    showTax: boolean;
    rows: {line: TotalsLine; unitPrice: string; discount: string | null; tax: string | null; total: string}[];
} {
    return {
        showUnit: document.items.some(item => item.unit !== null && item.unit !== ''),
        showDiscount: totals.lines.some(line => line.discountMinor > 0),
        showTax: totals.lines.some(line => line.taxRateBps > 0),
        rows: totals.lines.map(line => ({
            line,
            unitPrice: formatMoney(line.unitPriceMinor, totals.currency),
            discount: line.discountMinor > 0 ? formatMoney(line.discountMinor, totals.currency) : null,
            tax: line.taxRateBps > 0 ? formatRate(line.taxRateBps) : null,
            total: formatMoney(line.totalMinor, totals.currency),
        })),
    };
}
