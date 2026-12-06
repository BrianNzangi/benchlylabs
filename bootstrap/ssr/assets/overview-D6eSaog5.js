import { Link } from "@inertiajs/react";
import { An as Users, Xt as Plus, Y as FileText, c as ArrowRight, d as BarChart3, n as Activity, pn as ShieldCheck } from "./theme-toggle-BktovN-m.js";
import { t as AdminPageHeader } from "./admin-page-header-B_jxM0Tt.js";
import { t as MetricCard } from "./metric-card-CYrlgN9S.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/overview.tsx
var number = new Intl.NumberFormat("en");
var dateTime = new Intl.DateTimeFormat("en", {
	dateStyle: "medium",
	timeStyle: "short"
});
var formatDate = (value) => value ? dateTime.format(new Date(value)) : "—";
var statusLabel = (value) => value.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
var statusClass = (value) => ({
	published: "bg-emerald-50 text-emerald-700",
	draft: "bg-slate-100 text-slate-600",
	scheduled: "bg-amber-50 text-amber-700",
	archived: "bg-rose-50 text-rose-700"
})[value] ?? "bg-slate-100 text-slate-600";
function AdminOverview({ admin, overview }) {
	const { kpis, content, activity, recent } = overview;
	const maxTrend = Math.max(1, ...activity.trend.map((day) => day.succeeded + day.failed));
	const successRate = kpis.successRate === null ? "No completed operations" : `${kpis.successRate}% success rate`;
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Overview",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-4",
				children: [/* @__PURE__ */ jsx(AdminPageHeader, {
					title: "Overview",
					children: "Users, content, and tool activity at a glance."
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ jsx(Button, {
							asChild: true,
							children: /* @__PURE__ */ jsxs(Link, {
								href: "/admin/content/articles/create",
								children: [/* @__PURE__ */ jsx(Plus, {
									"aria-hidden": "true",
									size: 16
								}), "New article"]
							})
						}),
						/* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ jsxs(Link, {
								href: "/admin/content/pages/create",
								children: [/* @__PURE__ */ jsx(Plus, {
									"aria-hidden": "true",
									size: 16
								}), "New page"]
							})
						}),
						/* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ jsxs(Link, {
								href: "/admin/analytics",
								children: [/* @__PURE__ */ jsx(BarChart3, {
									"aria-hidden": "true",
									size: 16
								}), "Analytics"]
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				"aria-label": "Key metrics",
				className: "mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Users",
						value: number.format(kpis.users),
						note: `${number.format(kpis.newUsers)} new in the last 7 days`,
						icon: Users
					}),
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Active Pro",
						value: number.format(kpis.proUsers),
						note: "Users with an active administrative grant",
						icon: ShieldCheck
					}),
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Live content",
						value: number.format(kpis.published),
						note: `${number.format(kpis.drafts)} drafts · ${number.format(kpis.scheduled)} scheduled`,
						icon: FileText
					}),
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Tool operations (7d)",
						value: number.format(kpis.operations),
						note: `${successRate} · ${number.format(kpis.downloads)} downloads`,
						icon: Activity
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-6 xl:grid-cols-2",
				children: [/* @__PURE__ */ jsxs("section", {
					"aria-labelledby": "activity-heading",
					className: "rounded-xl border bg-white p-5",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							id: "activity-heading",
							className: "font-semibold text-brand-heading",
							children: "Tool activity"
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm text-slate-600",
							children: "Verified server operations over the last 7 days."
						})] }), /* @__PURE__ */ jsxs(Link, {
							href: "/admin/analytics",
							className: "inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-ink hover:text-brand-ink",
							children: ["View analytics", /* @__PURE__ */ jsx(ArrowRight, {
								"aria-hidden": "true",
								size: 15
							})]
						})]
					}), kpis.hasActivity ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
						className: "mt-5 space-y-2",
						role: "img",
						"aria-label": "Daily operation outcomes; exact values are listed beside each bar",
						children: activity.trend.map((day) => /* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-[6.5rem_minmax(0,1fr)_4rem] items-center gap-3 text-xs",
							children: [
								/* @__PURE__ */ jsx("span", {
									className: "tabular-nums text-slate-600",
									children: day.date
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex h-3 overflow-hidden rounded-full bg-slate-100",
									children: [/* @__PURE__ */ jsx("span", {
										className: "bg-emerald-600",
										style: { width: `${day.succeeded / maxTrend * 100}%` }
									}), /* @__PURE__ */ jsx("span", {
										className: "bg-rose-600",
										style: { width: `${day.failed / maxTrend * 100}%` }
									})]
								}),
								/* @__PURE__ */ jsxs("span", {
									className: "text-right tabular-nums text-slate-600",
									children: [
										day.succeeded,
										" / ",
										day.failed
									]
								})
							]
						}, day.date))
					}), /* @__PURE__ */ jsxs("div", {
						className: "mt-6 border-t pt-4",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
							children: "Top tools"
						}), activity.topTools.length > 0 ? /* @__PURE__ */ jsx("ul", {
							className: "mt-3 space-y-2",
							children: activity.topTools.map((tool) => /* @__PURE__ */ jsxs("li", {
								className: "flex items-center justify-between gap-4 text-sm",
								children: [/* @__PURE__ */ jsx("span", {
									className: "min-w-0 truncate font-medium text-slate-700",
									children: tool.name
								}), /* @__PURE__ */ jsxs("span", {
									className: "shrink-0 tabular-nums text-slate-500",
									children: [number.format(tool.starts), " operations"]
								})]
							}, tool.key))
						}) : /* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm text-slate-500",
							children: "No tool operations recorded in this period."
						})]
					})] }) : /* @__PURE__ */ jsxs("div", {
						className: "mt-5 rounded-lg border border-dashed p-6 text-center",
						children: [/* @__PURE__ */ jsx("p", {
							className: "font-semibold text-brand-strong",
							children: "No tool operations in the last 7 days"
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm text-slate-600",
							children: "Server-processed tool runs appear here once they are recorded."
						})]
					})]
				}), /* @__PURE__ */ jsxs("section", {
					"aria-labelledby": "content-heading",
					className: "rounded-xl border bg-white p-5",
					children: [
						/* @__PURE__ */ jsx("h2", {
							id: "content-heading",
							className: "font-semibold text-brand-heading",
							children: "Content pipeline"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm text-slate-600",
							children: "Publishing state for articles and standalone pages."
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-5 grid gap-4",
							children: [/* @__PURE__ */ jsx(ContentRow, {
								label: "Articles",
								summary: content.articles,
								href: "/admin/content/articles"
							}), /* @__PURE__ */ jsx(ContentRow, {
								label: "Pages",
								summary: content.pages,
								href: "/admin/content/pages"
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]",
				children: [/* @__PURE__ */ jsxs("section", {
					"aria-labelledby": "recent-content-heading",
					className: "overflow-hidden rounded-xl border bg-white",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-3 border-b p-5",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							id: "recent-content-heading",
							className: "font-semibold text-brand-heading",
							children: "Recent content"
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm text-slate-600",
							children: "Latest articles and pages by update time."
						})] }), /* @__PURE__ */ jsxs(Link, {
							href: "/admin/content/articles",
							className: "inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-ink hover:text-brand-ink",
							children: ["All content", /* @__PURE__ */ jsx(ArrowRight, {
								"aria-hidden": "true",
								size: 15
							})]
						})]
					}), recent.content.length > 0 ? /* @__PURE__ */ jsx("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ jsxs("table", {
							className: "w-full min-w-[40rem] text-left text-sm",
							children: [/* @__PURE__ */ jsx("thead", {
								className: "bg-slate-50 text-xs uppercase tracking-wide text-slate-500",
								children: /* @__PURE__ */ jsxs("tr", { children: [
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3",
										children: "Type"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Title"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-4 py-3",
										children: "Status"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3",
										children: "Updated"
									})
								] })
							}), /* @__PURE__ */ jsx("tbody", {
								className: "divide-y",
								children: recent.content.map((item) => /* @__PURE__ */ jsxs("tr", { children: [
									/* @__PURE__ */ jsx("td", {
										className: "px-5 py-3 text-slate-500",
										children: item.type
									}),
									/* @__PURE__ */ jsx("td", {
										className: "px-4 py-3",
										children: /* @__PURE__ */ jsx(Link, {
											href: item.editUrl,
											className: "font-medium text-brand-strong hover:text-brand-ink",
											children: item.title
										})
									}),
									/* @__PURE__ */ jsx("td", {
										className: "px-4 py-3",
										children: /* @__PURE__ */ jsx("span", {
											className: `rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(item.status)}`,
											children: statusLabel(item.status)
										})
									}),
									/* @__PURE__ */ jsx("td", {
										className: "whitespace-nowrap px-5 py-3 text-slate-500",
										children: formatDate(item.updatedAt)
									})
								] }, `${item.type}-${item.id}`))
							})]
						})
					}) : /* @__PURE__ */ jsxs("div", {
						className: "p-6",
						children: [/* @__PURE__ */ jsx("p", {
							className: "font-semibold text-brand-strong",
							children: "No content yet"
						}), /* @__PURE__ */ jsxs("p", {
							className: "mt-1 text-sm text-slate-600",
							children: [
								/* @__PURE__ */ jsx(Link, {
									href: "/admin/content/articles/create",
									className: "font-semibold text-brand-ink",
									children: "Create an article"
								}),
								" or ",
								/* @__PURE__ */ jsx(Link, {
									href: "/admin/content/pages/create",
									className: "font-semibold text-brand-ink",
									children: "create a page"
								}),
								" to get started."
							]
						})]
					})]
				}), /* @__PURE__ */ jsxs("section", {
					"aria-labelledby": "new-users-heading",
					className: "rounded-xl border bg-white p-5",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ jsx("h2", {
							id: "new-users-heading",
							className: "font-semibold text-brand-heading",
							children: "New users"
						}), /* @__PURE__ */ jsxs(Link, {
							href: "/admin/users",
							className: "inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-ink hover:text-brand-ink",
							children: ["All users", /* @__PURE__ */ jsx(ArrowRight, {
								"aria-hidden": "true",
								size: 15
							})]
						})]
					}), recent.users.length > 0 ? /* @__PURE__ */ jsx("ul", {
						className: "mt-4 divide-y",
						children: recent.users.map((member) => /* @__PURE__ */ jsxs("li", {
							className: "py-3 first:pt-0 last:pb-0",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ jsx("p", {
										className: "truncate text-sm font-medium text-brand-strong",
										children: member.name
									}), /* @__PURE__ */ jsx("p", {
										className: "truncate text-xs text-slate-500",
										children: member.email
									})]
								}), /* @__PURE__ */ jsxs("div", {
									className: "flex shrink-0 flex-wrap justify-end gap-1",
									children: [member.isAdmin && /* @__PURE__ */ jsx("span", {
										className: "rounded-full bg-brand-soft px-2 py-1 text-[11px] font-semibold text-brand-ink",
										children: "Admin"
									}), !member.verified && /* @__PURE__ */ jsx("span", {
										className: "rounded-full bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700",
										children: "Unverified"
									})]
								})]
							}), /* @__PURE__ */ jsxs("p", {
								className: "mt-1 text-xs text-slate-400",
								children: ["Joined ", formatDate(member.joinedAt)]
							})]
						}, member.id))
					}) : /* @__PURE__ */ jsx("p", {
						className: "mt-4 text-sm text-slate-500",
						children: "No users yet."
					})]
				})]
			})
		]
	});
}
function ContentRow({ label, summary, href }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-lg border p-4",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ jsx("p", {
				className: "text-sm font-semibold text-brand-strong",
				children: label
			}), /* @__PURE__ */ jsxs(Link, {
				href,
				className: "text-xs font-semibold text-brand-ink hover:text-brand-ink",
				children: [number.format(summary.total), " total"]
			})]
		}), /* @__PURE__ */ jsxs("dl", {
			className: "mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4",
			children: [
				/* @__PURE__ */ jsx(Count, {
					label: "Draft",
					value: summary.draft
				}),
				/* @__PURE__ */ jsx(Count, {
					label: "Published",
					value: summary.published
				}),
				/* @__PURE__ */ jsx(Count, {
					label: "Scheduled",
					value: summary.scheduled
				}),
				/* @__PURE__ */ jsx(Count, {
					label: "Archived",
					value: summary.archived
				})
			]
		})]
	});
}
function Count({ label, value }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-md bg-slate-50 px-3 py-2",
		children: [/* @__PURE__ */ jsx("dt", {
			className: "text-slate-500",
			children: label
		}), /* @__PURE__ */ jsx("dd", {
			className: "mt-0.5 text-sm font-semibold tabular-nums text-brand-strong",
			children: number.format(value)
		})]
	});
}
export { AdminOverview as default };
