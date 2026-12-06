import { Link } from "@inertiajs/react";
import { t as ArticleCard } from "./article-card-D23soW9j.js";
import { i as SiteContainer, t as AppLayout } from "./app-layout-G3mmskdT.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/content/category.tsx
function Category({ category, articles, seo }) {
	return /* @__PURE__ */ jsxs(AppLayout, { children: [/* @__PURE__ */ jsx(SeoHead, { seo }), /* @__PURE__ */ jsxs(SiteContainer, {
		className: "py-12",
		children: [
			/* @__PURE__ */ jsxs("nav", {
				"aria-label": "Breadcrumb",
				className: "text-sm text-slate-500",
				children: [
					/* @__PURE__ */ jsx(Link, {
						href: "/blog",
						className: "hover:text-brand-secondary",
						children: "Blog"
					}),
					" ",
					/* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						children: "/"
					}),
					" ",
					/* @__PURE__ */ jsx("span", {
						"aria-current": "page",
						children: category.name
					})
				]
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "mt-4 text-4xl font-bold tracking-tight",
				children: category.name
			}),
			category.description && /* @__PURE__ */ jsx("p", {
				className: "mt-3 max-w-2xl text-lg text-slate-600",
				children: category.description
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
				children: articles.data.map((article) => /* @__PURE__ */ jsx(ArticleCard, {
					article,
					subtitle: category.name
				}, article.id))
			}),
			(articles.prev_page_url || articles.next_page_url) && /* @__PURE__ */ jsxs("nav", {
				"aria-label": "Category pages",
				className: "mt-10 flex justify-between gap-4 text-sm font-semibold",
				children: [articles.prev_page_url ? /* @__PURE__ */ jsx(Link, {
					href: articles.prev_page_url,
					className: "text-brand-secondary",
					children: "Newer guides"
				}) : /* @__PURE__ */ jsx("span", {}), articles.next_page_url && /* @__PURE__ */ jsx(Link, {
					href: articles.next_page_url,
					className: "text-brand-secondary",
					children: "Older guides"
				})]
			})
		]
	})] });
}
export { Category as default };
