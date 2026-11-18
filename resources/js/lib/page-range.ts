const RANGE_PATTERN = /^\s*\d+(?:\s*-\s*\d+)?(?:\s*,\s*\d+(?:\s*-\s*\d+)?)*\s*$/;

/**
 * Parse a user-entered page selection such as "1, 3-5, 8" into a sorted list
 * of unique page numbers. Returns an empty array when the value is malformed,
 * out of range, or references a reversed range. No parser internals are
 * exposed to callers; callers provide their own safe user-facing messages.
 */
export function parsePageRange(value: string, pageCount: number): number[] {
    if (!RANGE_PATTERN.test(value)) {
        return [];
    }

    const pages = new Set<number>();

    for (const part of value.split(',')) {
        const [startValue, endValue] = part.trim().split('-');
        const start = Number(startValue);
        const end = endValue === undefined ? start : Number(endValue);

        if (!start || start < 1 || end < start || end > pageCount) {
            return [];
        }

        for (let page = start; page <= end; page += 1) {
            pages.add(page);
        }
    }

    return [...pages].sort((a, b) => a - b);
}
