import { Link } from "@inertiajs/react";
import { c as ArrowRight } from "./theme-toggle-BktovN-m.js";
import { t as ArticleCard } from "./article-card-D23soW9j.js";
import { i as SiteContainer, t as AppLayout } from "./app-layout-G3mmskdT.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/content/blog.tsx
function Blog({ featured, categories, seo }) {
	const hasContent = featured.length > 0 || categories.length > 0;
	return /* @__PURE__ */ jsxs(AppLayout, { children: [/* @__PURE__ */ jsx(SeoHead, { seo }), /* @__PURE__ */ jsxs(SiteContainer, {
		className: "py-12",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col-reverse items-start gap-8 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "max-w-2xl",
					children: [/* @__PURE__ */ jsx("h1", {
						className: "text-4xl font-bold tracking-tight",
						children: "PDF guides and tutorials"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-3 text-lg text-slate-600",
						children: "Practical explanations for common PDF tasks, from merging and compressing to converting and securing documents."
					})]
				}), /* @__PURE__ */ jsx("img", {
					src: "/images/blog-image.png",
					alt: "",
					"aria-hidden": "true",
					className: "w-40 shrink-0 self-center sm:w-40 lg:w-52"
				})]
			}),
			!hasContent && /* @__PURE__ */ jsxs("p", {
				className: "mt-10 rounded-xl border bg-white p-5 text-slate-600",
				children: [
					"New guides are being prepared. In the meantime, browse the ",
					/* @__PURE__ */ jsx(Link, {
						href: "/pdf",
						className: "font-semibold text-brand-secondary",
						children: "PDF tools"
					}),
					"."
				]
			}),
			featured.length > 0 && /* @__PURE__ */ jsxs("section", {
				"aria-labelledby": "featured-guides-heading",
				className: "mt-10",
				children: [/* @__PURE__ */ jsx("div", {
					className: "pb-2",
					children: /* @__PURE__ */ jsx("h2", {
						id: "featured-guides-heading",
						className: "text-2xl font-bold tracking-tight text-brand-heading",
						children: "Featured guides"
					})
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
					children: featured.map((article) => /* @__PURE__ */ jsx(ArticleCard, { article }, article.id))
				})]
			}),
			categories.map((category) => /* @__PURE__ */ jsxs("section", {
				"aria-labelledby": `category-${category.slug}-heading`,
				className: "mt-12",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-end justify-between gap-3 pb-2",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						id: `category-${category.slug}-heading`,
						className: "text-2xl font-bold tracking-tight text-brand-heading",
						children: category.name
					}), category.description && /* @__PURE__ */ jsx("p", {
						className: "mt-1 max-w-2xl text-sm text-slate-600",
						children: category.description
					})] }), /* @__PURE__ */ jsxs(Link, {
						href: `/blog/categories/${category.slug}`,
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-brand-secondary hover:text-brand-primary",
						children: [
							"All articles (",
							category.public_articles_count,
							")",
							/* @__PURE__ */ jsx(ArrowRight, {
								"aria-hidden": "true",
								size: 16
							})
						]
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
					children: category.articles.map((article) => /* @__PURE__ */ jsx(ArticleCard, {
						article,
						subtitle: category.name
					}, article.id))
				})]
			}, category.slug))
		]
	})] });
}
export { Blog as default };
