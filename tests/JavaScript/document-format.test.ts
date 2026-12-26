import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CURRENCIES} from '../../resources/js/lib/documents/currency.ts';
import {formatDate, formatMoney, formatQuantity, formatRate} from '../../resources/js/lib/documents/format.ts';
import type {CurrencyCode, CurrencyInfo} from '../../resources/js/lib/documents/types.ts';

type CurrencyFixture = {currencies: CurrencyInfo[]};

const fixture = JSON.parse(
    readFileSync(new URL('../Fixtures/documents/currencies.json', import.meta.url), 'utf8'),
) as CurrencyFixture;

test('currency metadata matches the PHP enum', () => {
    const expected = fixture.currencies
        .map(currency => ({...currency}))
        .sort((left, right) => left.code.localeCompare(right.code));
    const actual = Object.values(CURRENCIES)
        .map(currency => ({...currency}))
        .sort((left, right) => left.code.localeCompare(right.code));

    assert.deepEqual(actual, expected);
});

test('formats amounts in minor units for each currency exponent', () => {
    assert.equal(formatMoney(123456, 'USD'), '$1,234.56');
    assert.equal(formatMoney(5, 'USD'), '$0.05');
    assert.equal(formatMoney(0, 'USD'), '$0.00');
    assert.equal(formatMoney(-123456, 'USD'), '-$1,234.56');
    assert.equal(formatMoney(1234, 'JPY'), '¥1,234');
    assert.equal(formatMoney(1234, 'KWD'), 'KWD 1.234');
    assert.equal(formatMoney(123456789, 'NGN'), '₦1,234,567.89');
    assert.equal(formatMoney(1234, 'XOF'), 'CFA 1,234');
});

test('formats ISO dates without depending on the browser locale', () => {
    assert.equal(formatDate('2026-12-10'), '10 Dec 2026');
    assert.equal(formatDate('2026-01-01'), '01 Jan 2026');
    assert.equal(formatDate('2027-07-04'), '04 Jul 2027');
    assert.equal(formatDate('not-a-date'), 'not-a-date');
    assert.equal(formatDate('2026-13-01'), '2026-13-01');
});

test('formats quantities by trimming trailing zeros', () => {
    assert.equal(formatQuantity(1000), '1');
    assert.equal(formatQuantity(2500), '2.5');
    assert.equal(formatQuantity(1250), '1.25');
    assert.equal(formatQuantity(1), '0.001');
    assert.equal(formatQuantity(1234567), '1,234.567');
    assert.equal(formatQuantity(-1500), '-1.5');
});

test('formats basis point rates as percentages', () => {
    assert.equal(formatRate(750), '7.5%');
    assert.equal(formatRate(1000), '10%');
    assert.equal(formatRate(25), '0.25%');
    assert.equal(formatRate(0), '0%');
    assert.equal(formatRate(10000), '100%');
});

test('every catalog currency has a safe integer exponent', () => {
    for (const [code, info] of Object.entries(CURRENCIES) as [CurrencyCode, CurrencyInfo][]) {
        assert.ok(info.label.length > 0, code);
        assert.ok([0, 2, 3].includes(info.exponent), code);
        assert.ok(info.prefix.length > 0, code);
    }
});
