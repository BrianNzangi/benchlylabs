import { Link, router } from "@inertiajs/react";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/ads/index.tsx
var providerLabels = {
	awin: "AWIN",
	custom: "Custom"
};
function stateOf(ad) {
	const now = Date.now();
	if (ad.ends_at && new Date(ad.ends_at).getTime() <= now) return "Expired";
	if (!ad.is_active) return "Inactive";
	return ad.starts_at && new Date(ad.starts_at).getTime() > now ? "Scheduled" : "Active";
}
function AdsIndex({ admin, ads, filters, placements }) {
	const applyFilter = (key, value) => {
		router.get("/admin/ads", {
			...filters,
			[key]: value === "all" ? "" : value
		}, {
			preserveState: true,
			preserveScroll: true,
			replace: true
		});
	};
	const toggle = (ad) => router.post(`/admin/ads/${ad.id}/toggle`, {}, { preserveScroll: true });
	const remove = (ad) => {
		if (confirm(`Delete “${ad.name}”? This cannot be undone.`)) router.delete(`/admin/ads/${ad.id}`, { preserveScroll: true });
	};
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Ads",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "text-2xl font-bold text-brand-heading",
					children: "Ads"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1 max-w-2xl text-sm text-slate-600",
					children: "Managed AWIN and custom creatives. Active, in-schedule ads override AdSense for their placement."
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ jsx(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ jsx(Link, {
							href: "/admin/ads/settings",
							children: "Ad settings"
						})
					}), /* @__PURE__ */ jsx(Button, {
						asChild: true,
						children: /* @__PURE__ */ jsx(Link, {
							href: "/admin/ads/create",
							children: "New ad"
						})
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-4 rounded-xl border bg-white p-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ jsx(SelectField, {
						id: "filter-placement",
						label: "Placement",
						value: filters.placement || "all",
						onValueChange: (value) => applyFilter("placement", value),
						options: [{
							value: "all",
							label: "All placements"
						}, ...placements.map((placement) => ({
							value: placement.id,
							label: placement.label
						}))]
					}),
					/* @__PURE__ */ jsx(SelectField, {
						id: "filter-provider",
						label: "Provider",
						value: filters.provider || "all",
						onValueChange: (value) => applyFilter("provider", value),
						options: [
							{
								value: "all",
								label: "All providers"
							},
							{
								value: "awin",
								label: "AWIN"
							},
							{
								value: "custom",
								label: "Custom"
							}
						]
					}),
					/* @__PURE__ */ jsx(SelectField, {
						id: "filter-status",
						label: "Status",
						value: filters.status || "all",
						onValueChange: (value) => applyFilter("status", value),
						options: [
							{
								value: "all",
								label: "All statuses"
							},
							{
								value: "active",
								label: "Active"
							},
							{
								value: "scheduled",
								label: "Scheduled"
							},
							{
								value: "inactive",
								label: "Inactive"
							},
							{
								value: "expired",
								label: "Expired"
							}
						]
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-6 overflow-x-auto rounded-xl border bg-white",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full min-w-[56rem] text-left text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Name"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Placement"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Provider"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Format"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Status"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3",
								children: "Clicks"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "px-4 py-3 text-right",
								children: "Actions"
							})
						] })
					}), /* @__PURE__ */ jsxs("tbody", { children: [ads.data.length === 0 && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsxs("td", {
						colSpan: 7,
						className: "px-4 py-10 text-center text-slate-500",
						children: ["No ads match these filters. ", /* @__PURE__ */ jsx(Link, {
							href: "/admin/ads/create",
							className: "font-semibold text-[var(--link)] underline underline-offset-2",
							children: "Create your first ad."
						})]
					}) }), ads.data.map((ad) => {
						const state = stateOf(ad);
						return /* @__PURE__ */ jsxs("tr", {
							className: "border-b last:border-0",
							children: [
								/* @__PURE__ */ jsxs("td", {
									className: "px-4 py-3",
									children: [/* @__PURE__ */ jsx(Link, {
										href: `/admin/ads/${ad.id}/edit`,
										className: "font-semibold text-brand-strong hover:text-brand-ink",
										children: ad.name
									}), /* @__PURE__ */ jsxs("p", {
										className: "mt-0.5 text-xs text-slate-500",
										children: ["Priority ", ad.priority]
									})]
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 text-slate-600",
									children: placements.find((placement) => placement.id === ad.placement)?.label ?? ad.placement
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 text-slate-600",
									children: providerLabels[ad.provider] ?? ad.provider
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 capitalize text-slate-600",
									children: ad.format
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3",
									children: /* @__PURE__ */ jsx("span", {
										className: `inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${state === "Active" ? "bg-emerald-50 text-emerald-800" : state === "Scheduled" ? "bg-brand-soft text-brand-ink" : "bg-slate-100 text-slate-600"}`,
										children: state
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 tabular-nums text-slate-600",
									children: ad.clicks.toLocaleString()
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3",
									children: /* @__PURE__ */ jsxs("div", {
										className: "flex justify-end gap-2",
										children: [
											/* @__PURE__ */ jsx(Button, {
												asChild: true,
												variant: "outline",
												children: /* @__PURE__ */ jsx(Link, {
													href: `/admin/ads/${ad.id}/edit`,
													children: "Edit"
												})
											}),
											/* @__PURE__ */ jsx(Button, {
												variant: "outline",
												onClick: () => toggle(ad),
												children: ad.is_active ? "Deactivate" : "Activate"
											}),
											/* @__PURE__ */ jsx(Button, {
												variant: "outline",
												onClick: () => remove(ad),
												children: "Delete"
											})
										]
									})
								})
							]
						}, ad.id);
					})] })]
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600",
				children: [/* @__PURE__ */ jsx("p", { children: ads.total === 0 ? "No ads" : `Showing ${ads.from ?? 0}–${ads.to ?? 0} of ${ads.total}` }), /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-1",
					children: ads.links.map((link, index) => link.url ? /* @__PURE__ */ jsx(Link, {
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
export { AdsIndex as default };
