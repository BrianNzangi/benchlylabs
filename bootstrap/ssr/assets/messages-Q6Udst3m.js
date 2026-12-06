import { Link, router } from "@inertiajs/react";
import { useState } from "react";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/messages/index.tsx
var statusLabels = {
	new: "New",
	read: "Read",
	replied: "Replied",
	archived: "Archived"
};
var statusStyles = {
	new: "bg-brand-soft text-brand-ink",
	read: "bg-slate-100 text-slate-600",
	replied: "bg-emerald-50 text-emerald-800",
	archived: "bg-amber-50 text-amber-800"
};
var dateTime = new Intl.DateTimeFormat("en", {
	dateStyle: "medium",
	timeStyle: "short"
});
function MessagesIndex({ admin, messages, filters, counts }) {
	const [query, setQuery] = useState(filters.q);
	const applyStatus = (value) => {
		router.get("/admin/messages", {
			status: value === "all" ? "" : value,
			q: query.trim()
		}, {
			preserveState: true,
			preserveScroll: true,
			replace: true
		});
	};
	const search = (event) => {
		event.preventDefault();
		router.get("/admin/messages", {
			status: filters.status,
			q: query.trim()
		}, {
			preserveState: true,
			preserveScroll: true,
			replace: true
		});
	};
	const hasFilters = filters.status !== "" || filters.q !== "";
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Messages",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap items-start justify-between gap-4",
				children: /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "text-2xl font-bold text-brand-heading",
					children: "Messages"
				}), /* @__PURE__ */ jsxs("p", {
					className: "mt-1 text-sm text-slate-600",
					children: [counts.new > 0 ? `${counts.new} unread ${counts.new === 1 ? "message" : "messages"}.` : "No unread messages.", " Replies are sent from your own mail client."]
				})] })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 flex flex-col gap-4 rounded-xl border bg-white p-4 lg:flex-row lg:items-end",
				children: [/* @__PURE__ */ jsxs("form", {
					onSubmit: search,
					className: "flex min-w-0 flex-1 items-end gap-2",
					children: [
						/* @__PURE__ */ jsx("label", {
							htmlFor: "message-search",
							className: "sr-only",
							children: "Search messages"
						}),
						/* @__PURE__ */ jsx(Input, {
							id: "message-search",
							type: "search",
							value: query,
							onChange: (event) => setQuery(event.target.value),
							placeholder: "Search by name, email, or subject"
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							variant: "outline",
							children: "Search"
						})
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "w-full shrink-0 lg:w-56",
					children: /* @__PURE__ */ jsx(SelectField, {
						id: "message-status",
						label: "Status",
						value: filters.status || "all",
						onValueChange: applyStatus,
						options: [
							{
								value: "all",
								label: "All messages"
							},
							{
								value: "new",
								label: "New"
							},
							{
								value: "read",
								label: "Read"
							},
							{
								value: "replied",
								label: "Replied"
							},
							{
								value: "archived",
								label: "Archived"
							}
						]
					})
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-6 overflow-x-auto rounded-xl border bg-white",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full min-w-[46rem] text-left text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Submitter"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Subject"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Status"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Received"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3 text-right",
								children: "Actions"
							})
						] })
					}), /* @__PURE__ */ jsxs("tbody", { children: [messages.data.length === 0 && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
						colSpan: 5,
						className: "px-4 py-10 text-center text-slate-500",
						children: hasFilters ? /* @__PURE__ */ jsxs(Fragment$1, { children: ["No messages match these filters. ", /* @__PURE__ */ jsx(Link, {
							href: "/admin/messages",
							className: "font-semibold text-[var(--link)] underline underline-offset-2",
							children: "Clear filters"
						})] }) : "No messages yet. Messages sent through the contact form will appear here."
					}) }), messages.data.map((message) => {
						const status = statusLabels[message.status] ?? message.status;
						return /* @__PURE__ */ jsxs("tr", {
							className: "border-b last:border-0",
							children: [
								/* @__PURE__ */ jsxs("td", {
									className: "px-4 py-3",
									children: [/* @__PURE__ */ jsx(Link, {
										href: `/admin/messages/${message.id}`,
										className: "font-semibold text-brand-strong hover:text-brand-ink",
										children: message.name
									}), /* @__PURE__ */ jsx("p", {
										className: "mt-0.5 truncate text-xs text-slate-500",
										children: message.email
									})]
								}),
								/* @__PURE__ */ jsx("td", {
									className: "max-w-xs px-4 py-3",
									children: /* @__PURE__ */ jsx(Link, {
										href: `/admin/messages/${message.id}`,
										className: "block truncate text-slate-700 hover:text-brand-ink",
										children: message.subject
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3",
									children: /* @__PURE__ */ jsx("span", {
										className: `inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[message.status] ?? "bg-slate-100 text-slate-600"}`,
										children: status
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 text-slate-600",
									children: message.created_at ? dateTime.format(new Date(message.created_at)) : "—"
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 text-right",
									children: /* @__PURE__ */ jsx(Button, {
										asChild: true,
										variant: "outline",
										size: "sm",
										children: /* @__PURE__ */ jsx(Link, {
											href: `/admin/messages/${message.id}`,
											children: "View"
										})
									})
								})
							]
						}, message.id);
					})] })]
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600",
				children: [/* @__PURE__ */ jsx("p", { children: messages.total === 0 ? "No messages" : `Showing ${messages.from ?? 0}–${messages.to ?? 0} of ${messages.total}` }), /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-1",
					children: messages.links.map((link, index) => link.url ? /* @__PURE__ */ jsx(Link, {
						href: link.url,
						preserveScroll: true,
						className: `rounded-lg border px-3 py-1.5 ${link.active ? "border-brand-secondary bg-brand-secondary text-white" : "bg-white text-slate-700 hover:bg-slate-50"}`,
						dangerouslySetInnerHTML: { __html: link.label }
					}, `${link.label}-${index}`) : /* @__PURE__ */ jsx("span", {
						className: "rounded-lg border px-3 py-1.5 text-slate-400",
						dangerouslySetInnerHTML: { __html: link.label }
					}, `${link.label}-${index}`))
				})]
			})
		]
	});
}
export { MessagesIndex as default };
