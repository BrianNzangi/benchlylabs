import { Link } from "@inertiajs/react";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/content/categories.tsx
function Categories({ admin, categories }) {
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Categories",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "text-2xl font-bold",
				children: "Article Categories"
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-2 text-slate-600",
				children: "Organize articles into topics so visitors can discover related guides."
			})] }), /* @__PURE__ */ jsx(Button, {
				asChild: true,
				children: /* @__PURE__ */ jsx(Link, {
					href: "/admin/content/categories/create",
					children: "New Category"
				})
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "mt-6 rounded-xl border bg-white",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-3 border-b px-4 py-3 text-xs font-semibold uppercase text-slate-500",
				children: [
					/* @__PURE__ */ jsx("span", { children: "Name" }),
					/* @__PURE__ */ jsx("span", { children: "Slug" }),
					/* @__PURE__ */ jsx("span", { children: "Articles" })
				]
			}), categories.length === 0 ? /* @__PURE__ */ jsxs("div", {
				className: "px-4 py-10 text-center text-sm text-slate-500",
				children: ["No article categories yet. ", /* @__PURE__ */ jsx(Link, {
					className: "text-brand-ink",
					href: "/admin/content/categories/create",
					children: "Create a category."
				})]
			}) : categories.map((category) => /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-3 border-b px-4 py-3",
				children: [
					/* @__PURE__ */ jsx(Link, {
						href: `/admin/content/categories/${category.id}/edit`,
						children: category.name
					}),
					/* @__PURE__ */ jsx("span", { children: category.slug }),
					/* @__PURE__ */ jsx("span", { children: category.articles_count })
				]
			}, category.id))]
		})]
	});
}
export { Categories as default };
