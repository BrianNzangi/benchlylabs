import test from 'node:test';
import assert from 'node:assert/strict';
import {
    insertCodeBlock,
    insertHorizontalRule,
    insertTable,
    prefixLines,
    toggleAlignment,
    wrapInline,
} from '../../resources/js/lib/markdown-tools.ts';

test('wraps the selection in inline delimiters and selects the content', () => {
    assert.deepEqual(wrapInline('hello world', 6, 11, '**', '**'), {
        value: 'hello **world**',
        selectionStart: 8,
        selectionEnd: 13,
    });
});

test('uses the placeholder when nothing is selected', () => {
    assert.deepEqual(wrapInline('', 0, 0, '[', '](https://example.com)', 'link text'), {
        value: '[link text](https://example.com)',
        selectionStart: 1,
        selectionEnd: 10,
    });
});

test('prefixes a single line or every selected line', () => {
    assert.deepEqual(prefixLines('One', 1, 1, '- '), {
        value: '- One',
        selectionStart: 3,
        selectionEnd: 3,
    });

    assert.deepEqual(prefixLines('One\n\nTwo', 0, 9, '- '), {
        value: '- One\n\n- Two',
        selectionStart: 0,
        selectionEnd: 12,
    });
});

test('numbers only the non-empty selected lines', () => {
    assert.deepEqual(prefixLines('One\n\nTwo', 0, 9, index => `${index + 1}. `), {
        value: '1. One\n\n2. Two',
        selectionStart: 0,
        selectionEnd: 14,
    });
});

test('inserts a gfm table and selects the first header cell', () => {
    const result = insertTable('', 0, 0, 2, 2);

    assert.equal(result.value, '| Column 1 | Column 2 |\n| --- | --- |\n|  |  |');
    assert.equal(result.value.slice(result.selectionStart, result.selectionEnd), 'Column 1');
});

test('clamps table dimensions between two and six', () => {
    const result = insertTable('', 0, 0, 99, 1);
    const [header, divider, ...body] = result.value.split('\n');

    assert.equal(header.split('|').length - 2, 6);
    assert.equal(divider.split('|').length - 2, 6);
    assert.equal(body.length, 1);
});

test('inserts blank lines around a block added next to a paragraph', () => {
    assert.deepEqual(insertHorizontalRule('Hello', 5, 5), {
        value: 'Hello\n\n---',
        selectionStart: 10,
        selectionEnd: 10,
    });
});

test('wraps the selection in a fenced code block', () => {
    const result = insertCodeBlock('echo 1;', 0, 7);

    assert.equal(result.value, '```\necho 1;\n```');
    assert.equal(result.value.slice(result.selectionStart, result.selectionEnd), 'echo 1;');
});

test('inserts an empty code block with the placeholder selected', () => {
    const result = insertCodeBlock('', 0, 0);

    assert.equal(result.value, '```\ncode\n```');
    assert.equal(result.value.slice(result.selectionStart, result.selectionEnd), 'code');
});

test('inserts, replaces and removes paragraph alignment markers', () => {
    const centered = toggleAlignment('Hello world.', 0, 0, 'center');
    assert.equal(centered.value, '{.align-center}\nHello world.');
    assert.equal(centered.selectionStart, 16);

    const right = toggleAlignment(centered.value, centered.selectionStart, centered.selectionStart, 'end');
    assert.equal(right.value, '{.align-end}\nHello world.');

    const cleared = toggleAlignment(right.value, right.selectionStart, right.selectionStart, 'start');
    assert.equal(cleared.value, 'Hello world.');
});

test('aligns every paragraph in a multi-paragraph selection', () => {
    const result = toggleAlignment('First.\n\nSecond.', 0, 14, 'center');

    assert.equal(result.value, '{.align-center}\nFirst.\n\n{.align-center}\nSecond.');
});

test('does not add alignment markers to an already aligned block when using start', () => {
    const result = toggleAlignment('{.align-center}\nHello', 16, 16, 'start');

    assert.equal(result.value, 'Hello');
});
