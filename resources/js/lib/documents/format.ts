import {currencyInfo} from './currency.ts';
import {QUANTITY_SCALE} from './money.ts';
import type {CurrencyCode} from './types.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Group digits with commas, matching the PHP formatter exactly. */
function group(value: number): string {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatMoney(amountMinor: number, currency: CurrencyCode): string {
    const info = currencyInfo(currency);
    const factor = 10 ** info.exponent;
    const negative = amountMinor < 0;
    const absolute = Math.abs(amountMinor);
    const units = Math.floor(absolute / factor);
    const fraction = absolute % factor;

    let amount = group(units);

    if (info.exponent > 0) {
        amount += '.' + String(fraction).padStart(info.exponent, '0');
    }

    return `${negative ? '-' : ''}${info.prefix}${amount}`;
}

export function formatDate(isoDate: string): string {
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);

    if (!parts) {
        return isoDate;
    }

    const month = Number(parts[2]);

    if (month < 1 || month > 12) {
        return isoDate;
    }

    return `${parts[3]} ${MONTHS[month - 1]} ${parts[1]}`;
}

export function formatQuantity(quantityMilli: number): string {
    const sign = quantityMilli < 0 ? '-' : '';
    const absolute = Math.abs(quantityMilli);
    const units = Math.floor(absolute / QUANTITY_SCALE);
    const fraction = absolute % QUANTITY_SCALE;

    if (fraction === 0) {
        return sign + group(units);
    }

    const decimals = String(fraction).padStart(3, '0').replace(/0+$/, '');

    return `${sign}${group(units)}.${decimals}`;
}

export function formatRate(rateBps: number): string {
    const whole = Math.trunc(rateBps / 100);
    const fraction = rateBps % 100;

    if (fraction === 0) {
        return `${whole}%`;
    }

    return `${whole}.${String(fraction).padStart(2, '0').replace(/0+$/, '')}%`;
}
