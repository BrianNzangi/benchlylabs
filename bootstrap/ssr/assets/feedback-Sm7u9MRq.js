import { Link, router } from "@inertiajs/react";
import { _n as Star } from "./theme-toggle-BktovN-m.js";
import { useState } from "react";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/feedback/index.tsx
var dateTime = new Intl.DateTimeFormat("en", {
	dateStyle: "medium",
	timeStyle: "short"
});
function FeedbackIndex({ admin, feedback, tools, filters, summary }) {
	const [query, setQuery] = useState(filters.q);
	const applyFilters = (next) => {
		router.get("/admin/feedback", {
			tool: next.tool ?? filters.tool,
			rating: String(next.rating ?? filters.rating),
			q: next.q ?? query.trim()
		}, {
			preserveState: true,
			preserveScroll: true,
			replace: true
		});
	};
	const search = (event) => {
		event.preventDefault();
		applyFilters({ q: query.trim() });
	};
	const destroy = (item) => {
		if (!window.confirm(`Remove this ${item.rating}-star feedback?`)) return;
		router.delete(`/admin/feedback/${item.id}`, { preserveScroll: true });
	};
	const hasFilters = filters.tool !== "" || filters.rating !== "" || filters.q !== "";
	const toolLabels = Object.fromEntries(tools.map((tool) => [tool.value, tool.label]));
	const positive = (summary.distribution["4"] ?? 0) + (summary.distribution["5"] ?? 0);
	const positiveShare = summary.total > 0 ? Math.round(positive / summary.total * 100) : 0;
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Feedback",
		children: [
			/* @__PURE__ */ jsx("h1", {
				className: "text-2xl font-bold text-brand-heading",
				children: "Feedback"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1 text-sm text-slate-600",
				children: "Ratings and comments submitted from completed PDF tools. Comments are optional."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ jsxs("section", {
						className: "rounded-xl border bg-white p-5",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
							children: "Total responses"
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-2xl font-bold text-brand-strong",
							children: summary.total
						})]
					}),
					/* @__PURE__ */ jsxs("section", {
						className: "rounded-xl border bg-white p-5",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
							children: "Average rating"
						}), /* @__PURE__ */ jsxs("p", {
							className: "mt-1 flex items-center gap-2 text-2xl font-bold text-brand-strong",
							children: [summary.average.toFixed(1), /* @__PURE__ */ jsx(Star, {
								"aria-hidden": "true",
								size: 18,
								className: "fill-brand-accent text-brand-accent"
							})]
						})]
					}),
					/* @__PURE__ */ jsxs("section", {
						className: "rounded-xl border bg-white p-5",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
							children: "4 or 5 stars"
						}), /* @__PURE__ */ jsxs("p", {
							className: "mt-1 text-2xl font-bold text-brand-strong",
							children: [positiveShare, "%"]
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 flex flex-col gap-4 rounded-xl border bg-white p-4 lg:flex-row lg:items-end",
				children: [
					/* @__PURE__ */ jsxs("form", {
						onSubmit: search,
						className: "flex min-w-0 flex-1 items-end gap-2",
						children: [
							/* @__PURE__ */ jsx("label", {
								htmlFor: "feedback-search",
								className: "sr-only",
								children: "Search comments"
							}),
							/* @__PURE__ */ jsx(Input, {
								id: "feedback-search",
								type: "search",
								value: query,
								onChange: (event) => setQuery(event.target.value),
								placeholder: "Search comments"
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "submit",
								variant: "outline",
								children: "Search"
							})
						]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "w-full shrink-0 lg:w-56",
						children: /* @__PURE__ */ jsx(SelectField, {
							id: "feedback-tool",
							label: "Tool",
							value: filters.tool || "all",
							onValueChange: (value) => applyFilters({ tool: value === "all" ? "" : value }),
							options: [{
								value: "all",
								label: "All tools"
							}, ...tools]
						})
					}),
					/* @__PURE__ */ jsx("div", {
						className: "w-full shrink-0 lg:w-44",
						children: /* @__PURE__ */ jsx(SelectField, {
							id: "feedback-rating",
							label: "Rating",
							value: filters.rating === "" ? "all" : String(filters.rating),
							onValueChange: (value) => applyFilters({ rating: value === "all" ? "" : Number(value) }),
							options: [{
								value: "all",
								label: "All ratings"
							}, ...[
								"5",
								"4",
								"3",
								"2",
								"1"
							].map((value) => ({
								value,
								label: `${value} stars`
							}))]
						})
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-6 overflow-x-auto rounded-xl border bg-white",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full min-w-[48rem] text-left text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Tool"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Rating"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Comment"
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
					}), /* @__PURE__ */ jsxs("tbody", { children: [feedback.data.length === 0 && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
						colSpan: 5,
						className: "px-4 py-10 text-center text-slate-500",
						children: hasFilters ? /* @__PURE__ */ jsxs(Fragment$1, { children: ["No feedback matches these filters. ", /* @__PURE__ */ jsx(Link, {
							href: "/admin/feedback",
							className: "font-semibold text-[var(--link)] underline underline-offset-2",
							children: "Clear filters"
						})] }) : "No feedback yet. Ratings submitted from completed tools will appear here."
					}) }), feedback.data.map((item) => /* @__PURE__ */ jsxs("tr", {
						className: "border-b last:border-0",
						children: [
							/* @__PURE__ */ jsxs("td", {
								className: "px-4 py-3",
								children: [/* @__PURE__ */ jsx("span", {
									className: "font-semibold text-brand-strong",
									children: toolLabels[item.tool] ?? item.tool
								}), /* @__PURE__ */ jsx("p", {
									className: "mt-0.5 text-xs text-slate-500",
									children: item.tool
								})]
							}),
							/* @__PURE__ */ jsx("td", {
								className: "px-4 py-3",
								children: /* @__PURE__ */ jsx("span", {
									className: "inline-flex items-center gap-0.5",
									"aria-label": `${item.rating} out of 5 stars`,
									children: [
										1,
										2,
										3,
										4,
										5
									].map((value) => /* @__PURE__ */ jsx(Star, {
										"aria-hidden": "true",
										size: 14,
										className: value <= item.rating ? "fill-brand-accent text-brand-accent" : "text-slate-300"
									}, value))
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "max-w-md px-4 py-3 text-slate-700",
								children: item.comment ? /* @__PURE__ */ jsx("span", {
									className: "break-words",
									children: item.comment
								}) : /* @__PURE__ */ jsx("span", {
									className: "text-slate-400",
									children: "No comment"
								})
							}),
							/* @__PURE__ */ jsx("td", {
								className: "whitespace-nowrap px-4 py-3 text-slate-600",
								children: item.created_at ? dateTime.format(new Date(item.created_at)) : "—"
							}),
							/* @__PURE__ */ jsx("td", {
								className: "px-4 py-3 text-right",
								children: /* @__PURE__ */ jsx(Button, {
									type: "button",
									variant: "outline",
									size: "sm",
									onClick: () => destroy(item),
									children: "Remove"
								})
							})
						]
					}, item.id))] })]
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600",
				children: [/* @__PURE__ */ jsx("p", { children: feedback.total === 0 ? "No feedback" : `Showing ${feedback.from ?? 0}–${feedback.to ?? 0} of ${feedback.total}` }), /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-1",
					children: feedback.links.map((link, index) => link.url ? /* @__PURE__ */ jsx(Link, {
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
export { FeedbackIndex as default };
