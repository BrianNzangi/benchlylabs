import test from 'node:test';
import assert from 'node:assert/strict';
import {INITIAL_ACTION_LIMIT, actionDescription, planInitialActions} from '../../resources/js/lib/file-action-presentation.ts';

const action = (toolId: string, operation: string) => ({toolId, operation});

test('plans the first six actions in manifest order', () => {
    const plan = planInitialActions([{actions: [1, 2, 3]}, {actions: [4, 5]}, {actions: [6, 7, 8]}]);

    assert.equal(INITIAL_ACTION_LIMIT, 6);
    assert.deepEqual(plan.visible, [1, 2, 3, 4, 5, 6]);
    assert.equal(plan.total, 8);
    assert.equal(plan.hasMore, true);
});

test('does not offer expansion when every action fits in the initial grid', () => {
    const plan = planInitialActions([{actions: [1, 2, 3]}, {actions: [4, 5, 6]}]);

    assert.equal(plan.visible.length, 6);
    assert.equal(plan.total, 6);
    assert.equal(plan.hasMore, false);
});

test('keeps the full catalogue ordered and unique when the limit is not reached', () => {
    const plan = planInitialActions([{actions: ['a', 'b']}, {actions: ['c', 'd']}], 10);

    assert.deepEqual(plan.visible, ['a', 'b', 'c', 'd']);
    assert.equal(new Set(plan.visible).size, plan.visible.length);
    assert.equal(plan.hasMore, false);
});

test('uses curated descriptions for known tools and falls back by operation', () => {
    assert.equal(actionDescription(action('compress-pdf', 'compress')), 'Reduce the file size');
    assert.equal(actionDescription(action('pdf-to-word', 'convert')), 'Create an editable Word file');
    assert.equal(actionDescription(action('unknown-tool', 'convert')), 'Convert to a new format');
    assert.equal(actionDescription(action('unknown-tool', 'unknown-operation')), 'Open this tool');
});
