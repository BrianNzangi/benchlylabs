import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculate} from '../../resources/js/lib/documents/calculator.ts';
import type {BusinessDocument, DocumentTotals} from '../../resources/js/lib/documents/types.ts';

type Fixture = {
    bases: Record<string, BusinessDocument>;
    cases: {name: string; base: string; overrides: Partial<BusinessDocument>; expected: Partial<DocumentTotals> & {lines: unknown[]}}[];
};

const fixture = JSON.parse(
    readFileSync(new URL('../Fixtures/documents/calculations.json', import.meta.url), 'utf8'),
) as Fixture;

for (const testCase of fixture.cases) {
    test(`matches the PHP calculation fixture: ${testCase.name}`, () => {
        const document = {...fixture.bases[testCase.base], ...testCase.overrides} as BusinessDocument;
        const totals = calculate(document);
        const expected = testCase.expected;

        for (const key of [
            'grossSubtotalMinor',
            'subtotalMinor',
            'lineDiscountTotalMinor',
            'documentDiscountMinor',
            'discountTotalMinor',
            'taxTotalMinor',
            'chargesTotalMinor',
            'grandTotalMinor',
            'amountPaidMinor',
            'balanceDueMinor',
            'changeMinor',
        ] as const) {
            if (expected[key] !== undefined) {
                assert.equal(totals[key], expected[key], `${testCase.name} > ${key}`);
            }
        }

        assert.deepEqual(totals.taxBreakdown, expected.taxBreakdown);

        expected.lines.forEach((line, index) => {
            const actual = totals.lines[index];

            for (const key of ['index', 'grossMinor', 'discountMinor', 'netMinor', 'taxMinor', 'totalMinor'] as const) {
                assert.equal(actual[key], (line as Record<string, number>)[key], `${testCase.name} > line ${index} > ${key}`);
            }
        });
    });
}

test('rejects a document whose total is zero', () => {
    const document = {
        ...fixture.bases.invoice,
        items: [{description: 'Free', quantityMilli: 1000, unit: null, unitPriceMinor: 0, discount: null, taxRateBps: 0}],
    } as BusinessDocument;

    assert.throws(() => calculate(document), /greater than zero/);
});

test('allows a zero total for preview calculations only', () => {
    const document = {
        ...fixture.bases.invoice,
        items: [{description: 'Free', quantityMilli: 1000, unit: null, unitPriceMinor: 0, discount: null, taxRateBps: 0}],
    } as BusinessDocument;
    const totals = calculate(document, {allowZeroTotal: true});

    assert.equal(totals.grandTotalMinor, 0);
    assert.equal(totals.lines.length, 1);
});

test('applies a document discount before tax', () => {
    const document = {
        ...fixture.bases.invoice,
        items: [{description: 'Line', quantityMilli: 1000, unit: null, unitPriceMinor: 10000, discount: null, taxRateBps: 1000}],
        documentDiscount: {type: 'percent' as const, valueBps: 1000},
    } as BusinessDocument;

    const totals = calculate(document);

    assert.equal(totals.documentDiscountMinor, 1000);
    assert.equal(totals.taxTotalMinor, 900);
    assert.equal(totals.grandTotalMinor, 9900);
});
