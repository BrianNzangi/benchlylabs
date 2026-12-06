import { Link } from "@inertiajs/react";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/content/page.tsx
function Page({ page, seo, preview = false }) {
	return /* @__PURE__ */ jsxs(AppLayout, { children: [/* @__PURE__ */ jsx(SeoHead, { seo }), /* @__PURE__ */ jsxs("main", {
		className: "mx-auto max-w-3xl px-6 py-12",
		children: [preview && /* @__PURE__ */ jsxs("div", {
			className: "mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950",
			children: [/* @__PURE__ */ jsx("p", {
				className: "font-semibold",
				children: "Preview — not publicly published"
			}), /* @__PURE__ */ jsx(Link, {
				className: "mt-2 inline-block font-medium underline",
				href: `/admin/content/pages/${page.id}/edit`,
				children: "Return to editor"
			})]
		}), /* @__PURE__ */ jsxs("article", {
			className: "prose max-w-none",
			children: [/* @__PURE__ */ jsx("h1", { children: page.title }), /* @__PURE__ */ jsx("div", { dangerouslySetInnerHTML: { __html: page.body_html } })]
		})]
	})] });
}
export { Page as default };
