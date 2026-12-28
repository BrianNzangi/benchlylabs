import {
    MAX_DOCUMENT_TOTAL_MINOR,
    MAX_LINE_TOTAL_MINOR,
    allocate,
    excludeTax,
    forQuantity,
    forRate,
} from './money.ts';
import type {BusinessDocument, DocumentTotals, LineItem, TaxBreakdown, TotalsLine} from './types.ts';

/**
 * Mirror of App\Support\Documents\DocumentCalculator.
 *
 * The server always recalculates when exporting, so this copy exists only to
 * keep live totals responsive. The shared fixtures in
 * tests/Fixtures/documents/calculations.json assert that both agree.
 */
export function calculate(document: BusinessDocument, options: {allowZeroTotal?: boolean} = {}): DocumentTotals {
    if (document.items.length === 0) {
        throw new Error('Add at least one line item.');
    }

    const prepared: {item: LineItem; index: number; gross: number; discount: number; net: number}[] = [];
    let grossSubtotal = 0;
    let preTaxNet = 0;
    let lineDiscountTotal = 0;

    document.items.forEach((item, index) => {
        const gross = forQuantity(item.unitPriceMinor, item.quantityMilli);

        if (gross > MAX_LINE_TOTAL_MINOR) {
            throw new Error('A line total is too large.');
        }

        const discount = lineDiscount(item, gross);
        const net = gross - discount;

        prepared.push({item, index, gross, discount, net});
        grossSubtotal += gross;
        preTaxNet += net;
        lineDiscountTotal += discount;

        if (preTaxNet > MAX_DOCUMENT_TOTAL_MINOR) {
            throw new Error('The document total is too large.');
        }
    });

    const documentDiscount = documentDiscountFor(document, preTaxNet);
    const allocations = allocate(documentDiscount, prepared.map(row => row.net), preTaxNet);
    const documentTax = document.documentTax ?? null;
    const taxMode = documentTax === null ? 'line' : documentTax.type;
    const taxPercentBps = documentTax?.type === 'percent' ? documentTax.valueBps : 0;

    const breakdown = new Map<number, TaxBreakdown>();
    let lines: TotalsLine[] = [];
    let subtotal = 0;
    let taxTotal = 0;

    prepared.forEach((row, position) => {
        const discounted = row.net - allocations[position];
        const rate = taxMode === 'line' ? row.item.taxRateBps : taxMode === 'percent' ? taxPercentBps : 0;
        let net: number;
        let tax: number;

        if (taxMode === 'fixed') {
            net = discounted;
            tax = 0;
        } else if (document.pricesIncludeTax) {
            net = excludeTax(discounted, rate);
            tax = discounted - net;
        } else {
            net = discounted;
            tax = forRate(net, rate);
        }

        if (rate > 0) {
            const entry = breakdown.get(rate) ?? {rateBps: rate, baseMinor: 0, taxMinor: 0};
            entry.baseMinor += net;
            entry.taxMinor += tax;
            breakdown.set(rate, entry);
        }

        subtotal += net;
        taxTotal += tax;

        lines.push({
            index: row.index,
            description: row.item.description,
            unit: row.item.unit,
            quantityMilli: row.item.quantityMilli,
            unitPriceMinor: row.item.unitPriceMinor,
            grossMinor: row.gross,
            discountMinor: row.discount + allocations[position],
            netMinor: net,
            taxRateBps: rate,
            taxMinor: tax,
            totalMinor: net + tax,
        });
    });

    if (taxMode === 'fixed' && documentTax !== null && documentTax.type === 'fixed') {
        const fixedTax = Math.min(documentTax.amountMinor, subtotal);
        if (fixedTax > 0) {
            const taxAllocations = allocate(fixedTax, lines.map(line => line.netMinor), subtotal);
            lines = lines.map((line, position) => {
                const tax = taxAllocations[position];

                return {
                    ...line,
                    taxMinor: tax,
                    totalMinor: line.netMinor + tax,
                };
            });
            taxTotal = fixedTax;
            breakdown.set(0, {rateBps: 0, baseMinor: subtotal, taxMinor: fixedTax});
        }
    }

    const chargesTotal = document.charges.reduce((sum, charge) => sum + charge.amountMinor, 0);
    const grandTotal = subtotal + taxTotal + chargesTotal;

    if (grandTotal > MAX_DOCUMENT_TOTAL_MINOR) {
        throw new Error('The document total is too large.');
    }

    if (grandTotal <= 0 && options.allowZeroTotal !== true) {
        throw new Error('The document total must be greater than zero.');
    }

    const amountPaid = document.amountPaidMinor ?? 0;
    const balance = grandTotal - amountPaid;

    return {
        currency: document.currency,
        lines,
        grossSubtotalMinor: grossSubtotal,
        subtotalMinor: subtotal,
        lineDiscountTotalMinor: lineDiscountTotal,
        documentDiscountMinor: documentDiscount,
        discountTotalMinor: lineDiscountTotal + documentDiscount,
        taxTotalMinor: taxTotal,
        chargesTotalMinor: chargesTotal,
        grandTotalMinor: grandTotal,
        amountPaidMinor: amountPaid,
        balanceDueMinor: Math.max(0, balance),
        changeMinor: document.type === 'receipt' ? Math.max(0, -balance) : 0,
        pricesIncludeTax: document.pricesIncludeTax,
        taxBreakdown: [...breakdown.values()].sort((left, right) => left.rateBps - right.rateBps),
    };
}

function lineDiscount(line: LineItem, gross: number): number {
    if (line.discount === null) {
        return 0;
    }

    if (line.discount.type === 'percent') {
        return forRate(gross, line.discount.valueBps);
    }

    return Math.min(line.discount.amountMinor, gross);
}

function documentDiscountFor(document: BusinessDocument, preTaxNet: number): number {
    if (document.documentDiscount === null) {
        return 0;
    }

    if (document.documentDiscount.type === 'percent') {
        return forRate(preTaxNet, document.documentDiscount.valueBps);
    }

    return Math.min(document.documentDiscount.amountMinor, preTaxNet);
}
