import { Form, Link, router } from "@inertiajs/react";
import { B as ExternalLink, K as FilePenLine, Kt as Pencil, V as Eye, Y as FileText, cn as Search, dt as Image, i as Archive, ln as Send } from "./theme-toggle-BktovN-m.js";
import { t as ActionIcon } from "./action-icon-KD2uD7bN.js";
import { t as AdminPageHeader } from "./admin-page-header-B_jxM0Tt.js";
import { t as StatusBadge } from "./status-badge-BdcXYOOs.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/content/articles.tsx
var statusTones = {
	published: "green",
	draft: "slate",
	scheduled: "amber",
	archived: "rose"
};
var paginationLabel = (label) => label.replace("&laquo;", "‹").replace("&raquo;", "›");
function EmptyState({ filtered }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "grid justify-items-center gap-3 px-5 py-14 text-center",
		children: [
			/* @__PURE__ */ jsx(FileText, {
				"aria-hidden": "true",
				size: 36,
				className: "text-slate-300"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "font-semibold text-slate-800",
				children: filtered ? "No articles match your filters." : "No articles yet."
			}),
			filtered ? /* @__PURE__ */ jsx(Link, {
				href: "/admin/content/articles",
				className: "text-sm font-semibold text-brand-ink underline-offset-4 hover:underline",
				children: "Reset filters"
			}) : /* @__PURE__ */ jsx(Link, {
				href: "/admin/content/articles/create",
				className: "text-sm font-semibold text-brand-ink underline-offset-4 hover:underline",
				children: "Create your first article"
			})
		]
	});
}
function Articles({ admin, articles, categories, filters, statuses }) {
	const filtered = filters.search !== "" || filters.category !== "all" || filters.status !== "all" || filters.sort !== "updated" || filters.perPage !== 20;
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Articles",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-4",
				children: [/* @__PURE__ */ jsx(AdminPageHeader, {
					title: "Articles",
					children: "Create and manage guides, tutorials, and educational content."
				}), /* @__PURE__ */ jsx(Button, {
					asChild: true,
					children: /* @__PURE__ */ jsx(Link, {
						href: "/admin/content/articles/create",
						children: "New article"
					})
				})]
			}),
			/* @__PURE__ */ jsxs(Form, {
				action: "/admin/content/articles",
				method: "get",
				className: "mt-6 grid gap-4 rounded-xl border bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_12rem_11rem_11rem_8rem_auto] xl:items-end",
				children: [
					/* @__PURE__ */ jsx(Field, {
						label: "Search articles",
						htmlFor: "article-search",
						children: /* @__PURE__ */ jsxs("span", {
							className: "relative",
							children: [/* @__PURE__ */ jsx(Search, {
								"aria-hidden": "true",
								size: 17,
								className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
							}), /* @__PURE__ */ jsx(Input, {
								id: "article-search",
								name: "search",
								type: "search",
								maxLength: 100,
								defaultValue: filters.search,
								placeholder: "Title or slug",
								className: "pl-10"
							})]
						})
					}),
					/* @__PURE__ */ jsx(SelectField, {
						label: "Category",
						name: "category",
						defaultValue: filters.category,
						options: [{
							value: "all",
							label: "All categories"
						}, ...categories.map((category) => ({
							value: String(category.id),
							label: category.name
						}))]
					}),
					/* @__PURE__ */ jsx(SelectField, {
						label: "Status",
						name: "status",
						defaultValue: filters.status,
						options: [{
							value: "all",
							label: "All statuses"
						}, ...statuses]
					}),
					/* @__PURE__ */ jsx(SelectField, {
						label: "Sort",
						name: "sort",
						defaultValue: filters.sort,
						options: [
							{
								value: "updated",
								label: "Recently updated"
							},
							{
								value: "oldest",
								label: "Oldest updated"
							},
							{
								value: "title",
								label: "Title A–Z"
							}
						]
					}),
					/* @__PURE__ */ jsx(SelectField, {
						label: "Per page",
						name: "per_page",
						defaultValue: String(filters.perPage),
						options: [
							10,
							20,
							50
						].map((value) => ({
							value: String(value),
							label: String(value)
						}))
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "submit",
							children: "Apply"
						}), filtered && /* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ jsx(Link, {
								href: "/admin/content/articles",
								children: "Reset"
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				"aria-labelledby": "articles-table-heading",
				className: "mt-6 overflow-hidden rounded-xl border bg-white",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							id: "articles-table-heading",
							className: "font-semibold text-brand-heading",
							children: "All articles"
						}), /* @__PURE__ */ jsxs("p", {
							className: "mt-1 text-sm text-slate-500",
							children: [
								articles.total,
								" ",
								articles.total === 1 ? "article" : "articles"
							]
						})] }), articles.total > 0 && /* @__PURE__ */ jsxs("p", {
							className: "text-sm text-slate-500",
							children: [
								"Showing ",
								articles.from,
								"–",
								articles.to
							]
						})]
					}),
					articles.data.length === 0 ? /* @__PURE__ */ jsx(EmptyState, { filtered }) : /* @__PURE__ */ jsx("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ jsxs("table", {
							className: "w-full min-w-[70rem] text-left text-sm",
							children: [/* @__PURE__ */ jsx("thead", {
								className: "bg-slate-50 text-xs uppercase tracking-wide text-slate-500",
								children: /* @__PURE__ */ jsxs("tr", { children: [
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3",
										children: "Image"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Title"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Category"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Status"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Published"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Updated"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3 text-right",
										children: "Actions"
									})
								] })
							}), /* @__PURE__ */ jsx("tbody", {
								className: "divide-y",
								children: articles.data.map((article) => /* @__PURE__ */ jsxs("tr", {
									className: "align-middle",
									children: [
										/* @__PURE__ */ jsx("td", {
											className: "px-5 py-3",
											children: article.featured_image_url ? /* @__PURE__ */ jsx("img", {
												src: article.featured_image_url,
												alt: "",
												loading: "lazy",
												className: "h-12 w-20 rounded-md border object-cover"
											}) : /* @__PURE__ */ jsx("span", {
												className: "grid h-12 w-20 place-items-center rounded-md border border-dashed bg-slate-50 text-slate-400",
												children: /* @__PURE__ */ jsx(Image, {
													"aria-hidden": "true",
													size: 18
												})
											})
										}),
										/* @__PURE__ */ jsxs("th", {
											scope: "row",
											className: "max-w-72 px-4 py-3",
											children: [/* @__PURE__ */ jsx(Link, {
												href: `/admin/content/articles/${article.id}/edit`,
												className: "block truncate font-semibold text-brand-strong hover:text-brand-ink",
												title: article.title,
												children: article.title
											}), /* @__PURE__ */ jsx("span", {
												className: "mt-0.5 block truncate font-mono text-xs text-slate-400",
												title: article.slug,
												children: article.slug
											})]
										}),
										/* @__PURE__ */ jsx("td", {
											className: "px-4 py-3",
											children: article.category ? /* @__PURE__ */ jsx(StatusBadge, {
												tone: "blue",
												children: article.category.name
											}) : /* @__PURE__ */ jsx(StatusBadge, {
												tone: "slate",
												children: "Uncategorized"
											})
										}),
										/* @__PURE__ */ jsx("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ jsx(StatusBadge, {
												tone: statusTones[article.status],
												children: article.status_label
											})
										}),
										/* @__PURE__ */ jsx("td", {
											className: "whitespace-nowrap px-4 py-3 text-slate-600",
											children: article.published_at_human
										}),
										/* @__PURE__ */ jsx("td", {
											className: "whitespace-nowrap px-4 py-3 text-slate-600",
											children: article.updated_at_human
										}),
										/* @__PURE__ */ jsx("td", {
											className: "px-5 py-3",
											children: /* @__PURE__ */ jsxs("div", {
												className: "flex flex-wrap justify-end gap-1",
												children: [
													/* @__PURE__ */ jsx(ActionIcon, {
														label: "Edit article",
														icon: Pencil,
														href: `/admin/content/articles/${article.id}/edit`
													}),
													/* @__PURE__ */ jsx(ActionIcon, {
														label: "Preview article",
														icon: Eye,
														href: `/admin/content/articles/${article.id}/preview`
													}),
													article.status === "published" && /* @__PURE__ */ jsx(ActionIcon, {
														label: "View live article",
														icon: ExternalLink,
														href: article.public_url,
														external: true
													}),
													article.status !== "published" && /* @__PURE__ */ jsx(ActionIcon, {
														label: "Publish now",
														icon: Send,
														onClick: () => router.post(`/admin/content/articles/${article.id}/publish`, {}, { preserveScroll: true })
													}),
													(article.status === "published" || article.status === "scheduled") && /* @__PURE__ */ jsx(ActionIcon, {
														label: "Move to draft",
														icon: FilePenLine,
														onClick: () => router.post(`/admin/content/articles/${article.id}/draft`, {}, { preserveScroll: true })
													}),
													article.status !== "archived" && /* @__PURE__ */ jsx(ActionIcon, {
														label: "Archive article",
														icon: Archive,
														tone: "danger",
														onClick: () => {
															if (window.confirm("Archive this article?")) router.post(`/admin/content/articles/${article.id}/archive`, {}, { preserveScroll: true });
														}
													})
												]
											})
										})
									]
								}, article.id))
							})]
						})
					}),
					articles.last_page > 1 && /* @__PURE__ */ jsxs("nav", {
						"aria-label": "Article pagination",
						className: "flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4",
						children: [/* @__PURE__ */ jsxs("p", {
							className: "text-sm text-slate-600",
							children: [
								"Page ",
								articles.current_page,
								" of ",
								articles.last_page
							]
						}), /* @__PURE__ */ jsx("div", {
							className: "flex flex-wrap gap-2",
							children: articles.links.map((link, index) => link.url ? /* @__PURE__ */ jsx(Link, {
								href: link.url,
								preserveScroll: true,
								"aria-current": link.active ? "page" : void 0,
								className: `grid min-h-10 min-w-10 place-items-center rounded-lg border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${link.active ? "border-brand-secondary bg-brand-secondary text-white" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`,
								children: paginationLabel(link.label)
							}, `${link.label}-${index}`) : /* @__PURE__ */ jsx("span", {
								"aria-disabled": "true",
								className: "grid min-h-10 min-w-10 place-items-center rounded-lg border border-slate-200 px-3 text-sm text-slate-400",
								children: paginationLabel(link.label)
							}, `${link.label}-${index}`))
						})]
					})
				]
			})
		]
	});
}
export { Articles as default };
