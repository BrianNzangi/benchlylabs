import { Form, Link, router } from "@inertiajs/react";
import { B as ExternalLink, K as FilePenLine, Kt as Pencil, V as Eye, Y as FileText, cn as Search, i as Archive, ln as Send } from "./theme-toggle-BktovN-m.js";
import { t as ActionIcon } from "./action-icon-KD2uD7bN.js";
import { t as AdminPageHeader } from "./admin-page-header-B_jxM0Tt.js";
import { t as StatusBadge } from "./status-badge-BdcXYOOs.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/content/pages.tsx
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
				children: filtered ? "No pages match your filters." : "No pages yet."
			}),
			filtered ? /* @__PURE__ */ jsx(Link, {
				href: "/admin/content/pages",
				className: "text-sm font-semibold text-brand-ink underline-offset-4 hover:underline",
				children: "Reset filters"
			}) : /* @__PURE__ */ jsx(Link, {
				href: "/admin/content/pages/create",
				className: "text-sm font-semibold text-brand-ink underline-offset-4 hover:underline",
				children: "Create your first page"
			})
		]
	});
}
function Pages({ admin, pages, filters, statuses }) {
	const filtered = filters.search !== "" || filters.status !== "all" || filters.sort !== "updated" || filters.perPage !== 20;
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Pages",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-4",
				children: [/* @__PURE__ */ jsx(AdminPageHeader, {
					title: "Pages",
					children: "Manage standalone informational pages and permanent website content."
				}), /* @__PURE__ */ jsx(Button, {
					asChild: true,
					children: /* @__PURE__ */ jsx(Link, {
						href: "/admin/content/pages/create",
						children: "New page"
					})
				})]
			}),
			/* @__PURE__ */ jsxs(Form, {
				action: "/admin/content/pages",
				method: "get",
				className: "mt-6 grid gap-4 rounded-xl border bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_11rem_11rem_8rem_auto] xl:items-end",
				children: [
					/* @__PURE__ */ jsx(Field, {
						label: "Search pages",
						htmlFor: "page-search",
						children: /* @__PURE__ */ jsxs("span", {
							className: "relative",
							children: [/* @__PURE__ */ jsx(Search, {
								"aria-hidden": "true",
								size: 17,
								className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
							}), /* @__PURE__ */ jsx(Input, {
								id: "page-search",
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
								href: "/admin/content/pages",
								children: "Reset"
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				"aria-labelledby": "pages-table-heading",
				className: "mt-6 overflow-hidden rounded-xl border bg-white",
				children: [pages.data.length === 0 ? /* @__PURE__ */ jsx(EmptyState, { filtered }) : /* @__PURE__ */ jsx("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ jsxs("table", {
						className: "w-full min-w-4xl text-left text-sm",
						children: [/* @__PURE__ */ jsx("thead", {
							className: "bg-slate-50 text-xs uppercase tracking-wide text-slate-500",
							children: /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsx("th", {
									className: "px-5 py-3",
									children: "Title"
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
							children: pages.data.map((page) => /* @__PURE__ */ jsxs("tr", {
								className: "align-middle",
								children: [
									/* @__PURE__ */ jsxs("th", {
										scope: "row",
										className: "max-w-96 px-5 py-3",
										children: [/* @__PURE__ */ jsx(Link, {
											href: `/admin/content/pages/${page.id}/edit`,
											className: "block truncate font-semibold text-brand-strong hover:text-brand-ink",
											title: page.title,
											children: page.title
										}), /* @__PURE__ */ jsx("span", {
											className: "mt-0.5 block truncate font-mono text-xs text-slate-400",
											title: page.slug,
											children: page.slug
										})]
									}),
									/* @__PURE__ */ jsx("td", {
										className: "px-4 py-3",
										children: /* @__PURE__ */ jsx(StatusBadge, {
											tone: statusTones[page.status],
											children: page.status_label
										})
									}),
									/* @__PURE__ */ jsx("td", {
										className: "whitespace-nowrap px-4 py-3 text-slate-600",
										children: page.published_at_human
									}),
									/* @__PURE__ */ jsx("td", {
										className: "whitespace-nowrap px-4 py-3 text-slate-600",
										children: page.updated_at_human
									}),
									/* @__PURE__ */ jsx("td", {
										className: "px-5 py-3",
										children: /* @__PURE__ */ jsxs("div", {
											className: "flex flex-wrap justify-end gap-1",
											children: [
												/* @__PURE__ */ jsx(ActionIcon, {
													label: "Edit page",
													icon: Pencil,
													href: `/admin/content/pages/${page.id}/edit`
												}),
												/* @__PURE__ */ jsx(ActionIcon, {
													label: "Preview page",
													icon: Eye,
													href: `/admin/content/pages/${page.id}/preview`
												}),
												page.status === "published" && /* @__PURE__ */ jsx(ActionIcon, {
													label: "View live page",
													icon: ExternalLink,
													href: page.public_url,
													external: true
												}),
												page.status !== "published" && /* @__PURE__ */ jsx(ActionIcon, {
													label: "Publish now",
													icon: Send,
													onClick: () => router.post(`/admin/content/pages/${page.id}/publish`, {}, { preserveScroll: true })
												}),
												(page.status === "published" || page.status === "scheduled") && /* @__PURE__ */ jsx(ActionIcon, {
													label: "Move to draft",
													icon: FilePenLine,
													onClick: () => router.post(`/admin/content/pages/${page.id}/draft`, {}, { preserveScroll: true })
												}),
												page.status !== "archived" && /* @__PURE__ */ jsx(ActionIcon, {
													label: "Archive page",
													icon: Archive,
													tone: "danger",
													onClick: () => {
														if (window.confirm("Archive this page?")) router.post(`/admin/content/pages/${page.id}/archive`, {}, { preserveScroll: true });
													}
												})
											]
										})
									})
								]
							}, page.id))
						})]
					})
				}), pages.last_page > 1 && /* @__PURE__ */ jsxs("nav", {
					"aria-label": "Page pagination",
					className: "flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4",
					children: [/* @__PURE__ */ jsxs("p", {
						className: "text-sm text-slate-600",
						children: [
							"Page ",
							pages.current_page,
							" of ",
							pages.last_page
						]
					}), /* @__PURE__ */ jsx("div", {
						className: "flex flex-wrap gap-2",
						children: pages.links.map((link, index) => link.url ? /* @__PURE__ */ jsx(Link, {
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
				})]
			})
		]
	});
}
export { Pages as default };
