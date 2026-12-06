import { n as AdSlot, t as ToolCard } from "./tool-card-C9naKr7x.js";
import { Bt as MonitorSmartphone, C as CheckCircle2, Dn as Upload, In as cn, Kt as Pencil, L as Cpu, N as Cloud, O as ChevronUp, On as UploadCloud, Ot as LoaderCircle, Q as Files, Rt as Minimize2, T as ChevronDown, Ut as MousePointerClick, V as Eye, W as FileImage, X as FileType2, Y as FileText, c as ArrowRight, in as Ruler, nt as Gift, on as ScanText, pn as ShieldCheck, q as FilePlus2, r as AlertTriangle, tn as Repeat2, wn as Trash2, xt as LayoutGrid, z as Download } from "./theme-toggle-BktovN-m.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Link, router } from "@inertiajs/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { i as SiteContainer, n as ToolIcon, t as AppLayout } from "./app-layout-G3mmskdT.js";
import { t as FilterChip } from "./filter-chip-ByTM8gCT.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { a as setFileHandoff, i as fileSizeBucket, r as detectSupportedFile, s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { t as FileDropZone } from "./file-drop-zone-CUxa5uPP.js";
// resources/js/components/ads/ad-rail-layout.tsx
function AdRailLayout({ ads, children, sides = "both" }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("grid items-start gap-6", sides === "both" && "2xl:grid-cols-[160px_minmax(0,1fr)_160px]", sides === "left" && "2xl:grid-cols-[160px_minmax(0,1fr)]", sides === "right" && "2xl:grid-cols-[minmax(0,1fr)_160px]"),
		children: [
			sides !== "right" && /* @__PURE__ */ jsx("div", {
				className: "sticky top-24 hidden w-40 self-start 2xl:block",
				children: /* @__PURE__ */ jsx(AdSlot, {
					placement: "tool-left",
					config: ads,
					variant: "rail"
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "min-w-0",
				children
			}),
			sides !== "left" && /* @__PURE__ */ jsx("div", {
				className: "sticky top-24 hidden w-40 self-start 2xl:block",
				children: /* @__PURE__ */ jsx(AdSlot, {
					placement: "tool-right",
					config: ads,
					variant: "rail"
				})
			})
		]
	});
}
// resources/js/components/home/featured-tools.tsx
var TOOLS_BEFORE_AD = 8;
var MAX_TAB_TOOLS = 8;
var groupIcons = {
	organize: Files,
	optimize: Minimize2,
	convert: Repeat2,
	edit: Pencil,
	security: ShieldCheck,
	intelligence: ScanText
};
function FeaturedTools({ groups, ads }) {
	const [activeGroup, setActiveGroup] = useState("all");
	const items = useMemo(() => activeGroup === "all" ? groups.flatMap((group) => group.tools.map((tool) => ({
		tool,
		label: group.name
	}))) : groups.filter((group) => group.id === activeGroup).flatMap((group) => group.tools.map((tool) => ({
		tool,
		label: group.name
	}))).slice(0, MAX_TAB_TOOLS), [activeGroup, groups]);
	if (groups.length === 0) return null;
	const visibleTools = items.slice(0, TOOLS_BEFORE_AD);
	const remainingTools = items.slice(TOOLS_BEFORE_AD);
	return /* @__PURE__ */ jsx("section", {
		"aria-labelledby": "featured-tools",
		className: "bg-(--background)",
		children: /* @__PURE__ */ jsxs(SiteContainer, {
			className: "py-6 lg:py-8",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "mx-auto max-w-2xl text-center",
					children: [
						/* @__PURE__ */ jsx("h2", {
							id: "featured-tools",
							className: "mt-2 text-2xl font-bold tracking-tight text-brand-heading sm:text-3xl",
							children: "Featured PDF tools"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-md leading-6 text-slate-600",
							children: "Every tool is free and needs no account or installation."
						}),
						/* @__PURE__ */ jsx("span", {
							"aria-hidden": "true",
							className: "mx-auto my-4 block h-1 w-12 rounded-full bg-brand-accent"
						})
					]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-2",
					children: /* @__PURE__ */ jsx("div", {
						className: "mx-auto w-fit max-w-full overflow-x-auto rounded-full border bg-white p-2",
						children: /* @__PURE__ */ jsxs("div", {
							role: "group",
							"aria-label": "Filter featured tools by function",
							className: "flex w-max gap-2 sm:w-auto sm:flex-wrap sm:justify-center",
							children: [/* @__PURE__ */ jsx(FilterChip, {
								active: activeGroup === "all",
								onClick: () => setActiveGroup("all"),
								icon: /* @__PURE__ */ jsx(LayoutGrid, {
									"aria-hidden": "true",
									size: 16
								}),
								children: "All Tools"
							}), groups.map((group) => {
								const Icon = groupIcons[group.id] ?? LayoutGrid;
								return /* @__PURE__ */ jsx(FilterChip, {
									active: activeGroup === group.id,
									onClick: () => setActiveGroup(group.id),
									icon: /* @__PURE__ */ jsx(Icon, {
										"aria-hidden": "true",
										size: 16
									}),
									children: group.name
								}, group.id);
							})]
						})
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: visibleTools.map(({ tool, label }) => /* @__PURE__ */ jsx(ToolCard, {
						tool,
						label
					}, tool.id))
				}),
				remainingTools.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(AdSlot, {
					placement: "homepage-tools",
					config: ads
				}), /* @__PURE__ */ jsx("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: remainingTools.map(({ tool, label }) => /* @__PURE__ */ jsx(ToolCard, {
						tool,
						label
					}, tool.id))
				})] }),
				/* @__PURE__ */ jsx("div", {
					className: "mt-6 text-center sm:mt-8",
					children: /* @__PURE__ */ jsx(Link, {
						href: "/pdf",
						"aria-label": "Browse all PDF tools",
						className: "inline-flex items-center justify-center rounded-lg border border-brand-secondary bg-brand-secondary px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
						children: "All tools"
					})
				})
			]
		})
	});
}
// resources/js/components/home/how-it-works.tsx
var steps = [
	{
		icon: UploadCloud,
		title: "Drop a file",
		description: "Add a PDF, JPG, or Word document. Benchly checks it in your browser and shows the actions that fit."
	},
	{
		icon: MousePointerClick,
		title: "Choose an action",
		description: "Organize, convert, optimize, edit, secure, or run OCR, then continue to the tool in one click."
	},
	{
		icon: Download,
		title: "Download the result",
		description: "Server-side tools process in private temporary storage, and results expire automatically."
	}
];
function HowItWorks() {
	return /* @__PURE__ */ jsxs("section", {
		"aria-labelledby": "how-it-works",
		className: "mt-6 text-left rounded-xl bg-white p-2 sm:mt-8 lg:mt-12 lg:p-4",
		children: [/* @__PURE__ */ jsx("h2", {
			id: "how-it-works",
			className: "mt-2 text-2xl font-bold tracking-tight sm:text-3xl",
			children: "From file to finished in three steps"
		}), /* @__PURE__ */ jsx("ol", {
			className: "mt-4 grid gap-4 md:grid-cols-3",
			children: steps.map(({ icon: Icon, title, description }, index) => /* @__PURE__ */ jsxs("li", {
				className: "rounded-xl border bg-(--surface-muted) p-4",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ jsx("span", {
							className: "grid size-11 place-items-center rounded-xl bg-brand-secondary/20 text-brand-secondary",
							children: /* @__PURE__ */ jsx(Icon, {
								"aria-hidden": "true",
								size: 22
							})
						}), /* @__PURE__ */ jsxs("span", {
							className: "rounded-full bg-brand-accent px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-brand-primary",
							children: ["Step ", index + 1]
						})]
					}),
					/* @__PURE__ */ jsx("h3", {
						className: "mt-4 text-lg font-semibold",
						children: title
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-2 text-sm leading-6 text-slate-600",
						children: description
					})
				]
			}, title))
		})]
	});
}
// resources/js/components/home/site-features.tsx
var features = [
	{
		icon: LayoutGrid,
		title: "A focused PDF toolkit",
		description: "Organize, convert, optimize, edit, and secure PDFs, plus OCR for scanned documents, all in one place."
	},
	{
		icon: MousePointerClick,
		title: "Three steps, no friction",
		description: "Drop a file, pick an action, download the result. The homepage only shows tools that can handle your file."
	},
	{
		icon: ShieldCheck,
		title: "Private by design",
		description: "File detection happens in your browser. Files are only sent when you continue, processed in private temporary storage, and removed automatically."
	},
	{
		icon: Cloud,
		title: "Nothing to install",
		description: "Every tool runs in a modern web browser. No desktop software, extensions, or accounts required."
	},
	{
		icon: MonitorSmartphone,
		title: "Works on any device",
		description: "Use a desktop, tablet, or phone. The interface adapts to the screen and browser you already have."
	},
	{
		icon: Cpu,
		title: "Kind to your device",
		description: "Processing happens on our servers, so large jobs do not tie up your computer’s memory or battery."
	},
	{
		icon: Gift,
		title: "Free to use",
		description: "All Benchly Labs PDF tools are free. Advertising keeps the service free; no subscription or sign-up is required to start."
	},
	{
		icon: Ruler,
		title: "Limits you can see",
		description: "File size and page limits are shown before processing begins, so there are no surprises halfway through."
	},
	{
		icon: Eye,
		title: "Clear about your files",
		description: "Each tool explains how it handles your document before you start. You stay in control of what leaves your device."
	}
];
function SiteFeatures() {
	return /* @__PURE__ */ jsx("section", {
		"aria-labelledby": "site-features",
		className: "bg-(--background)",
		children: /* @__PURE__ */ jsxs(SiteContainer, {
			className: "py-6 lg:py-8",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "mx-auto max-w-2xl text-center",
				children: [/* @__PURE__ */ jsx("h2", {
					id: "site-features",
					className: "mt-2 text-2xl font-bold tracking-tight text-brand-heading sm:text-3xl",
					children: "Simple PDF tools, thoughtfully built."
				}), /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					className: "mx-auto my-4 block h-1 w-12 rounded-full bg-brand-accent"
				})]
			}), /* @__PURE__ */ jsx("ul", {
				className: "mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3",
				children: features.map(({ icon: Icon, title, description }) => /* @__PURE__ */ jsxs("li", {
					className: "text-left",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "grid size-11 place-items-center rounded-xl bg-brand-secondary/10 text-brand-secondary ring-1 ring-brand-secondary/20",
							children: /* @__PURE__ */ jsx(Icon, {
								"aria-hidden": "true",
								size: 22
							})
						}),
						/* @__PURE__ */ jsx("h3", {
							className: "mt-2 text-lg font-semibold text-brand-heading",
							children: title
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 max-w-sm text-md leading-6 text-slate-600",
							children: description
						})
					]
				}, title))
			})]
		})
	});
}
var actionDescriptions = {
	"compress-pdf": "Reduce the file size",
	"delete-pdf-pages": "Remove pages you do not need",
	"extract-pdf-pages": "Save selected pages as a new PDF",
	"jpg-to-pdf": "Turn images into a PDF",
	"merge-pdf": "Combine documents into one PDF",
	"ocr-pdf": "Make scanned text searchable",
	"pdf-page-numbers": "Add numbers to PDF pages",
	"pdf-to-jpg": "Turn pages into JPG images",
	"pdf-to-word": "Create an editable Word file",
	"pdf-watermark": "Add a text watermark",
	"protect-pdf": "Add password protection",
	"rotate-pdf": "Change page orientation",
	"split-pdf": "Separate or extract pages",
	"unlock-pdf": "Remove a password you know",
	"word-to-pdf": "Convert Word into a PDF"
};
var operationDescriptions = {
	compress: "Reduce the file size",
	convert: "Convert to a new format",
	edit: "Make changes to the file",
	intelligence: "Extract more from the file",
	merge: "Combine files into one",
	optimize: "Optimize the file",
	recommended: "A suggested next step",
	security: "Control access to the file"
};
function actionDescription(action) {
	return actionDescriptions[action.toolId] ?? operationDescriptions[action.operation] ?? "Open this tool";
}
/**
* Collapsed grids show the first manifest-ordered actions; the caller renders
* the original groups when the catalogue is expanded, so nothing is duplicated.
*/
function planInitialActions(groups, limit = 6) {
	const all = groups.flatMap((group) => [...group.actions]);
	return {
		visible: all.slice(0, limit),
		total: all.length,
		hasMore: all.length > limit
	};
}
// resources/js/components/tools/tool-workspace.tsx
/**
* @deprecated Legacy single-file workspace retired by UI-TOOL-ROLLOUT-016.
* Tool pages now compose `ToolSingleFileStage`, `ToolSettingsSection` and the
* shared result components. Kept for reference and safe deletion.
*/
function ToolWorkspace({ children, className, kind, state = "idle", ...props }) {
	return /* @__PURE__ */ jsx("section", {
		"data-workspace-kind": kind,
		"data-workspace-state": state,
		className: cn("rounded-xl border bg-white p-4 shadow-sm sm:p-6", className),
		...props,
		children
	});
}
function FileToolWorkspace(props) {
	return /* @__PURE__ */ jsx(ToolWorkspace, {
		kind: "file",
		...props
	});
}
// resources/js/components/tools/universal-file-workspace.tsx
var formatSummaries = {
	pdf: {
		document: "PDF document",
		noun: "PDF",
		Icon: FileText
	},
	jpg: {
		document: "JPG image",
		noun: "JPG image",
		Icon: FileImage
	},
	docx: {
		document: "Word document",
		noun: "Word document",
		Icon: FileType2
	}
};
var actionKey = (action) => `${action.toolId}:${action.outputFormat ?? "default"}`;
var actionGridClass = "grid grid-cols-2 gap-2.5 lg:grid-cols-3";
function formatSummaryFor(format) {
	return format ? formatSummaries[format] : void 0;
}
function FileSummary({ file, recommendation, checking, onChoose, onRemove }) {
	const format = formatSummaryFor(recommendation?.sourceFormat);
	const FileIcon = format?.Icon ?? FileText;
	const statusMeta = checking ? {
		heading: "Checking your file",
		label: "Checking",
		className: "bg-brand-soft text-brand-ink ring-brand-secondary/20",
		Icon: LoaderCircle
	} : format ? {
		heading: "Your file is ready",
		label: "Ready",
		className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
		Icon: CheckCircle2
	} : {
		heading: "We could not use this file",
		label: "Needs attention",
		className: "bg-red-50 text-red-700 ring-red-200",
		Icon: AlertTriangle
	};
	const StatusIcon = statusMeta.Icon;
	return /* @__PURE__ */ jsxs("section", {
		"aria-busy": checking,
		className: "rounded-xl border bg-white p-4 sm:p-5",
		children: [
			/* @__PURE__ */ jsx("p", {
				role: "status",
				"aria-live": "polite",
				className: "sr-only",
				children: checking ? "Checking your file." : format ? "Your file is ready." : ""
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsx("p", {
					className: "font-semibold text-brand-strong",
					children: statusMeta.heading
				}), /* @__PURE__ */ jsxs("span", {
					className: cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", statusMeta.className),
					children: [/* @__PURE__ */ jsx(StatusIcon, {
						"aria-hidden": "true",
						size: 13,
						className: checking ? "animate-spin" : void 0
					}), statusMeta.label]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4 flex flex-col gap-4 sm:flex-row sm:items-center",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "grid size-12 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink",
						children: /* @__PURE__ */ jsx(FileIcon, {
							"aria-hidden": "true",
							size: 24
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ jsx("p", {
							className: "truncate font-semibold text-brand-strong",
							title: file.name,
							children: file.name
						}), /* @__PURE__ */ jsxs("p", {
							className: "mt-1 text-sm text-slate-500",
							children: [
								format?.document ?? (checking ? "Checking file type" : "File"),
								" · ",
								formatFileSize(file.size)
							]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ jsxs("label", {
							className: "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border bg-white px-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-secondary",
							children: [
								/* @__PURE__ */ jsx(FilePlus2, {
									"aria-hidden": "true",
									size: 16
								}),
								"Replace file",
								/* @__PURE__ */ jsx("input", {
									type: "file",
									accept: ".pdf,.jpg,.jpeg,.docx",
									className: "sr-only",
									onChange: (event) => {
										const files = Array.from(event.target.files ?? []);
										event.currentTarget.value = "";
										onChoose(files);
									}
								})
							]
						}), /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: onRemove,
							"aria-label": "Remove file",
							className: "inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600",
							children: [/* @__PURE__ */ jsx(Trash2, {
								"aria-hidden": "true",
								size: 16
							}), "Remove file"]
						})]
					})
				]
			})
		]
	});
}
function ActionCard({ action, selected, onSelect }) {
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		"aria-pressed": selected,
		onClick: () => onSelect(action),
		className: cn("flex h-full w-full items-start gap-2.5 rounded-lg border p-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary", selected ? "border-brand-secondary bg-brand-soft ring-1 ring-brand-secondary" : "bg-white hover:border-slate-300 hover:bg-slate-50"),
		children: [/* @__PURE__ */ jsx("span", {
			className: cn("grid size-8 shrink-0 place-items-center rounded-md text-brand-ink", selected ? "bg-white" : "bg-brand-soft"),
			children: /* @__PURE__ */ jsx(ToolIcon, {
				icon: action.icon,
				size: 17
			})
		}), /* @__PURE__ */ jsxs("span", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ jsxs("span", {
					className: "flex items-start justify-between gap-1.5",
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-sm font-semibold leading-5 text-brand-strong",
						children: action.label
					}), selected && /* @__PURE__ */ jsx(CheckCircle2, {
						"aria-hidden": "true",
						className: "mt-0.5 shrink-0 text-brand-ink",
						size: 15
					})]
				}),
				/* @__PURE__ */ jsx("span", {
					className: "mt-0.5 block text-xs leading-4 text-slate-500",
					children: actionDescription(action)
				}),
				selected && /* @__PURE__ */ jsx("span", {
					className: "sr-only",
					children: "Selected"
				})
			]
		})]
	});
}
function ActionDiscovery({ groups, visibleActions, total, hasMore, expanded, onToggleExpanded, selectedActionKey, onSelect, formatNoun, selectedAction, handingOff, onContinue }) {
	const card = (action) => /* @__PURE__ */ jsx(ActionCard, {
		action,
		selected: actionKey(action) === selectedActionKey,
		onSelect
	}, actionKey(action));
	return /* @__PURE__ */ jsxs("section", {
		"aria-labelledby": "universal-action-heading",
		className: "rounded-xl border bg-white p-4 sm:p-5",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3",
				children: [/* @__PURE__ */ jsxs("h3", {
					id: "universal-action-heading",
					className: "text-base font-bold text-brand-heading",
					children: [
						"What would you like to do with your ",
						formatNoun,
						"?"
					]
				}), /* @__PURE__ */ jsx("p", {
					className: "text-sm text-slate-600",
					children: "Choose an action to continue."
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				id: "universal-action-catalogue",
				className: "mt-3",
				children: total === 0 ? /* @__PURE__ */ jsx("p", {
					className: "rounded-lg bg-slate-50 p-4 text-sm text-slate-600",
					children: "No compatible actions are available for this file yet."
				}) : expanded ? /* @__PURE__ */ jsx("div", {
					className: "space-y-3",
					children: groups.map((group) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
						className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500",
						children: group.label
					}), /* @__PURE__ */ jsx("div", {
						className: cn(actionGridClass, "mt-1.5"),
						children: group.actions.map(card)
					})] }, group.key))
				}) : /* @__PURE__ */ jsx("div", {
					className: actionGridClass,
					children: visibleActions.map(card)
				})
			}),
			hasMore && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onToggleExpanded,
				"aria-expanded": expanded,
				"aria-controls": "universal-action-catalogue",
				className: "mt-3 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
				children: expanded ? /* @__PURE__ */ jsxs(Fragment, { children: ["Show fewer actions ", /* @__PURE__ */ jsx(ChevronUp, {
					"aria-hidden": "true",
					size: 16
				})] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
					"View all compatible actions (",
					total,
					") ",
					/* @__PURE__ */ jsx(ChevronDown, {
						"aria-hidden": "true",
						size: 16
					})
				] })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex flex-col gap-2.5 border-t pt-3 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ jsx("p", {
					className: "text-xs text-slate-600 sm:text-sm",
					children: selectedAction ? /* @__PURE__ */ jsxs("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ jsx(CheckCircle2, {
							"aria-hidden": "true",
							size: 15,
							className: "shrink-0 text-emerald-600"
						}), /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("strong", {
							className: "font-semibold text-brand-strong",
							children: selectedAction.label
						}), " selected"] })]
					}) : "Select an action to continue."
				}), /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: onContinue,
					disabled: !selectedAction || handingOff,
					className: "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 sm:w-auto",
					children: [selectedAction ? `Continue to ${selectedAction.label}` : "Continue", /* @__PURE__ */ jsx(ArrowRight, {
						"aria-hidden": "true",
						size: 16
					})]
				})]
			})
		]
	});
}
function UniversalFileWorkspace({ manifest }) {
	const [file, setFile] = useState(null);
	const [recommendation, setRecommendation] = useState(null);
	const [selectedActionKey, setSelectedActionKey] = useState("");
	const [error, setError] = useState("");
	const [checking, setChecking] = useState(false);
	const [expanded, setExpanded] = useState(false);
	const [handingOff, setHandingOff] = useState(false);
	const detectionGeneration = useRef(0);
	const handoffStarted = useRef(false);
	const selectedAction = useMemo(() => recommendation?.groups.flatMap((group) => group.actions) ?? [], [recommendation]).find((action) => actionKey(action) === selectedActionKey) ?? null;
	const initialActions = useMemo(() => planInitialActions(recommendation?.groups ?? []), [recommendation]);
	const formatNoun = formatSummaryFor(recommendation?.sourceFormat)?.noun ?? "file";
	const choose = async (files) => {
		if (files.length === 0) return;
		if (files.length > 1) {
			setError("Choose one file at a time to get started.");
			return;
		}
		const selected = files[0];
		const generation = ++detectionGeneration.current;
		handoffStarted.current = false;
		setFile(selected);
		setRecommendation(null);
		setSelectedActionKey("");
		setError("");
		setExpanded(false);
		setHandingOff(false);
		setChecking(true);
		let detected;
		try {
			detected = await detectSupportedFile(selected);
		} catch {
			if (generation !== detectionGeneration.current) return;
			setChecking(false);
			setError("We couldn't read this file. Try another copy.");
			track("universal_file_unsupported", {
				error_category: "unidentified",
				size_bucket: fileSizeBucket(selected.size)
			});
			return;
		}
		if (generation !== detectionGeneration.current) return;
		setChecking(false);
		if (!detected.format || !manifest[detected.format]) {
			setError(detected.error ?? "We don't have a tool for this file type yet.");
			track("universal_file_unsupported", {
				error_category: detected.error ? "unidentified" : "unsupported",
				size_bucket: fileSizeBucket(selected.size)
			});
			return;
		}
		const resolved = manifest[detected.format];
		setRecommendation(resolved);
		setSelectedActionKey("");
		track("universal_file_detected", {
			file_type: detected.format,
			file_category: detected.category ?? "unknown",
			size_bucket: fileSizeBucket(selected.size)
		});
	};
	useEffect(() => {
		if (file) return;
		const paste = (event) => {
			if (event.defaultPrevented) return;
			const target = event.target;
			if (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable=\"true\"]")) return;
			const files = Array.from(event.clipboardData?.files ?? []);
			if (files.length === 0) return;
			event.preventDefault();
			choose(files);
		};
		window.addEventListener("paste", paste);
		return () => window.removeEventListener("paste", paste);
	}, [file, manifest]);
	const reset = () => {
		detectionGeneration.current += 1;
		handoffStarted.current = false;
		setFile(null);
		setRecommendation(null);
		setSelectedActionKey("");
		setError("");
		setChecking(false);
		setExpanded(false);
		setHandingOff(false);
		track("universal_file_removed", {});
	};
	const selectAction = (action) => {
		const key = actionKey(action);
		if (key === selectedActionKey) return;
		setSelectedActionKey(key);
		track("universal_action_selected", {
			file_type: recommendation?.sourceFormat ?? "unknown",
			operation: action.operation,
			tool_slug: action.toolId,
			output_format: action.outputFormat ?? "same"
		});
	};
	const go = () => {
		if (!file || !recommendation || !selectedAction || handoffStarted.current) return;
		handoffStarted.current = true;
		setHandingOff(true);
		setFileHandoff({
			file,
			sourceFormat: recommendation.sourceFormat,
			action: selectedAction,
			origin: "homepage"
		});
		track("universal_handoff_started", {
			file_type: recommendation.sourceFormat,
			operation: selectedAction.operation,
			output_format: selectedAction.outputFormat ?? "same",
			tool_slug: selectedAction.toolId,
			processing: selectedAction.processing
		});
		router.visit(selectedAction.route);
	};
	return /* @__PURE__ */ jsx(FileToolWorkspace, {
		state: error ? "validation-error" : recommendation ? "success" : "configured",
		className: "overflow-visible rounded-none border-0 bg-transparent p-0 shadow-none sm:p-0",
		children: !file ? /* @__PURE__ */ jsxs("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ jsx(FileDropZone, {
					className: "border-brand-secondary",
					media: /* @__PURE__ */ jsx("img", {
						src: "/images/upload-file.png",
						alt: "",
						width: 428,
						height: 233,
						className: "h-20 w-auto sm:h-24"
					}),
					onFiles: choose,
					accept: ".pdf,.jpg,.jpeg,.docx",
					title: "",
					actionLabel: "Upload your file",
					actionIcon: /* @__PURE__ */ jsx(Upload, {
						"aria-hidden": "true",
						size: 17
					}),
					hint: "drop or paste a file here",
					showOr: false,
					"aria-label": "Upload a PDF, JPG, or Word file"
				}),
				error && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-500",
					children: error
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "text-center text-sm text-slate-600",
					children: ["Looking for something specific? ", /* @__PURE__ */ jsx(Link, {
						href: "/pdf",
						className: "font-semibold text-brand-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
						children: "Browse all tools"
					})]
				})
			]
		}) : /* @__PURE__ */ jsxs("div", {
			className: "mx-auto max-w-4xl space-y-4",
			children: [
				/* @__PURE__ */ jsx(FileSummary, {
					file,
					recommendation,
					checking,
					onChoose: choose,
					onRemove: reset
				}),
				error && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-500",
					children: error
				}),
				recommendation && /* @__PURE__ */ jsx(ActionDiscovery, {
					groups: recommendation.groups,
					visibleActions: initialActions.visible,
					total: initialActions.total,
					hasMore: initialActions.hasMore,
					expanded,
					onToggleExpanded: () => setExpanded((value) => !value),
					selectedActionKey,
					onSelect: selectAction,
					formatNoun,
					selectedAction,
					handingOff,
					onContinue: go
				})
			]
		})
	});
}
// resources/js/pages/home.tsx
function Home({ fileActionManifest, toolGroups, ads, seo }) {
	return /* @__PURE__ */ jsxs(AppLayout, { children: [
		/* @__PURE__ */ jsx(SeoHead, { seo }),
		/* @__PURE__ */ jsx("section", {
			className: "bg-(--background)",
			children: /* @__PURE__ */ jsxs(SiteContainer, {
				className: "py-6 text-center sm:py-8",
				children: [
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold tracking-tight sm:text-4xl",
						children: "Free Online PDF Editor & Converter"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mx-auto mt-2 max-w-xl text-base text-slate-600",
						children: "Convert, edit, compress, merge, split, and sign PDFs in your browser. Every app is free to try, with nothing to install."
					}),
					/* @__PURE__ */ jsx("div", {
						className: "mt-8 text-left",
						children: /* @__PURE__ */ jsx(AdRailLayout, {
							ads,
							children: /* @__PURE__ */ jsxs("div", { children: [
								/* @__PURE__ */ jsx(UniversalFileWorkspace, { manifest: fileActionManifest }),
								/* @__PURE__ */ jsx(AdSlot, {
									placement: "tool-top",
									config: ads
								}),
								/* @__PURE__ */ jsx(HowItWorks, {})
							] })
						})
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(FeaturedTools, {
			groups: toolGroups,
			ads
		}),
		/* @__PURE__ */ jsx(SiteFeatures, {})
	] });
}
export { Home as default };
