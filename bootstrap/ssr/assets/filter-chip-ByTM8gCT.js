import { In as cn } from "./theme-toggle-BktovN-m.js";
import { jsxs } from "react/jsx-runtime";
// resources/js/components/tools/filter-chip.tsx
function FilterChip({ active, onClick, icon, children }) {
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		"aria-pressed": active,
		onClick,
		className: cn("inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition", active ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white" : "bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"),
		children: [icon, children]
	});
}
export { FilterChip as t };
