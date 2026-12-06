import { Head, Link } from "@inertiajs/react";
import { J as FileQuestion, Mn as Wrench, fn as ShieldAlert, un as ServerCrash, ut as Home } from "./theme-toggle-BktovN-m.js";
import { i as SiteContainer, t as AppLayout } from "./app-layout-G3mmskdT.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/error.tsx
var errors = {
	403: {
		title: "Access denied",
		description: "You do not have permission to view this page.",
		icon: ShieldAlert
	},
	404: {
		title: "Page not found",
		description: "The page you are looking for does not exist, may have been unpublished, or the address might be wrong.",
		icon: FileQuestion
	},
	500: {
		title: "Something went wrong",
		description: "An unexpected error interrupted this page. Please try again in a moment.",
		icon: ServerCrash
	},
	503: {
		title: "Temporarily unavailable",
		description: "The site is briefly unavailable while we perform maintenance. Please check back soon.",
		icon: Wrench
	}
};
function ErrorPage({ status }) {
	const error = errors[status] ?? errors[404];
	const Icon = error.icon;
	return /* @__PURE__ */ jsxs(AppLayout, { children: [/* @__PURE__ */ jsx(Head, {
		title: `${status} ${error.title} | Benchly Labs`,
		children: /* @__PURE__ */ jsx("meta", {
			name: "robots",
			content: "noindex, nofollow"
		})
	}), /* @__PURE__ */ jsx(SiteContainer, {
		className: "grid min-h-[60vh] place-items-center py-16",
		children: /* @__PURE__ */ jsxs("div", {
			className: "max-w-xl text-center",
			children: [
				/* @__PURE__ */ jsxs("p", {
					className: "font-mono text-sm font-semibold uppercase tracking-[0.2em] text-brand-secondary",
					children: ["Error ", status]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mx-auto mt-6 grid size-16 place-items-center rounded-2xl bg-brand-secondary/10 text-brand-secondary",
					children: /* @__PURE__ */ jsx(Icon, {
						"aria-hidden": "true",
						size: 30
					})
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "mt-6 text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl",
					children: error.title
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-4 text-base leading-7 text-slate-600",
					children: error.description
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-8 flex flex-wrap justify-center gap-3",
					children: [/* @__PURE__ */ jsx(Button, {
						asChild: true,
						children: /* @__PURE__ */ jsxs(Link, {
							href: "/",
							children: [/* @__PURE__ */ jsx(Home, {
								"aria-hidden": "true",
								size: 17
							}), "Back to home"]
						})
					}), /* @__PURE__ */ jsx(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ jsxs(Link, {
							href: "/pdf",
							children: [/* @__PURE__ */ jsx(Wrench, {
								"aria-hidden": "true",
								size: 17
							}), "Browse PDF tools"]
						})
					})]
				})
			]
		})
	})] });
}
export { ErrorPage as default };
