export type CurrencyCode =
    | 'USD' | 'EUR' | 'GBP' | 'NGN' | 'KES' | 'GHS' | 'ZAR' | 'INR' | 'CAD' | 'AUD'
    | 'JPY' | 'CNY' | 'BRL' | 'MXN' | 'AED' | 'SAR' | 'EGP' | 'TZS' | 'UGX' | 'XOF'
    | 'XAF' | 'KWD' | 'BHD';

export type CurrencyInfo = {code: CurrencyCode; label: string; exponent: number; prefix: string};

export type DocumentType = 'invoice' | 'receipt' | 'quotation';
export type PaperSize = 'a4' | 'letter';

export type Discount = {type: 'percent'; valueBps: number} | {type: 'fixed'; amountMinor: number};

export type Party = {
    name: string | null;
    company: string | null;
    addressLines: string[];
    email: string | null;
    phone: string | null;
    website: string | null;
    taxId: string | null;
};

export type LineItem = {
    description: string;
    quantityMilli: number;
    unit: string | null;
    unitPriceMinor: number;
    discount: Discount | null;
    taxRateBps: number;
};

export type Charge = {label: string; amountMinor: number};

export type DocumentMeta = {
    number: string;
    issueDate: string;
    dueDate?: string | null;
    validUntil?: string | null;
    paymentDate?: string | null;
    reference?: string | null;
    purchaseOrder?: string | null;
    projectName?: string | null;
};

export type PaymentDetails = {
    instructions?: string | null;
    bankDetails?: string | null;
    methods?: string[];
    terms?: string | null;
    method?: string | null;
    reference?: string | null;
};

export type Acceptance = {statement: string; signatureLabel: string; showDate: boolean};

export type BusinessDocument = {
    version: 1;
    type: DocumentType;
    currency: CurrencyCode;
    template: string;
    paperSize: PaperSize;
    pricesIncludeTax: boolean;
    accentColor?: string | null;
    fontFamily?: string | null;
    business: Party;
    customer: Party;
    meta: DocumentMeta;
    items: LineItem[];
    documentDiscount: Discount | null;
    documentTax?: Discount | null;
    charges: Charge[];
    amountPaidMinor?: number;
    payment?: PaymentDetails;
    notes?: string | null;
    terms?: string | null;
    scope?: string | null;
    deliveryTerms?: string | null;
    validityConditions?: string | null;
    thankYou?: string | null;
    refundPolicy?: string | null;
    acceptance?: Acceptance | null;
};

export type TotalsLine = {
    index: number;
    description: string;
    unit: string | null;
    quantityMilli: number;
    unitPriceMinor: number;
    grossMinor: number;
    discountMinor: number;
    netMinor: number;
    taxRateBps: number;
    taxMinor: number;
    totalMinor: number;
};

export type TaxBreakdown = {rateBps: number; baseMinor: number; taxMinor: number};

export type DocumentTotals = {
    currency: CurrencyCode;
    lines: TotalsLine[];
    grossSubtotalMinor: number;
    subtotalMinor: number;
    lineDiscountTotalMinor: number;
    documentDiscountMinor: number;
    discountTotalMinor: number;
    taxTotalMinor: number;
    chargesTotalMinor: number;
    grandTotalMinor: number;
    amountPaidMinor: number;
    balanceDueMinor: number;
    changeMinor: number;
    pricesIncludeTax: boolean;
    taxBreakdown: TaxBreakdown[];
};

export type DocumentRenderResult = {
    success: boolean;
    downloadUrl: string;
    filename: string;
    fileSize: number;
    pageCount: number;
    itemCount: number;
    durationMilliseconds: number;
    expiresAt: string;
    totals: DocumentTotals & {display: Record<string, string>};
};

export type DocumentTemplateInfo = {
    id: string;
    name: string;
    description: string;
    supportedTypes: DocumentType[];
    paperSizes: PaperSize[];
    accentColor: string;
    textColor: string;
    mutedColor: string;
    ruleColor: string;
    margins: {top: number; right: number; bottom: number; left: number};
    typography: {title: number; heading: number; body: number; small: number};
    table: {rowPadding: number; columnGap: number};
    showLogo: boolean;
    showPageNumbers: boolean;
};

export type DocumentLimits = {
    maxLineItems: number;
    maxCharges: number;
    maxDescriptionLength: number;
    maxTextLength: number;
    maxNameLength: number;
    maxPayloadBytes: number;
    maxLogoSizeBytes: number;
    ttlMinutes: number;
    paperSizes: {id: PaperSize; label: string}[];
};

export type DocumentDefaults = {
    type: DocumentType;
    template: string;
    paperSize: PaperSize;
    currency: CurrencyCode;
    issueDate: string;
    dueDate: string;
    validUntil: string;
};
