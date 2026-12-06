import { Head } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/seo-head.tsx
function SeoHead({ seo }) {
	return /* @__PURE__ */ jsxs(Head, {
		title: seo.title,
		children: [
			/* @__PURE__ */ jsx("meta", {
				name: "description",
				content: seo.description
			}),
			/* @__PURE__ */ jsx("meta", {
				name: "robots",
				content: seo.robots
			}),
			/* @__PURE__ */ jsx("link", {
				rel: "canonical",
				href: seo.canonical
			}),
			/* @__PURE__ */ jsx("meta", {
				property: "og:type",
				content: seo.openGraph.type
			}),
			/* @__PURE__ */ jsx("meta", {
				property: "og:site_name",
				content: seo.openGraph.siteName
			}),
			/* @__PURE__ */ jsx("meta", {
				property: "og:title",
				content: seo.openGraph.title
			}),
			/* @__PURE__ */ jsx("meta", {
				property: "og:description",
				content: seo.openGraph.description
			}),
			/* @__PURE__ */ jsx("meta", {
				property: "og:url",
				content: seo.openGraph.url
			}),
			seo.image && /* @__PURE__ */ jsx("meta", {
				property: "og:image",
				content: seo.image
			}),
			seo.publishedAt && /* @__PURE__ */ jsx("meta", {
				property: "article:published_time",
				content: seo.publishedAt
			}),
			seo.modifiedAt && /* @__PURE__ */ jsx("meta", {
				property: "article:modified_time",
				content: seo.modifiedAt
			}),
			/* @__PURE__ */ jsx("meta", {
				name: "twitter:card",
				content: seo.image ? "summary_large_image" : "summary"
			}),
			seo.jsonLd.map((data, index) => /* @__PURE__ */ jsx("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") }
			}, index))
		]
	});
}
export { SeoHead as t };
