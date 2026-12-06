import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/admin/metric-card.tsx
function MetricCard({ label, value, note, icon: Icon }) {
	return /* @__PURE__ */ jsxs("article", {
		className: "rounded-xl border bg-white p-5",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ jsx("p", {
					className: "text-sm font-medium text-slate-600",
					children: label
				}), /* @__PURE__ */ jsx(Icon, {
					"aria-hidden": "true",
					size: 18,
					className: "text-slate-400"
				})]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-3 text-2xl font-bold tracking-tight text-brand-strong",
				children: value
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1 text-xs leading-5 text-slate-500",
				children: note
			})
		]
	});
}
export { MetricCard as t };
