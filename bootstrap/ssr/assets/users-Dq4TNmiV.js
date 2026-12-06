import { Form, Link } from "@inertiajs/react";
import { cn as Search, kn as UserRound } from "./theme-toggle-BktovN-m.js";
import { t as AdminPageHeader } from "./admin-page-header-B_jxM0Tt.js";
import { t as StatusBadge } from "./status-badge-BdcXYOOs.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/users/index.tsx
var displayDate = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
var paginationLabel = (label) => label.replace("&laquo;", "‹").replace("&raquo;", "›");
function UsersIndex({ admin, users, filters }) {
	const filtered = filters.search !== "" || filters.verification !== "all" || filters.plan !== "all" || filters.sort !== "newest";
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Users",
		children: [
			/* @__PURE__ */ jsx(AdminPageHeader, {
				title: "Users",
				children: "Manage registered accounts, review verification status, and control administrative Pro access."
			}),
			/* @__PURE__ */ jsxs(Form, {
				action: "/admin/users",
				method: "get",
				className: "mt-6 grid gap-4 rounded-xl border bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_12rem_10rem_10rem_auto] xl:items-end",
				children: [
					/* @__PURE__ */ jsx(Field, {
						label: "Search users",
						htmlFor: "users-search",
						children: /* @__PURE__ */ jsxs("span", {
							className: "relative",
							children: [/* @__PURE__ */ jsx(Search, {
								"aria-hidden": "true",
								size: 17,
								className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
							}), /* @__PURE__ */ jsx(Input, {
								id: "users-search",
								name: "search",
								type: "search",
								maxLength: 100,
								defaultValue: filters.search,
								placeholder: "Name or email",
								className: "pl-10"
							})]
						})
					}),
					/* @__PURE__ */ jsx(SelectField, {
						label: "Verification",
						name: "verification",
						defaultValue: filters.verification,
						options: [
							{
								value: "all",
								label: "All"
							},
							{
								value: "verified",
								label: "Verified"
							},
							{
								value: "unverified",
								label: "Unverified"
							}
						]
					}),
					/* @__PURE__ */ jsx(SelectField, {
						label: "Plan",
						name: "plan",
						defaultValue: filters.plan,
						options: [
							{
								value: "all",
								label: "All"
							},
							{
								value: "free",
								label: "Free"
							},
							{
								value: "pro",
								label: "Pro"
							}
						]
					}),
					/* @__PURE__ */ jsx(SelectField, {
						label: "Registration",
						name: "sort",
						defaultValue: filters.sort,
						options: [{
							value: "newest",
							label: "Newest first"
						}, {
							value: "oldest",
							label: "Oldest first"
						}]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "submit",
							children: "Apply filters"
						}), filtered && /* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ jsx(Link, {
								href: "/admin/users",
								children: "Reset"
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				"aria-labelledby": "users-table-heading",
				className: "mt-6 overflow-hidden rounded-xl border bg-white",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							id: "users-table-heading",
							className: "font-semibold text-brand-heading",
							children: "Registered accounts"
						}), /* @__PURE__ */ jsxs("p", {
							className: "mt-1 text-sm text-slate-500",
							children: [
								users.total,
								" ",
								users.total === 1 ? "user" : "users"
							]
						})] }), users.total > 0 && /* @__PURE__ */ jsxs("p", {
							className: "text-sm text-slate-500",
							children: [
								"Showing ",
								users.from,
								"–",
								users.to
							]
						})]
					}),
					users.data.length === 0 ? /* @__PURE__ */ jsxs("div", {
						className: "grid justify-items-center gap-3 px-5 py-14 text-center",
						children: [
							/* @__PURE__ */ jsx(UserRound, {
								"aria-hidden": "true",
								size: 36,
								className: "text-slate-300"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "font-semibold text-slate-800",
								children: filtered ? "No users match your filters." : "No registered users yet."
							}),
							filtered && /* @__PURE__ */ jsx(Link, {
								href: "/admin/users",
								className: "text-sm font-semibold text-brand-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
								children: "Reset filters"
							})
						]
					}) : /* @__PURE__ */ jsx("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ jsxs("table", {
							className: "w-full min-w-[54rem] text-left text-sm",
							children: [/* @__PURE__ */ jsx("thead", {
								className: "bg-slate-50 text-xs uppercase tracking-wide text-slate-500",
								children: /* @__PURE__ */ jsxs("tr", { children: [
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3",
										children: "User"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Email"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Verification"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Plan"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Registered"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3 text-right",
										children: "Actions"
									})
								] })
							}), /* @__PURE__ */ jsx("tbody", {
								className: "divide-y",
								children: users.data.map((user) => /* @__PURE__ */ jsxs("tr", {
									className: "align-middle",
									children: [
										/* @__PURE__ */ jsxs("th", {
											scope: "row",
											className: "max-w-64 px-5 py-4",
											children: [/* @__PURE__ */ jsx("span", {
												className: "block truncate font-semibold text-brand-strong",
												title: user.name,
												children: user.name
											}), user.isAdmin && /* @__PURE__ */ jsx("span", {
												className: "mt-1 block text-xs font-medium text-brand-ink",
												children: "Administrator"
											})]
										}),
										/* @__PURE__ */ jsx("td", {
											className: "max-w-72 px-4 py-4",
											children: /* @__PURE__ */ jsx("span", {
												className: "block truncate text-slate-600",
												title: user.email,
												children: user.email
											})
										}),
										/* @__PURE__ */ jsx("td", {
											className: "px-4 py-4",
											children: user.emailVerified ? /* @__PURE__ */ jsx(StatusBadge, {
												tone: "green",
												children: "Verified"
											}) : /* @__PURE__ */ jsx(StatusBadge, {
												tone: "amber",
												children: "Unverified"
											})
										}),
										/* @__PURE__ */ jsx("td", {
											className: "px-4 py-4",
											children: user.effectivePlan === "pro" ? /* @__PURE__ */ jsx(StatusBadge, {
												tone: "blue",
												children: "Pro"
											}) : /* @__PURE__ */ jsx(StatusBadge, {
												tone: "slate",
												children: "Free"
											})
										}),
										/* @__PURE__ */ jsx("td", {
											className: "whitespace-nowrap px-4 py-4 text-slate-600",
											children: user.createdAt ? displayDate.format(new Date(user.createdAt)) : "Unavailable"
										}),
										/* @__PURE__ */ jsx("td", {
											className: "px-5 py-4 text-right",
											children: /* @__PURE__ */ jsx(Link, {
												href: `/admin/users/${user.id}`,
												"aria-label": `View user ${user.name}`,
												className: "inline-flex min-h-10 items-center rounded-lg px-3 font-semibold text-brand-ink hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
												children: "View user"
											})
										})
									]
								}, user.id))
							})]
						})
					}),
					users.last_page > 1 && /* @__PURE__ */ jsxs("nav", {
						"aria-label": "User pagination",
						className: "flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4",
						children: [/* @__PURE__ */ jsxs("p", {
							className: "text-sm text-slate-600",
							children: [
								"Page ",
								users.current_page,
								" of ",
								users.last_page
							]
						}), /* @__PURE__ */ jsx("div", {
							className: "flex flex-wrap gap-2",
							children: users.links.map((link, index) => link.url ? /* @__PURE__ */ jsx(Link, {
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
export { UsersIndex as default };
