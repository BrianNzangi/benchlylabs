import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/admin/admin-page-header.tsx
function AdminPageHeader({ title, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ jsx("h1", {
			className: "break-words text-2xl font-bold tracking-tight text-brand-heading sm:text-3xl",
			children: title
		}), children && /* @__PURE__ */ jsx("div", {
			className: "mt-2 max-w-3xl text-sm leading-6 text-slate-600",
			children
		})]
	});
}
export { AdminPageHeader as t };
