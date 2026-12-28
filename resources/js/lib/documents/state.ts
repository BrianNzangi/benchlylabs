import type {
    BusinessDocument,
    CurrencyCode,
    DocumentType,
    LineItem,
    Party,
} from './types.ts';

/**
 * Pure document state helpers.
 *
 * Document content is kept in React state only. Nothing here reads or writes
 * storage, analytics, URLs or the network.
 */
export function createParty(overrides: Partial<Party> = {}): Party {
    return {
        name: null,
        company: null,
        addressLines: [],
        email: null,
        phone: null,
        website: null,
        taxId: null,
        ...overrides,
    };
}

export function createLineItem(overrides: Partial<LineItem> = {}): LineItem {
    return {
        description: '',
        quantityMilli: 1000,
        unit: null,
        unitPriceMinor: 0,
        discount: null,
        taxRateBps: 0,
        ...overrides,
    };
}

export function createDocument(type: DocumentType = 'invoice', currency: CurrencyCode = 'USD'): BusinessDocument {
    return {
        version: 1,
        type,
        currency,
        template: 'standard',
        paperSize: 'a4',
        pricesIncludeTax: false,
        accentColor: null,
        fontFamily: 'inter',
        business: createParty(),
        customer: createParty(),
        meta: {
            number: '',
            issueDate: new Date().toISOString().slice(0, 10),
            ...(type === 'invoice' ? {dueDate: null, reference: null, purchaseOrder: null} : {}),
            ...(type === 'quotation' ? {validUntil: null, reference: null, projectName: null} : {}),
            ...(type === 'receipt' ? {paymentDate: null, reference: null} : {}),
        },
        items: [createLineItem()],
        documentDiscount: null,
        documentTax: null,
        charges: [],
        ...(type === 'quotation' ? {} : {amountPaidMinor: 0}),
        payment: type === 'invoice'
            ? {instructions: null, bankDetails: null, methods: [], terms: null}
            : type === 'receipt'
                ? {method: null, reference: null}
                : {terms: null},
        notes: null,
        ...(type === 'invoice' || type === 'quotation' ? {terms: null} : {}),
        ...(type === 'quotation' ? {
            scope: null,
            deliveryTerms: null,
            validityConditions: null,
            acceptance: null,
        } : {}),
        ...(type === 'receipt' ? {thankYou: null, refundPolicy: null} : {}),
    };
}

export function updateDocument(document: BusinessDocument, patch: Partial<BusinessDocument>): BusinessDocument {
    return {...document, ...patch};
}

export function updateParty(
    document: BusinessDocument,
    party: 'business' | 'customer',
    patch: Partial<Party>,
): BusinessDocument {
    return {...document, [party]: {...document[party], ...patch}};
}

export function updateMeta(document: BusinessDocument, patch: Partial<BusinessDocument['meta']>): BusinessDocument {
    return {...document, meta: {...document.meta, ...patch}};
}

export function addLineItem(document: BusinessDocument, item: Partial<LineItem> = {}): BusinessDocument {
    return {...document, items: [...document.items, createLineItem(item)]};
}

export function removeLineItem(document: BusinessDocument, index: number): BusinessDocument {
    if (index < 0 || index >= document.items.length) {
        return document;
    }

    return {...document, items: document.items.filter((_, position) => position !== index)};
}

export function updateLineItem(document: BusinessDocument, index: number, patch: Partial<LineItem>): BusinessDocument {
    if (index < 0 || index >= document.items.length) {
        return document;
    }

    return {
        ...document,
        items: document.items.map((item, position) => (position === index ? {...item, ...patch} : item)),
    };
}

export function moveLineItem(document: BusinessDocument, from: number, to: number): BusinessDocument {
    if (from < 0 || from >= document.items.length || to < 0 || to >= document.items.length || from === to) {
        return document;
    }

    const items = [...document.items];
    const [moved] = items.splice(from, 1);
    items.splice(to, 0, moved);

    return {...document, items};
}

export function setCurrency(document: BusinessDocument, currency: CurrencyCode): BusinessDocument {
    return {...document, currency};
}
