import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate} from '../../resources/js/lib/documents/calculator.ts';
import {
    addLineItem,
    createDocument,
    createLineItem,
    moveLineItem,
    removeLineItem,
    setCurrency,
    updateLineItem,
    updateMeta,
    updateParty,
} from '../../resources/js/lib/documents/state.ts';

test('creates a minimal invoice that can be calculated', () => {
    const document = createDocument('invoice', 'NGN');
    const priced = updateLineItem(
        updateLineItem(document, 0, {description: 'Design', unitPriceMinor: 50000}),
        0,
        {quantityMilli: 2000},
    );

    const totals = calculate(priced);

    assert.equal(priced.type, 'invoice');
    assert.equal(priced.currency, 'NGN');
    assert.equal(priced.items.length, 1);
    assert.equal(totals.grossSubtotalMinor, 100000);
    assert.equal(totals.grandTotalMinor, 100000);
});

test('creates type specific documents without leaking other sections', () => {
    const receipt = createDocument('receipt');
    const quotation = createDocument('quotation');

    assert.deepEqual(Object.keys(receipt.payment ?? {}), ['method', 'reference']);
    assert.equal(receipt.terms, undefined);
    assert.ok('thankYou' in receipt);
    assert.ok('refundPolicy' in receipt);
    assert.equal(quotation.amountPaidMinor, undefined);
    assert.deepEqual(Object.keys(quotation.payment ?? {}), ['terms']);
    assert.ok('acceptance' in quotation);
});

test('adds, updates and removes line items immutably', () => {
    const document = updateLineItem(createDocument('invoice'), 0, {description: 'First', unitPriceMinor: 1000});
    const added = addLineItem(document, {description: 'Second', unitPriceMinor: 2000});

    assert.notEqual(added, document);
    assert.equal(document.items.length, 1);
    assert.equal(added.items.length, 2);
    assert.equal(added.items[1].description, 'Second');

    const updated = updateLineItem(added, 0, {quantityMilli: 3000});

    assert.equal(updated.items[0].quantityMilli, 3000);
    assert.equal(added.items[0].quantityMilli, 1000);

    const removed = removeLineItem(updated, 1);

    assert.equal(removed.items.length, 1);
    assert.equal(removed.items[0].description, 'First');
});

test('ignores out of range line operations instead of throwing', () => {
    const document = createDocument('invoice');

    assert.equal(removeLineItem(document, 5), document);
    assert.equal(updateLineItem(document, -1, {description: 'x'}), document);
    assert.equal(moveLineItem(document, 0, 4), document);
});

test('reorders line items', () => {
    const document = addLineItem(
        addLineItem(createDocument('invoice'), {description: 'Second'}),
        {description: 'Third'},
    );
    const reordered = moveLineItem(document, 2, 0);

    assert.deepEqual(reordered.items.map(item => item.description), ['Third', '', 'Second']);
});

test('updates parties, metadata and currency immutably', () => {
    const document = createDocument('invoice');
    const updated = updateMeta(
        updateParty(document, 'business', {name: 'Benchly Labs'}),
        {number: 'INV-9'},
    );
    const converted = setCurrency(updated, 'KES');

    assert.equal(document.business.name, null);
    assert.equal(updated.business.name, 'Benchly Labs');
    assert.equal(updated.meta.number, 'INV-9');
    assert.equal(converted.currency, 'KES');
    assert.equal(updated.currency, 'USD');
});

test('creates independent line item defaults', () => {
    const first = createLineItem();
    const second = createLineItem({description: 'Copy'});

    assert.notEqual(first, second);
    assert.equal(first.quantityMilli, 1000);
    assert.equal(second.quantityMilli, 1000);
    assert.equal(second.description, 'Copy');
});
