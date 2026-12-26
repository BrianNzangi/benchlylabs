/**
 * Integer-only money arithmetic that mirrors App\Support\Documents\Money.
 *
 * Inputs and outputs are plain numbers inside JavaScript's safe integer range,
 * while every intermediate product is computed with BigInt so a document
 * discount allocation can never lose or invent a minor unit.
 */
export const MAX_DOCUMENT_TOTAL_MINOR = 2_000_000_000;
export const MAX_LINE_TOTAL_MINOR = 2_000_000_000;
export const MAX_UNIT_PRICE_MINOR = 1_000_000_000;
export const MAX_QUANTITY_MILLI = 1_000_000;
export const QUANTITY_SCALE = 1000;
export const RATE_SCALE = 10_000;

function absolute(value: bigint): bigint {
    return value < 0n ? -value : value;
}

export function roundDivide(numerator: number, denominator: number): number {
    if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || denominator === 0) {
        throw new Error('Cannot divide money with these values.');
    }

    const top = BigInt(numerator);
    const bottom = BigInt(denominator);
    let quotient = top / bottom;
    const remainder = top % bottom;

    if (remainder === 0n) {
        return Number(quotient);
    }

    if (absolute(remainder) * 2n >= absolute(bottom)) {
        quotient += (top < 0n) === (bottom < 0n) ? 1n : -1n;
    }

    return Number(quotient);
}

export function multiplyDivide(amount: number, factor: number, divisor: number): number {
    if (!Number.isSafeInteger(amount) || !Number.isSafeInteger(factor) || !Number.isSafeInteger(divisor)) {
        throw new Error('The document totals are too large to calculate.');
    }

    if (amount === 0 || factor === 0) {
        return 0;
    }

    return roundDivide(amount * factor, divisor);
}

export function forQuantity(unitPriceMinor: number, quantityMilli: number): number {
    return multiplyDivide(unitPriceMinor, quantityMilli, QUANTITY_SCALE);
}

export function forRate(amountMinor: number, rateBps: number): number {
    return multiplyDivide(amountMinor, rateBps, RATE_SCALE);
}

export function excludeTax(grossMinor: number, rateBps: number): number {
    if (rateBps === 0) {
        return grossMinor;
    }

    return multiplyDivide(grossMinor, RATE_SCALE, RATE_SCALE + rateBps);
}

/**
 * Largest-remainder allocation. The result always sums exactly to `total`.
 */
export function allocate(total: number, weights: number[], weightTotal: number): number[] {
    const count = weights.length;

    if (total === 0 || count === 0) {
        return new Array<number>(count).fill(0);
    }

    if (!Number.isSafeInteger(total) || !Number.isSafeInteger(weightTotal) || weightTotal <= 0) {
        throw new Error('The document totals could not be allocated.');
    }

    const sum = weights.reduce((carry, weight) => carry + weight, 0);

    if (sum !== weightTotal || total > weightTotal) {
        throw new Error('The document totals could not be allocated.');
    }

    const bigTotal = BigInt(total);
    const bigWeightTotal = BigInt(weightTotal);
    const allocations: number[] = [];
    const remainders: number[] = [];
    let allocated = 0;

    weights.forEach((weight, index) => {
        const product = bigTotal * BigInt(weight);
        const share = Number(product / bigWeightTotal);
        allocations[index] = share;
        remainders[index] = Number(product % bigWeightTotal);
        allocated += share;
    });

    let remaining = total - allocated;

    if (remaining < 0 || remaining >= count) {
        throw new Error('The document totals could not be allocated.');
    }

    while (remaining > 0) {
        let best = -1;

        for (let index = 0; index < remainders.length; index++) {
            if (remainders[index] < 0) {
                continue;
            }

            if (best === -1 || remainders[index] > remainders[best]) {
                best = index;
            }
        }

        if (best === -1) {
            throw new Error('The document totals could not be allocated.');
        }

        allocations[best] += 1;
        remainders[best] = -1;
        remaining -= 1;
    }

    return allocations;
}
