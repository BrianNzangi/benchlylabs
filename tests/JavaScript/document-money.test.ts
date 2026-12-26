import test from 'node:test';
import assert from 'node:assert/strict';
import {allocate, excludeTax, forQuantity, forRate, multiplyDivide, roundDivide} from '../../resources/js/lib/documents/money.ts';

test('rounds half up away from zero', () => {
    assert.equal(roundDivide(5, 2), 3);
    assert.equal(roundDivide(-5, 2), -3);
    assert.equal(roundDivide(4, 2), 2);
    assert.equal(roundDivide(1, 3), 0);
    assert.equal(roundDivide(2, 3), 1);
    assert.equal(roundDivide(7, 3), 2);
    assert.equal(roundDivide(-7, 3), -2);
});

test('rejects unusable division inputs', () => {
    assert.throws(() => roundDivide(10, 0));
    assert.throws(() => roundDivide(Number.MAX_SAFE_INTEGER + 2, 2));
});

test('computes line amounts from milli-unit quantities', () => {
    assert.equal(forQuantity(100000, 1000), 100000);
    assert.equal(forQuantity(333, 1500), 500);
    assert.equal(forQuantity(800, 1250), 1000);
    assert.equal(forQuantity(100000, 1), 100);
    assert.equal(forQuantity(1, 1), 0);
    assert.equal(forQuantity(0, 1000), 0);
});

test('computes percentages from basis points', () => {
    assert.equal(forRate(27000, 750), 2025);
    assert.equal(forRate(5, 5000), 3);
    assert.equal(forRate(1000, 0), 0);
    assert.equal(forRate(1000, 10000), 1000);
    assert.equal(forRate(1000, 1), 0);
});

test('removes included tax without floating point arithmetic', () => {
    assert.equal(excludeTax(10000, 1000), 9091);
    assert.equal(excludeTax(10000, 0), 10000);
    assert.equal(excludeTax(10750, 750), 10000);
    assert.equal(excludeTax(100, 1), 100);
});

test('refuses unsafe intermediate products', () => {
    assert.throws(() => multiplyDivide(Number.MAX_SAFE_INTEGER, 4, 1));
});

test('allocates a document discount exactly across weighted lines', () => {
    const allocation = allocate(300, [1000, 1000, 1001], 3001);

    assert.deepEqual(allocation, [100, 100, 100]);
    assert.equal(allocation.reduce((sum, value) => sum + value, 0), 300);

    const uneven = allocate(100, [100, 100, 101], 301);

    assert.equal(uneven.reduce((sum, value) => sum + value, 0), 100);
    assert.deepEqual(uneven, [33, 33, 34]);
});

test('breaks allocation ties by the lowest line index', () => {
    assert.deepEqual(allocate(2, [1, 1, 1], 3), [1, 1, 0]);
    assert.deepEqual(allocate(1, [5, 5, 5], 15), [1, 0, 0]);
});

test('handles empty and zero allocations', () => {
    assert.deepEqual(allocate(0, [10, 20], 30), [0, 0]);
    assert.deepEqual(allocate(0, [], 0), []);
});

test('rejects allocations that cannot be reconciled', () => {
    assert.throws(() => allocate(31, [10, 20], 30));
    assert.throws(() => allocate(10, [10, 20], 31));
});
