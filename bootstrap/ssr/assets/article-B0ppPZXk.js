import { Link } from "@inertiajs/react";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/content/article.tsx
function Article({ article, seo, preview = false }) {
	return /* @__PURE__ */ jsxs(AppLayout, { children: [/* @__PURE__ */ jsx(SeoHead, { seo }), /* @__PURE__ */ jsxs("main", {
		className: "mx-auto max-w-3xl px-6 py-12",
		children: [
			preview && /* @__PURE__ */ jsxs("div", {
				className: "mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950",
				children: [/* @__PURE__ */ jsx("p", {
					className: "font-semibold",
					children: "Preview — not publicly published"
				}), /* @__PURE__ */ jsx(Link, {
					className: "mt-2 inline-block font-medium underline",
					href: `/admin/content/articles/${article.id}/edit`,
					children: "Return to editor"
				})]
			}),
			/* @__PURE__ */ jsxs("nav", {
				"aria-label": "Breadcrumb",
				className: "text-sm text-slate-500",
				children: [/* @__PURE__ */ jsx(Link, {
					href: "/blog",
					className: "hover:text-brand-secondary",
					children: "Blog"
				}), article.category && /* @__PURE__ */ jsxs(Fragment, { children: [
					" ",
					/* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						children: "/"
					}),
					" ",
					/* @__PURE__ */ jsx(Link, {
						href: `/blog/categories/${article.category.slug}`,
						className: "hover:text-brand-secondary",
						children: article.category.name
					})
				] })]
			}),
			article.featured_image_url && /* @__PURE__ */ jsx("img", {
				src: article.featured_image_url,
				alt: "",
				className: "mt-4 aspect-video w-full rounded-xl border object-cover"
			}),
			/* @__PURE__ */ jsxs("article", {
				className: "prose mt-4 max-w-none",
				children: [
					/* @__PURE__ */ jsx("h1", { children: article.title }),
					article.excerpt && /* @__PURE__ */ jsx("p", {
						className: "lead",
						children: article.excerpt
					}),
					article.author && /* @__PURE__ */ jsxs("p", {
						className: "text-sm text-slate-500",
						children: ["By ", article.author.name]
					}),
					/* @__PURE__ */ jsx("div", { dangerouslySetInnerHTML: { __html: article.body_html } })
				]
			})
		]
	})] });
}
export { Article as default };
