import test from 'node:test';
import assert from 'node:assert/strict';
import {
    formatMoneyInput,
    formatQuantityInput,
    formatRateInput,
    parseMoneyInput,
    parseQuantityInput,
    parseRateInput,
} from '../../resources/js/lib/documents/input.ts';

test('round-trips money input for two-decimal currencies', () => {
    assert.equal(formatMoneyInput(123456, 2), '1234.56');
    assert.equal(parseMoneyInput('1234.56', 2), 123456);
    assert.equal(parseMoneyInput('1,234.5', 2), 123450);
    assert.equal(parseMoneyInput('0.05', 2), 5);
    assert.equal(parseMoneyInput('.5', 2), 50);
    assert.equal(parseMoneyInput('12', 2), 1200);
    assert.equal(parseMoneyInput('-10.25', 2), -1025);
});

test('handles zero-decimal and three-decimal currencies', () => {
    assert.equal(formatMoneyInput(1234, 0), '1234');
    assert.equal(parseMoneyInput('1234', 0), 1234);
    assert.equal(parseMoneyInput('1234.5', 0), null);
    assert.equal(formatMoneyInput(1234, 3), '1.234');
    assert.equal(parseMoneyInput('1.234', 3), 1234);
    assert.equal(parseMoneyInput('1.2345', 3), null);
});

test('rejects malformed money input', () => {
    assert.equal(parseMoneyInput('', 2), null);
    assert.equal(parseMoneyInput('abc', 2), null);
    assert.equal(parseMoneyInput('1.2.3', 2), null);
    assert.equal(parseMoneyInput('-', 2), null);
});

test('parses and formats quantities with up to three decimals', () => {
    assert.equal(formatQuantityInput(1000), '1');
    assert.equal(formatQuantityInput(2500), '2.5');
    assert.equal(formatQuantityInput(1), '0.001');
    assert.equal(parseQuantityInput('2.5'), 2500);
    assert.equal(parseQuantityInput('1.25'), 1250);
    assert.equal(parseQuantityInput('0.001'), 1);
    assert.equal(parseQuantityInput('1,000'), 1000000);
    assert.equal(parseQuantityInput('1.2345'), null);
    assert.equal(parseQuantityInput('-1'), null);
    assert.equal(parseQuantityInput(''), null);
});

test('parses and formats rates as basis points', () => {
    assert.equal(formatRateInput(750), '7.5');
    assert.equal(formatRateInput(1000), '10');
    assert.equal(formatRateInput(25), '0.25');
    assert.equal(parseRateInput('7.5'), 750);
    assert.equal(parseRateInput('10'), 1000);
    assert.equal(parseRateInput('0.25'), 25);
    assert.equal(parseRateInput('7.555'), null);
    assert.equal(parseRateInput('abc'), null);
});
