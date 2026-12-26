/**
 * Parsing helpers for editable money, quantity and rate fields.
 *
 * They convert user text into the integer contract values without ever going
 * through binary floating point.
 */
export function formatMoneyInput(amountMinor: number, exponent: number): string {
    const negative = amountMinor < 0;
    const absolute = Math.abs(amountMinor);
    const factor = 10 ** exponent;
    const units = Math.floor(absolute / factor);

    if (exponent === 0) {
        return `${negative ? '-' : ''}${units}`;
    }

    const fraction = absolute % factor;

    return `${negative ? '-' : ''}${units}.${String(fraction).padStart(exponent, '0')}`;
}

export function parseMoneyInput(value: string, exponent: number): number | null {
    const cleaned = value.trim().replace(/[,\s]/g, '');

    if (cleaned === '') {
        return null;
    }

    const match = new RegExp(`^(-?)(\\d*)(?:\\.(\\d{0,${exponent}}))?$`).exec(cleaned);

    if (!match) {
        return null;
    }

    const [, sign, units, fraction = ''] = match;

    if (units === '' && fraction === '') {
        return null;
    }

    const factor = 10 ** exponent;
    const minor = Number(units || '0') * factor + Number(fraction.padEnd(exponent, '0') || '0');
    const signed = sign === '-' ? -minor : minor;

    return Number.isSafeInteger(signed) ? signed : null;
}

export function formatQuantityInput(quantityMilli: number): string {
    const negative = quantityMilli < 0;
    const absolute = Math.abs(quantityMilli);
    const units = Math.floor(absolute / 1000);
    const fraction = absolute % 1000;

    if (fraction === 0) {
        return `${negative ? '-' : ''}${units}`;
    }

    return `${negative ? '-' : ''}${units}.${String(fraction).padStart(3, '0').replace(/0+$/, '')}`;
}

export function parseQuantityInput(value: string): number | null {
    const cleaned = value.trim().replace(/[,\s]/g, '');

    if (!/^\d*(?:\.\d{0,3})?$/.test(cleaned) || cleaned === '' || cleaned === '.') {
        return null;
    }

    const [units, fraction = ''] = cleaned.split('.');
    const quantity = Number(units || '0') * 1000 + Number(fraction.padEnd(3, '0') || '0');

    return Number.isSafeInteger(quantity) ? quantity : null;
}

export function formatRateInput(rateBps: number): string {
    const whole = Math.trunc(rateBps / 100);
    const fraction = rateBps % 100;

    if (fraction === 0) {
        return String(whole);
    }

    return `${whole}.${String(fraction).padStart(2, '0').replace(/0+$/, '')}`;
}

export function parseRateInput(value: string): number | null {
    const cleaned = value.trim().replace(/[,\s]/g, '');

    if (!/^\d*(?:\.\d{0,2})?$/.test(cleaned) || cleaned === '' || cleaned === '.') {
        return null;
    }

    const [whole, fraction = ''] = cleaned.split('.');
    const bps = Number(whole || '0') * 100 + Number(fraction.padEnd(2, '0') || '0');

    return Number.isSafeInteger(bps) ? bps : null;
}
