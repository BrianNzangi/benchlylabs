import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/ui/checkbox-field.tsx
function CheckboxField({ id, label, hint, checked, onChange }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-start gap-3 rounded-lg border bg-slate-50 p-3",
		children: [/* @__PURE__ */ jsx("input", {
			id,
			type: "checkbox",
			checked,
			onChange: (event) => onChange(event.target.checked),
			className: "mt-0.5 size-4 rounded border-slate-300 accent-brand-secondary"
		}), /* @__PURE__ */ jsxs("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ jsx("label", {
				htmlFor: id,
				className: "text-sm font-semibold text-slate-800",
				children: label
			}), hint && /* @__PURE__ */ jsx("p", {
				className: "mt-0.5 text-xs leading-5 text-slate-500",
				children: hint
			})]
		})]
	});
}
export { CheckboxField as t };
