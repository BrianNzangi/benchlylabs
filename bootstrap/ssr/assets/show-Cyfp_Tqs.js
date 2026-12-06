import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { n as AdSlot } from "./tool-card-C9naKr7x.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { Link } from "@inertiajs/react";
import { At as LockKeyhole, D as ChevronRight } from "./theme-toggle-BktovN-m.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/show.tsx
function Show({ tool, relatedTools, seo, ads }) {
	return /* @__PURE__ */ jsxs(AppLayout, { children: [/* @__PURE__ */ jsx(SeoHead, { seo }), /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-5xl px-4 py-8 sm:px-6",
		children: [
			/* @__PURE__ */ jsxs("nav", {
				"aria-label": "Breadcrumb",
				className: "flex items-center gap-1 text-sm text-slate-500",
				children: [
					/* @__PURE__ */ jsx(Link, {
						href: "/",
						children: "Home"
					}),
					/* @__PURE__ */ jsx(ChevronRight, { size: 14 }),
					/* @__PURE__ */ jsx(Link, {
						href: "/pdf",
						children: "PDF Tools"
					}),
					/* @__PURE__ */ jsx(ChevronRight, { size: 14 }),
					/* @__PURE__ */ jsx("span", {
						"aria-current": "page",
						children: tool.name
					})
				]
			}),
			/* @__PURE__ */ jsxs("header", {
				className: "mt-8 text-center",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "text-4xl font-bold tracking-tight",
					children: tool.name
				}), /* @__PURE__ */ jsx("p", {
					className: "mx-auto mt-3 max-w-2xl text-lg text-slate-600",
					children: tool.description
				})]
			}),
			/* @__PURE__ */ jsx(AdSlot, {
				placement: "tool-top",
				config: ads
			}),
			/* @__PURE__ */ jsx("section", {
				"aria-labelledby": "workspace-heading",
				className: "rounded-xl border bg-white p-6 sm:p-10",
				children: /* @__PURE__ */ jsxs("div", {
					className: "mx-auto max-w-xl text-center",
					children: [
						/* @__PURE__ */ jsx("div", {
							className: "mx-auto grid size-12 place-items-center rounded-full bg-[var(--accent)] text-[var(--primary)]",
							children: /* @__PURE__ */ jsx(LockKeyhole, { size: 22 })
						}),
						/* @__PURE__ */ jsxs("h2", {
							id: "workspace-heading",
							className: "mt-4 text-xl font-semibold",
							children: [tool.name, " workspace"]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 text-slate-600",
							children: "This tool is being prepared. File selection and processing are not available in this foundation release."
						}),
						/* @__PURE__ */ jsx("div", {
							className: "mt-6 rounded-lg border bg-slate-50 p-4 text-sm text-slate-500",
							children: "No files are uploaded or processed on this page."
						})
					]
				})
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-lg bg-brand-soft p-4",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "font-semibold",
					children: "Private by design"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1 text-sm leading-6 text-slate-600",
					children: "Future file operations will use isolated private temporary storage and automatic expiry. Files will never be stored in the public web directory."
				})]
			}),
			/* @__PURE__ */ jsx(AdSlot, {
				placement: "tool-result",
				config: ads
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-12",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "text-2xl font-bold",
					children: "Related tools"
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-5",
					children: /* @__PURE__ */ jsx(ToolGrid, { tools: relatedTools })
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-12 border-t pt-8",
				children: [/* @__PURE__ */ jsxs("h2", {
					className: "text-2xl font-bold",
					children: ["About ", tool.name]
				}), /* @__PURE__ */ jsxs("p", {
					className: "mt-3 max-w-3xl leading-7 text-slate-600",
					children: [tool.description, " Benchly Labs is building this browser-based workflow with clear controls, accessible interactions and private temporary file handling."]
				})]
			})
		]
	})] });
}
export { Show as default };
