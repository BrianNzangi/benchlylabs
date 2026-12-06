import { Link, router } from "@inertiajs/react";
import { Pt as Mail, S as CheckCheck, i as Archive, s as ArrowLeft, wn as Trash2 } from "./theme-toggle-BktovN-m.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/messages/show.tsx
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
var formatDate = (value) => value ? dateTime.format(new Date(value)) : null;
function MessageShow({ admin, message }) {
	const status = statusLabels[message.status] ?? message.status;
	const mailto = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;
	const act = (action) => {
		router.post(`/admin/messages/${message.id}/${action}`, {}, { preserveScroll: true });
	};
	const remove = () => {
		if (confirm(`Delete the message from ${message.name}? This cannot be undone.`)) router.delete(`/admin/messages/${message.id}`);
	};
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Message",
		children: [
			/* @__PURE__ */ jsxs(Link, {
				href: "/admin/messages",
				className: "inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-strong",
				children: [/* @__PURE__ */ jsx(ArrowLeft, {
					"aria-hidden": "true",
					size: 16
				}), "All messages"]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4 flex flex-wrap items-start justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-2xl font-bold text-brand-heading",
								children: message.subject
							}), /* @__PURE__ */ jsx("span", {
								className: `inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[message.status] ?? "bg-slate-100 text-slate-600"}`,
								children: status
							})]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-1 text-sm text-slate-600",
							children: [
								"From ",
								/* @__PURE__ */ jsx("span", {
									className: "font-semibold text-slate-800",
									children: message.name
								}),
								" · ",
								/* @__PURE__ */ jsx("a", {
									href: `mailto:${message.email}`,
									className: "text-[var(--link)] hover:underline",
									children: message.email
								})
							]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-1 text-xs text-slate-500",
							children: [
								"Received ",
								formatDate(message.created_at) ?? "—",
								message.read_at ? ` · Read ${formatDate(message.read_at)}` : "",
								message.replied_at ? ` · Replied ${formatDate(message.replied_at)}` : ""
							]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ jsx(Button, {
							asChild: true,
							children: /* @__PURE__ */ jsxs("a", {
								href: mailto,
								children: [/* @__PURE__ */ jsx(Mail, {
									"aria-hidden": "true",
									size: 16
								}), "Reply"]
							})
						}),
						message.status === "new" ? /* @__PURE__ */ jsx(Button, {
							variant: "outline",
							onClick: () => act("read"),
							children: "Mark read"
						}) : /* @__PURE__ */ jsx(Button, {
							variant: "outline",
							onClick: () => act("unread"),
							children: "Mark unread"
						}),
						/* @__PURE__ */ jsxs(Button, {
							variant: "outline",
							onClick: () => act("replied"),
							disabled: message.status === "replied",
							children: [/* @__PURE__ */ jsx(CheckCheck, {
								"aria-hidden": "true",
								size: 16
							}), "Mark replied"]
						}),
						/* @__PURE__ */ jsxs(Button, {
							variant: "outline",
							onClick: () => act("archive"),
							disabled: message.status === "archived",
							children: [/* @__PURE__ */ jsx(Archive, {
								"aria-hidden": "true",
								size: 16
							}), "Archive"]
						}),
						/* @__PURE__ */ jsxs(Button, {
							variant: "outline",
							onClick: remove,
							children: [/* @__PURE__ */ jsx(Trash2, {
								"aria-hidden": "true",
								size: 16
							}), "Delete"]
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				"aria-labelledby": "message-body-heading",
				className: "mt-6 rounded-xl border bg-white p-5 sm:p-6",
				children: [/* @__PURE__ */ jsx("h2", {
					id: "message-body-heading",
					className: "text-sm font-semibold uppercase tracking-wide text-slate-500",
					children: "Message"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-3 whitespace-pre-line break-words text-sm leading-7 text-slate-700",
					children: message.message
				})]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-4 text-xs leading-5 text-slate-500",
				children: "Reply opens your own mail client with the submitter address and a prefilled subject. Replying from the admin panel is not automated in this version. This message contains no visitor IP address or user agent."
			})
		]
	});
}
export { MessageShow as default };
