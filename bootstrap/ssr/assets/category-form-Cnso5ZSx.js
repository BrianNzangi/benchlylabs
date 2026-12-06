import { Form, Link } from "@inertiajs/react";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as Textarea } from "./textarea-N1re6MzM.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/content/category-form.tsx
function CategoryForm({ admin, category, mode }) {
	const edit = mode === "edit";
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: edit ? "Edit Article Category" : "Create Article Category",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-6 text-sm text-slate-500",
				children: [
					/* @__PURE__ */ jsx(Link, {
						href: "/admin/content/categories",
						children: "Admin / Categories"
					}),
					" / ",
					edit ? "Edit" : "Create"
				]
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "text-2xl font-bold",
				children: edit ? "Edit Article Category" : "Create Article Category"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 text-slate-600",
				children: "Organize related guides and tutorials on the public blog."
			}),
			/* @__PURE__ */ jsx(Form, {
				action: edit ? `/admin/content/categories/${category.id}` : "/admin/content/categories",
				method: edit ? "put" : "post",
				className: "mt-6 grid max-w-2xl gap-5 rounded-xl border bg-white p-6",
				children: ({ processing, errors }) => /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx(Field, {
						label: "Name",
						htmlFor: "category-name",
						error: errors.name,
						children: /* @__PURE__ */ jsx(Input, {
							id: "category-name",
							defaultValue: category?.name,
							name: "name",
							required: true,
							placeholder: "Name"
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: "Slug",
						htmlFor: "category-slug",
						error: errors.slug,
						children: /* @__PURE__ */ jsx(Input, {
							id: "category-slug",
							defaultValue: category?.slug,
							name: "slug",
							required: true,
							placeholder: "slug"
						})
					}),
					/* @__PURE__ */ jsx(Field, {
						label: "Description",
						htmlFor: "category-description",
						error: errors.description,
						children: /* @__PURE__ */ jsx(Textarea, {
							id: "category-description",
							defaultValue: category?.description,
							name: "description",
							placeholder: "Description"
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex gap-3",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "submit",
							disabled: processing,
							children: edit ? "Save Changes" : "Create Category"
						}), /* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ jsx(Link, {
								href: "/admin/content/categories",
								children: "Cancel"
							})
						})]
					})
				] })
			})
		]
	});
}
export { CategoryForm as default };
