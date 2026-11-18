import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePageRange } from '../../resources/js/lib/page-range.ts';

test('parses single pages, ranges, and comma-separated selections into sorted unique pages', () => {
    assert.deepEqual(parsePageRange('1', 10), [1]);
    assert.deepEqual(parsePageRange('1,3-5,8', 10), [1, 3, 4, 5, 8]);
    assert.deepEqual(parsePageRange('5-3', 10), []);
});

test('rejects malformed input and out-of-range pages safely', () => {
    assert.deepEqual(parsePageRange('', 10), []);
    assert.deepEqual(parsePageRange('abc', 10), []);
    assert.deepEqual(parsePageRange('0', 10), []);
    assert.deepEqual(parsePageRange('12', 10), []);
    assert.deepEqual(parsePageRange('1-20', 10), []);
    assert.deepEqual(parsePageRange('1,,2', 10), []);
});

test('handles the single-page and last-page boundaries', () => {
    assert.deepEqual(parsePageRange('8', 8), [8]);
    assert.deepEqual(parsePageRange('8-8', 8), [8]);
    assert.deepEqual(parsePageRange('1-8', 8), [1, 2, 3, 4, 5, 6, 7, 8]);
    assert.deepEqual(parsePageRange('9', 8), []);
    assert.deepEqual(parsePageRange('1-9', 8), []);
});

test('normalizes overlapping ranges into unique pages', () => {
    assert.deepEqual(parsePageRange('1-3,2-4', 10), [1, 2, 3, 4]);
    assert.deepEqual(parsePageRange('3,1,2', 10), [1, 2, 3]);
});
