import type {CurrencyCode, CurrencyInfo} from './types.ts';

/**
 * Currency metadata must stay identical to the PHP Currency enum. The shared
 * fixture tests/Fixtures/documents/currencies.json keeps both sides honest.
 */
export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
    USD: {code: 'USD', label: 'US Dollar', exponent: 2, prefix: '$'},
    EUR: {code: 'EUR', label: 'Euro', exponent: 2, prefix: '€'},
    GBP: {code: 'GBP', label: 'British Pound', exponent: 2, prefix: '£'},
    NGN: {code: 'NGN', label: 'Nigerian Naira', exponent: 2, prefix: '₦'},
    KES: {code: 'KES', label: 'Kenyan Shilling', exponent: 2, prefix: 'KSh '},
    GHS: {code: 'GHS', label: 'Ghanaian Cedi', exponent: 2, prefix: '₵'},
    ZAR: {code: 'ZAR', label: 'South African Rand', exponent: 2, prefix: 'R'},
    INR: {code: 'INR', label: 'Indian Rupee', exponent: 2, prefix: '₹'},
    CAD: {code: 'CAD', label: 'Canadian Dollar', exponent: 2, prefix: 'CA$'},
    AUD: {code: 'AUD', label: 'Australian Dollar', exponent: 2, prefix: 'A$'},
    JPY: {code: 'JPY', label: 'Japanese Yen', exponent: 0, prefix: '¥'},
    CNY: {code: 'CNY', label: 'Chinese Yuan', exponent: 2, prefix: 'CN¥'},
    BRL: {code: 'BRL', label: 'Brazilian Real', exponent: 2, prefix: 'R$'},
    MXN: {code: 'MXN', label: 'Mexican Peso', exponent: 2, prefix: 'MX$'},
    AED: {code: 'AED', label: 'UAE Dirham', exponent: 2, prefix: 'AED '},
    SAR: {code: 'SAR', label: 'Saudi Riyal', exponent: 2, prefix: 'SAR '},
    EGP: {code: 'EGP', label: 'Egyptian Pound', exponent: 2, prefix: 'E£'},
    TZS: {code: 'TZS', label: 'Tanzanian Shilling', exponent: 2, prefix: 'TSh '},
    UGX: {code: 'UGX', label: 'Ugandan Shilling', exponent: 2, prefix: 'USh '},
    XOF: {code: 'XOF', label: 'West African CFA Franc', exponent: 0, prefix: 'CFA '},
    XAF: {code: 'XAF', label: 'Central African CFA Franc', exponent: 0, prefix: 'FCFA '},
    KWD: {code: 'KWD', label: 'Kuwaiti Dinar', exponent: 3, prefix: 'KWD '},
    BHD: {code: 'BHD', label: 'Bahraini Dinar', exponent: 3, prefix: 'BHD '},
};

export const CURRENCY_CODES = Object.keys(CURRENCIES) as CurrencyCode[];

export function currencyInfo(code: CurrencyCode): CurrencyInfo {
    const info = CURRENCIES[code];

    if (!info) {
        throw new Error(`Unsupported currency: ${code}`);
    }

    return info;
}
