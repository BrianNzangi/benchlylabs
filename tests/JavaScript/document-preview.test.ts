import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculate} from '../../resources/js/lib/documents/calculator.ts';
import {
    previewItems,
    previewMetaRows,
    previewSections,
    previewTitle,
    previewTotalsRows,
} from '../../resources/js/lib/documents/preview.ts';
import type {BusinessDocument} from '../../resources/js/lib/documents/types.ts';

type Fixture = {bases: Record<string, BusinessDocument>};

const fixture = JSON.parse(
    readFileSync(new URL('../Fixtures/documents/calculations.json', import.meta.url), 'utf8'),
) as Fixture;

function totalsFor(base: string, overrides: Partial<BusinessDocument> = {}) {
    return calculate({...fixture.bases[base], ...overrides} as BusinessDocument);
}

test('titles and meta rows mirror the document type', () => {
    assert.equal(previewTitle('invoice'), 'INVOICE');
    assert.equal(previewTitle('quotation'), 'QUOTATION');

    const invoice = previewMetaRows(fixture.bases.invoice);

    assert.deepEqual(invoice[0], {label: 'Issue date', value: '10 Dec 2026'});
    assert.deepEqual(invoice[1], {label: 'Due date', value: '09 Jan 2027'});

    const receipt = previewMetaRows({...fixture.bases.receipt, payment: {method: 'Card'}});

    assert.deepEqual(receipt[1], {label: 'Payment date', value: '10 Dec 2026'});
    assert.deepEqual(receipt[2], {label: 'Payment method', value: 'Card'});
});

test('builds the invoice totals rows with discounts, tax and balance', () => {
    const document = {
        ...fixture.bases.invoice,
        items: [{description: 'Consulting', quantityMilli: 2000, unit: 'hour', unitPriceMinor: 150000, discount: {type: 'percent' as const, valueBps: 500}, taxRateBps: 750}],
        charges: [{label: 'Delivery', amountMinor: 2500}],
        amountPaidMinor: 100000,
    } as BusinessDocument;
    const totals = calculate(document);
    const rows = previewTotalsRows(totals, 'invoice');

    assert.deepEqual(rows.map(row => row.label), ['Subtotal', 'Discount', 'Tax', 'Additional charges', 'Total', 'Amount paid', 'Balance due']);
    assert.equal(rows[0].value, '$3,000.00');
    assert.equal(rows[1].value, '-$150.00');
    assert.equal(rows[4].value, '$3,088.75');
    assert.equal(rows[4].emphasis, true);
});

test('builds the receipt totals rows with change returned', () => {
    const totals = totalsFor('receipt', {
        items: [{description: 'Service', quantityMilli: 1000, unit: null, unitPriceMinor: 50000, discount: null, taxRateBps: 0}],
        amountPaidMinor: 60000,
    });
    const rows = previewTotalsRows(totals, 'receipt');

    assert.deepEqual(rows.map(row => row.label), ['Subtotal', 'Total', 'Amount received', 'Change returned']);
    assert.equal(rows[2].value, '$600.00');
    assert.equal(rows[3].value, '$100.00');
});

test('lists sections per document type', () => {
    const invoice = previewSections({
        ...fixture.bases.invoice,
        notes: 'Thanks',
        terms: 'Net 30',
        payment: {instructions: 'Pay by transfer', bankDetails: 'Bank details', methods: ['Card', 'Cash'], terms: 'On receipt'},
    });
    assert.deepEqual(invoice.map(section => section.title), [
        'Payment instructions', 'Bank details', 'Payment methods', 'Payment terms', 'Notes', 'Terms and conditions',
    ]);

    const receipt = previewSections({...fixture.bases.receipt, notes: 'Thanks', thankYou: 'See you', refundPolicy: '14 days'});
    assert.deepEqual(receipt.map(section => section.title), ['Notes', 'Thank you', 'Refund and return policy']);

    const quotation = previewSections({
        ...fixture.bases.quotation,
        scope: 'Design',
        deliveryTerms: 'Six weeks',
        validityConditions: '30 days',
        terms: 'Terms',
        payment: {terms: '50% deposit'},
    });
    assert.deepEqual(quotation.map(section => section.title), [
        'Scope of work', 'Payment terms', 'Delivery terms', 'Validity', 'Terms and conditions',
    ]);
});

test('drives item columns from the data rather than the type', () => {
    const plain = previewItems(fixture.bases.invoice, totalsFor('invoice'));

    assert.equal(plain.showUnit, true);
    assert.equal(plain.showDiscount, false);
    assert.equal(plain.showTax, false);

    const rich = previewItems(
        {
            ...fixture.bases.invoice,
            items: [{description: 'A', quantityMilli: 1000, unit: null, unitPriceMinor: 1000, discount: {type: 'percent', valueBps: 500}, taxRateBps: 750}],
        },
        totalsFor('invoice', {
            items: [{description: 'A', quantityMilli: 1000, unit: null, unitPriceMinor: 1000, discount: {type: 'percent', valueBps: 500}, taxRateBps: 750}],
        }),
    );

    assert.equal(rich.showUnit, false);
    assert.equal(rich.showDiscount, true);
    assert.equal(rich.showTax, true);
    assert.equal(rich.rows[0].discount, '$0.50');
    assert.equal(rich.rows[0].tax, '7.5%');
});
