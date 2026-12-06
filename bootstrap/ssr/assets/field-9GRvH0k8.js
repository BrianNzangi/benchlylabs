import { In as cn } from "./theme-toggle-BktovN-m.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/ui/field.tsx
function Field({ label, htmlFor, error, hint, className, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("grid gap-1.5", className),
		children: [
			label && /* @__PURE__ */ jsx("label", {
				htmlFor,
				className: "text-sm font-semibold text-slate-700",
				children: label
			}),
			children,
			error ? /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-sm font-medium text-rose-700",
				children: error
			}) : hint ? /* @__PURE__ */ jsx("p", {
				className: "text-xs text-slate-500",
				children: hint
			}) : null
		]
	});
}
export { Field as t };
