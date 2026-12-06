import { Link } from "@inertiajs/react";
import { Y as FileText } from "./theme-toggle-BktovN-m.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/content/article-card.tsx
function ArticleCard({ article, subtitle }) {
	return /* @__PURE__ */ jsxs("article", {
		className: "group flex flex-col border bg-white p-2 transition duration-200 hover:border-slate-300 rounded-xl",
		children: [/* @__PURE__ */ jsx(Link, {
			href: `/blog/${article.slug}`,
			"aria-hidden": "true",
			tabIndex: -1,
			className: "block overflow-hidden rounded-xl bg-slate-100",
			children: article.featured_image_url ? /* @__PURE__ */ jsx("img", {
				src: article.featured_image_url,
				alt: "",
				loading: "lazy",
				className: "aspect-video w-full object-cover transition duration-300 rounded-xl"
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid aspect-video place-items-center bg-linear-to-br from-brand-primary to-brand-secondary text-white",
				children: /* @__PURE__ */ jsx(FileText, {
					"aria-hidden": "true",
					size: 38
				})
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex flex-1 flex-col px-0 pb-1 pt-4",
			children: [/* @__PURE__ */ jsx("p", {
				className: "text-xs font-bold uppercase text-brand-accent",
				children: subtitle ?? article.category?.name ?? article.excerpt ?? "PDF guide"
			}), /* @__PURE__ */ jsx("h2", {
				className: "text-lg font-semibold tracking-tight text-brand-heading",
				children: /* @__PURE__ */ jsx(Link, {
					href: `/blog/${article.slug}`,
					className: "hover:text-brand-secondary",
					children: article.title
				})
			})]
		})]
	});
}
export { ArticleCard as t };
