// resources/js/lib/page-range.ts
var RANGE_PATTERN = /^\s*\d+(?:\s*-\s*\d+)?(?:\s*,\s*\d+(?:\s*-\s*\d+)?)*\s*$/;
/**
* Parse a user-entered page selection such as "1, 3-5, 8" into a sorted list
* of unique page numbers. Returns an empty array when the value is malformed,
* out of range, or references a reversed range. No parser internals are
* exposed to callers; callers provide their own safe user-facing messages.
*/
function parsePageRange(value, pageCount) {
	if (!RANGE_PATTERN.test(value)) return [];
	const pages = /* @__PURE__ */ new Set();
	for (const part of value.split(",")) {
		const [startValue, endValue] = part.trim().split("-");
		const start = Number(startValue);
		const end = endValue === void 0 ? start : Number(endValue);
		if (!start || start < 1 || end < start || end > pageCount) return [];
		for (let page = start; page <= end; page += 1) pages.add(page);
	}
	return [...pages].sort((a, b) => a - b);
}
export { parsePageRange as t };
