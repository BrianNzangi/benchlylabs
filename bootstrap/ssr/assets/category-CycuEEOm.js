import { n as AdSlot } from "./tool-card-C9naKr7x.js";
import { i as SiteContainer, t as AppLayout } from "./app-layout-G3mmskdT.js";
import { Link } from "@inertiajs/react";
import { At as LockKeyhole, D as ChevronRight, In as cn, c as ArrowRight, m as BookOpen } from "./theme-toggle-BktovN-m.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { useEffect, useMemo, useState } from "react";
import { t as FilterChip } from "./filter-chip-ByTM8gCT.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
// resources/js/components/navigation/breadcrumbs.tsx
function Breadcrumbs({ items }) {
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "Breadcrumb",
		children: /* @__PURE__ */ jsx("ol", {
			className: "flex flex-wrap items-center gap-1.5 text-sm text-slate-500",
			children: items.map((item, index) => /* @__PURE__ */ jsxs("li", {
				className: "inline-flex items-center gap-1.5",
				children: [
					index > 0 && /* @__PURE__ */ jsx(ChevronRight, {
						"aria-hidden": "true",
						size: 14
					}),
					" ",
					item.href ? /* @__PURE__ */ jsx(Link, {
						href: item.href,
						className: "rounded-sm hover:text-brand-strong focus-visible:outline-2 focus-visible:outline-brand-secondary",
						children: item.label
					}) : /* @__PURE__ */ jsx("span", {
						"aria-current": "page",
						className: "text-slate-700",
						children: item.label
					})
				]
			}, `${item.label}-${index}`))
		})
	});
}
// resources/js/components/tools/tool-catalog.tsx
function ToolCatalog({ groups, title = "All PDF tools", description = "Browse by what you need to do.", className }) {
	const [activeGroup, setActiveGroup] = useState("all");
	const totalTools = groups.reduce((total, group) => total + group.tools.length, 0);
	const visibleGroups = useMemo(() => activeGroup === "all" ? groups : groups.filter((group) => group.id === activeGroup), [activeGroup, groups]);
	const visibleCount = activeGroup === "all" ? totalTools : visibleGroups[0]?.tools.length ?? 0;
	useEffect(() => {
		const hash = window.location.hash;
		if (!hash.startsWith("#group-")) return;
		document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
	}, []);
	return /* @__PURE__ */ jsxs("section", {
		"aria-labelledby": "tool-catalog-heading",
		className: cn("text-left", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					id: "tool-catalog-heading",
					className: "text-2xl font-bold tracking-tight",
					children: title
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1 text-sm text-slate-600",
					children: description
				})] }), /* @__PURE__ */ jsxs("p", {
					"aria-live": "polite",
					className: "text-sm font-semibold text-slate-500",
					children: [
						visibleCount,
						" ",
						visibleCount === 1 ? "tool" : "tools"
					]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				role: "group",
				"aria-label": "Filter tools by function",
				className: "-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0",
				children: [/* @__PURE__ */ jsx(FilterChip, {
					active: activeGroup === "all",
					onClick: () => setActiveGroup("all"),
					children: "All"
				}), groups.map((group) => /* @__PURE__ */ jsx(FilterChip, {
					active: activeGroup === group.id,
					onClick: () => setActiveGroup(group.id),
					children: group.name
				}, group.id))]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-6 space-y-9",
				children: visibleGroups.map((group) => /* @__PURE__ */ jsxs("div", {
					id: `group-${group.id}`,
					className: "scroll-mt-24",
					children: [activeGroup === "all" && /* @__PURE__ */ jsx("h3", {
						className: "mb-3 text-sm font-bold uppercase tracking-wide text-slate-500",
						children: group.name
					}), /* @__PURE__ */ jsx(ToolGrid, { tools: group.tools })]
				}, group.id))
			})
		]
	});
}
// resources/js/pages/tools/category.tsx
function Category({ category, groups, ads, seo }) {
	const hasTools = groups.some((group) => group.tools.length > 0);
	return /* @__PURE__ */ jsxs(AppLayout, { children: [/* @__PURE__ */ jsx(SeoHead, { seo }), /* @__PURE__ */ jsxs(SiteContainer, {
		className: "py-8 sm:py-10",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: [{
				label: "Home",
				href: "/"
			}, { label: category.name }] }),
			/* @__PURE__ */ jsxs("header", {
				className: "mt-5 max-w-3xl",
				children: [
					/* @__PURE__ */ jsxs("p", {
						className: "text-sm font-semibold text-[var(--primary)]",
						children: [
							category.toolCount,
							" ",
							category.toolCount === 1 ? "tool" : "tools"
						]
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "mt-1 text-3xl font-bold tracking-tight sm:text-4xl",
						children: category.name
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-3 text-base leading-7 text-slate-600 sm:text-lg",
						children: category.description
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 flex flex-col gap-4 rounded-xl border border-brand-secondary/25 bg-brand-secondary/5 p-5 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ jsx("span", {
						className: "grid size-10 shrink-0 place-items-center rounded-lg bg-white text-brand-secondary ring-1 ring-brand-secondary/20",
						children: /* @__PURE__ */ jsx(BookOpen, {
							"aria-hidden": "true",
							size: 20
						})
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
						className: "font-semibold text-brand-strong",
						children: "Not sure which PDF tool you need?"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-1 text-sm leading-6 text-slate-600",
						children: "Match your task to the right tool in the PDF tool guide."
					})] })]
				}), /* @__PURE__ */ jsxs(Link, {
					href: "/pages/choose-the-right-pdf-tool",
					className: "inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-secondary hover:text-brand-primary",
					children: ["Read the guide", /* @__PURE__ */ jsx(ArrowRight, {
						"aria-hidden": "true",
						size: 16
					})]
				})]
			}),
			/* @__PURE__ */ jsx(AdSlot, {
				placement: "category-inline",
				config: ads
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-8",
				children: [hasTools ? /* @__PURE__ */ jsx(ToolCatalog, {
					groups,
					title: "Browse PDF tools",
					description: "Filter by function, then open the tool that fits your file."
				}) : /* @__PURE__ */ jsxs("section", {
					className: "rounded-lg border bg-slate-50 p-6",
					"aria-live": "polite",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "font-semibold",
						children: "No tools are available yet"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-1 text-sm leading-6 text-slate-600",
						children: "PDF tools are temporarily unavailable. Please check back shortly."
					})]
				}), /* @__PURE__ */ jsxs("section", {
					"aria-labelledby": "category-help",
					className: "mt-9 grid gap-5 border-y py-7 md:grid-cols-2",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						id: "category-help",
						className: "text-xl font-bold tracking-tight",
						children: category.supportingTitle
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-2 text-sm leading-6 text-slate-600",
						children: category.supportingDescription
					})] }), /* @__PURE__ */ jsxs("div", {
						className: "rounded-lg bg-emerald-50 p-5 text-emerald-950",
						children: [/* @__PURE__ */ jsxs("h2", {
							className: "flex items-center gap-2 font-semibold",
							children: [/* @__PURE__ */ jsx(LockKeyhole, {
								"aria-hidden": "true",
								size: 18
							}), "Processing and privacy"]
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm leading-6 text-emerald-900",
							children: category.privacy
						})]
					})]
				})]
			})
		]
	})] });
}
export { Category as default };
