import { useEffect, useReducer, useRef, useState } from "react";
import { Link, useForm } from "@inertiajs/react";
import { D as ChevronRight, E as ChevronLeft, In as cn, Nn as X, T as ChevronDown, Xt as Plus, Y as FileText, it as GripVertical, o as ArrowDownUp, rn as RotateCw, wn as Trash2, xt as LayoutGrid, yt as Layers } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, c as ProgressLabel, g as FileWorkflowActions, i as ToolToolbarDivider, l as ProgressValue, n as ToolSegmentedControl, o as ToolProgressPanel, r as ToolToolbarButton, s as Progress, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileDropZone } from "./file-drop-zone-CUxa5uPP.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { a as renderPdfPage, r as usePdfPreview, t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
// resources/js/components/tools/pdf/merge-file-preview.tsx
function MergeFilePreview({ file }) {
	const { getDocument } = usePdfPreview();
	const frame = useRef(null);
	const [visible, setVisible] = useState(false);
	const [source, setSource] = useState(null);
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		const element = frame.current;
		if (!element) return;
		const observer = new IntersectionObserver((entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				setVisible(true);
				observer.disconnect();
			}
		}, { rootMargin: "200px" });
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	useEffect(() => {
		if (!visible) return;
		let cancelled = false;
		getDocument(file).then((document) => renderPdfPage(document.pdf, 1, 260)).then((thumbnail) => {
			if (!cancelled) setSource(thumbnail);
		}).catch(() => {
			if (!cancelled) setFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, [
		visible,
		file,
		getDocument
	]);
	return /* @__PURE__ */ jsx("div", {
		ref: frame,
		className: "grid aspect-[3/4] place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white",
		children: source ? /* @__PURE__ */ jsx("img", {
			src: source,
			alt: `First page of ${file.name}`,
			loading: "lazy",
			className: "h-full w-full object-contain"
		}) : failed ? /* @__PURE__ */ jsxs("span", {
			className: "grid place-items-center gap-1 px-2 text-center text-slate-400",
			children: [/* @__PURE__ */ jsx(FileText, {
				"aria-hidden": "true",
				size: 22
			}), /* @__PURE__ */ jsx("span", {
				className: "text-[10px] font-semibold uppercase tracking-wide",
				children: "No preview"
			})]
		}) : /* @__PURE__ */ jsx("span", { className: "size-6 animate-pulse rounded bg-slate-200" })
	});
}
// resources/js/components/tools/pdf/merge-file-card.tsx
function MergeFileCard({ file, index, total, disabled, onMove, onRemove }) {
	const [dragging, setDragging] = useState(false);
	return /* @__PURE__ */ jsxs("li", {
		draggable: !disabled,
		onDragStart: (event) => {
			event.dataTransfer.setData("text/plain", String(index));
			event.dataTransfer.effectAllowed = "move";
			setDragging(true);
		},
		onDragEnd: () => setDragging(false),
		onDragOver: (event) => event.preventDefault(),
		onDrop: (event) => {
			event.preventDefault();
			const payload = event.dataTransfer.getData("text/plain");
			if (payload === "") return;
			const from = Number(payload);
			if (Number.isInteger(from) && from >= 0) onMove(from, index);
		},
		className: cn("group flex w-full flex-col rounded-xl border bg-white p-3 transition sm:w-60", dragging && "opacity-60 ring-2 ring-brand-secondary"),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white",
					children: [/* @__PURE__ */ jsx(GripVertical, {
						"aria-hidden": "true",
						size: 12,
						className: "-ml-0.5 opacity-60"
					}), index + 1]
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					disabled,
					onClick: () => onRemove(index),
					"aria-label": `Remove ${file.name}`,
					className: "grid size-7 place-items-center rounded-md text-slate-400 transition-colors hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40",
					children: /* @__PURE__ */ jsx(X, {
						"aria-hidden": "true",
						size: 16
					})
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-2",
				children: /* @__PURE__ */ jsx(MergeFilePreview, { file })
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 truncate rounded-md bg-brand-soft px-2 py-1 text-center text-xs font-semibold text-brand-ink",
				title: file.name,
				children: file.name
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-1 text-center text-[11px] text-slate-500",
				children: [
					formatFileSize(file.size),
					" · Position ",
					index + 1,
					" of ",
					total
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-2 flex items-center justify-between gap-1",
				children: [
					/* @__PURE__ */ jsx("button", {
						type: "button",
						disabled: disabled || index === 0,
						onClick: () => onMove(index, index - 1),
						"aria-label": `Move ${file.name} earlier`,
						className: "grid size-8 place-items-center rounded-md text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30",
						children: /* @__PURE__ */ jsx(ChevronLeft, {
							"aria-hidden": "true",
							size: 17
						})
					}),
					/* @__PURE__ */ jsx("span", {
						className: "text-[10px] font-semibold uppercase tracking-wide text-slate-400",
						children: "Drag to reorder"
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						disabled: disabled || index === total - 1,
						onClick: () => onMove(index, index + 1),
						"aria-label": `Move ${file.name} later`,
						className: "grid size-8 place-items-center rounded-md text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30",
						children: /* @__PURE__ */ jsx(ChevronRight, {
							"aria-hidden": "true",
							size: 17
						})
					})
				]
			})
		]
	});
}
// resources/js/components/tools/pdf/merge-file-grid.tsx
function MergeFileGrid({ files, disabled, maxFiles, maxFileSizeBytes, onAdd, onMove, onRemove }) {
	return /* @__PURE__ */ jsxs("ol", {
		"aria-label": "Merge order",
		className: "flex flex-wrap items-stretch justify-center gap-4",
		children: [files.map((file, index) => /* @__PURE__ */ jsx(MergeFileCard, {
			file,
			index,
			total: files.length,
			disabled,
			onMove,
			onRemove
		}, `${file.name}-${file.size}-${file.lastModified}-${index}`)), files.length < maxFiles && /* @__PURE__ */ jsx("li", {
			className: "w-full sm:w-60",
			children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: onAdd,
				disabled,
				className: "flex h-full min-h-56 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-(--surface)/70 px-4 py-8 text-center text-slate-500 transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40",
				children: [
					/* @__PURE__ */ jsx(Plus, {
						"aria-hidden": "true",
						size: 24
					}),
					/* @__PURE__ */ jsx("span", {
						className: "text-sm font-semibold",
						children: "Add more files"
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "text-[11px] text-slate-400",
						children: ["PDF up to ", formatFileSize(maxFileSizeBytes)]
					})
				]
			})
		})]
	});
}
// resources/js/components/tools/pdf/merge-page-thumbnail.tsx
function MergePageThumbnail({ pdf, pageNumber, fileName }) {
	const frame = useRef(null);
	const [visible, setVisible] = useState(false);
	const [source, setSource] = useState(null);
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		const element = frame.current;
		if (!element) return;
		const observer = new IntersectionObserver((entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				setVisible(true);
				observer.disconnect();
			}
		}, { rootMargin: "300px" });
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	useEffect(() => {
		if (!visible) return;
		let cancelled = false;
		renderPdfPage(pdf, pageNumber).then((thumbnail) => {
			if (!cancelled) setSource(thumbnail);
		}).catch(() => {
			if (!cancelled) setFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, [
		visible,
		pdf,
		pageNumber
	]);
	return /* @__PURE__ */ jsxs("li", {
		ref: frame,
		className: "min-w-0",
		children: [/* @__PURE__ */ jsx("div", {
			className: "grid aspect-[3/4] place-items-center overflow-hidden rounded-lg border bg-white",
			children: source ? /* @__PURE__ */ jsx("img", {
				src: source,
				alt: `${fileName}, page ${pageNumber}`,
				loading: "lazy",
				className: "h-full w-full object-contain"
			}) : failed ? /* @__PURE__ */ jsx("span", {
				className: "px-2 text-center text-[11px] text-slate-400",
				children: "Preview unavailable"
			}) : /* @__PURE__ */ jsx("span", { className: "size-6 animate-pulse rounded bg-slate-200" })
		}), /* @__PURE__ */ jsxs("p", {
			className: "mt-1.5 text-center text-[11px] font-semibold text-slate-500",
			children: ["Page ", pageNumber]
		})]
	});
}
// resources/js/components/tools/pdf/merge-pages-view.tsx
var fileKey = (file, index) => `${file.name}-${file.size}-${file.lastModified}-${index}`;
function MergePagesView({ files }) {
	const { getDocument } = usePdfPreview();
	const entries = useRef(/* @__PURE__ */ new Map());
	const mounted = useRef(true);
	const [, bump] = useReducer((value) => value + 1, 0);
	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, []);
	useEffect(() => {
		const pending = files.filter((file) => !entries.current.has(file));
		if (pending.length === 0) return;
		pending.forEach((file) => entries.current.set(file, "loading"));
		bump();
		pending.forEach((file) => {
			getDocument(file).then((document) => {
				if (!mounted.current) return;
				entries.current.set(file, {
					pdf: document.pdf,
					pageCount: document.pdf.numPages
				});
				bump();
			}).catch(() => {
				if (!mounted.current) return;
				entries.current.set(file, "error");
				bump();
			});
		});
	}, [files, getDocument]);
	if (files.length === 0) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-5xl",
		children: [/* @__PURE__ */ jsx("p", {
			className: "text-center text-sm text-slate-600",
			children: "Every page from every selected file, in merge order. Change the file order in the Files view."
		}), /* @__PURE__ */ jsx("div", {
			className: "mt-6 space-y-8",
			children: files.map((file, index) => {
				const entry = entries.current.get(file);
				const headingId = `merge-pages-${index}`;
				return /* @__PURE__ */ jsxs("section", {
					"aria-labelledby": headingId,
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1",
						children: [/* @__PURE__ */ jsxs("h2", {
							id: headingId,
							className: "min-w-0 truncate text-sm font-semibold text-brand-heading",
							children: [
								/* @__PURE__ */ jsxs("span", {
									className: "text-slate-400",
									children: [index + 1, "."]
								}),
								" ",
								file.name
							]
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs text-slate-500",
							children: entry === "error" ? "Preview unavailable" : entry === void 0 || entry === "loading" ? "Loading pages…" : `${entry.pageCount} ${entry.pageCount === 1 ? "page" : "pages"}`
						})]
					}), entry === "error" ? /* @__PURE__ */ jsx("p", {
						className: "mt-2 rounded-lg border bg-white p-4 text-sm text-slate-500",
						children: "This PDF could not be previewed. It may be password protected; unlock it before merging."
					}) : entry === void 0 || entry === "loading" ? /* @__PURE__ */ jsx("div", {
						className: "mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5",
						children: Array.from({ length: 5 }).map((_, placeholder) => /* @__PURE__ */ jsx("div", { className: "aspect-[3/4] animate-pulse rounded-lg border bg-white" }, placeholder))
					}) : /* @__PURE__ */ jsx("ol", {
						className: "mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5",
						children: Array.from({ length: entry.pageCount }, (_, page) => /* @__PURE__ */ jsx(MergePageThumbnail, {
							pdf: entry.pdf,
							pageNumber: page + 1,
							fileName: file.name
						}, page + 1))
					})]
				}, fileKey(file, index));
			})
		})]
	});
}
// resources/js/components/tools/pdf/merge-supporting-content.tsx
var faqs = [
	{
		question: "Can I choose the order of the PDFs?",
		answer: "Yes. The order of the file cards becomes the order of the merged document. Drag the cards or use Sort, then open Pages to review the complete sequence. The page order inside each individual PDF stays the same."
	},
	{
		question: "Does merging reduce PDF quality?",
		answer: "No rasterization is used. Pages are copied into a new PDF in their original form, so text, images and page geometry remain part of the PDF instead of being converted to screenshots."
	},
	{
		question: "Can I merge password-protected PDFs?",
		answer: "Encrypted PDFs are rejected. Unlock the PDF first with the Unlock PDF tool, then add the unlocked copy to the merge."
	},
	{
		question: "What happens with different page sizes?",
		answer: "Each page keeps its own size and orientation. A merged file can contain A4, Letter, portrait and landscape pages together; the pages are not resized to match one another."
	},
	{
		question: "When are my files deleted?",
		answer: "Uploaded copies and the merged PDF are removed from private temporary storage after the configured expiry. The private download link expires at the same time."
	},
	{
		question: "Do I need an account to merge PDFs?",
		answer: "No account, email address or sign-up is required. Add your files, merge them and download the result."
	}
];
function MergeSupportingContent({ limits }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "mx-auto max-w-3xl space-y-5",
		children: [
			/* @__PURE__ */ jsxs("section", {
				className: "rounded-lg bg-white p-5",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "text-lg font-semibold",
						children: "How to merge PDFs"
					}),
					/* @__PURE__ */ jsxs("ol", {
						className: "mt-2 list-decimal space-y-2 pl-5 text-md leading-6 text-slate-600",
						children: [
							/* @__PURE__ */ jsx("li", { children: "Add two or more PDFs by dragging them into the workspace or choosing them from your device." }),
							/* @__PURE__ */ jsx("li", { children: "Drag the file cards, or use Sort, to put the documents in the order you want." }),
							/* @__PURE__ */ jsx("li", { children: "Switch to Pages to check the complete page order across every file." }),
							/* @__PURE__ */ jsxs("li", { children: [
								"Select ",
								/* @__PURE__ */ jsx("strong", { children: "Merge PDFs" }),
								". Each PDF is checked before processing begins."
							] }),
							/* @__PURE__ */ jsxs("li", { children: [
								"Download ",
								/* @__PURE__ */ jsx("strong", { children: "merged.pdf" }),
								" from the private expiring link."
							] })
						]
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "mt-3 text-md leading-6 text-slate-500",
						children: [
							"Need to change the pages inside one PDF first? Use ",
							/* @__PURE__ */ jsx(Link, {
								href: "/pdf/rotate",
								className: "font-semibold text-[var(--link)] underline underline-offset-2",
								children: "Rotate PDF"
							}),
							", ",
							/* @__PURE__ */ jsx(Link, {
								href: "/pdf/extract-pages",
								className: "font-semibold text-[var(--link)] underline underline-offset-2",
								children: "Extract PDF Pages"
							}),
							" or ",
							/* @__PURE__ */ jsx(Link, {
								href: "/pdf/delete-pages",
								className: "font-semibold text-[var(--link)] underline underline-offset-2",
								children: "Delete PDF Pages"
							}),
							" before merging."
						]
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "rounded-lg bg-white p-5",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "text-lg font-semibold",
					children: "What the merge does"
				}), /* @__PURE__ */ jsxs("ul", {
					className: "mt-2 space-y-2 text-md leading-6 text-slate-600",
					children: [
						/* @__PURE__ */ jsx("li", { children: "Copies every page into a new PDF in the order of your file cards." }),
						/* @__PURE__ */ jsx("li", { children: "Keeps each page's original size, orientation and PDF content." }),
						/* @__PURE__ */ jsx("li", { children: "Leaves the original files on your device untouched." }),
						/* @__PURE__ */ jsxs("li", { children: [
							"Creates a new ",
							/* @__PURE__ */ jsx("strong", { children: "merged.pdf" }),
							"; it never overwrites an input file."
						] })
					]
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "rounded-lg bg-white p-5",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "text-lg font-semibold",
						children: "Before you merge"
					}),
					/* @__PURE__ */ jsxs("dl", {
						className: "mt-2 grid grid-cols-2 gap-3 text-md",
						children: [
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "text-slate-500",
								children: "Format"
							}), /* @__PURE__ */ jsx("dd", {
								className: "font-semibold",
								children: "PDF only"
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "text-slate-500",
								children: "Files"
							}), /* @__PURE__ */ jsxs("dd", {
								className: "font-semibold",
								children: ["2–", limits.maxFiles]
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "text-slate-500",
								children: "Per file"
							}), /* @__PURE__ */ jsxs("dd", {
								className: "font-semibold",
								children: ["Up to ", formatFileSize(limits.maxFileSizeBytes)]
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "text-slate-500",
								children: "Combined"
							}), /* @__PURE__ */ jsxs("dd", {
								className: "font-semibold",
								children: ["Up to ", formatFileSize(limits.maxOperationSizeBytes)]
							})] })
						]
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "mt-3 text-md leading-6 text-slate-500",
						children: [
							"Password-protected PDFs must be ",
							/* @__PURE__ */ jsx(Link, {
								href: "/pdf/unlock",
								className: "font-semibold text-[var(--link)] underline underline-offset-2",
								children: "unlocked first"
							}),
							". Invalid, corrupt or encrypted files are rejected before merging."
						]
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "rounded-lg bg-slate-50 p-5",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "font-semibold",
					children: "Common uses"
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						"Monthly reports",
						"Signed contracts",
						"Scanned paperwork",
						"Application packs",
						"Portfolios",
						"Meeting notes"
					].map((use) => /* @__PURE__ */ jsx("span", {
						className: "rounded-full border bg-white px-3 py-1.5 text-sm font-medium text-slate-600",
						children: use
					}, use))
				})]
			}),
			/* @__PURE__ */ jsx(ToolFaq, { faqs })
		]
	});
}
// resources/js/pages/tools/pdf/merge.tsx
var sortOptions = [
	{
		value: "name-asc",
		label: "Name (A–Z)"
	},
	{
		value: "name-desc",
		label: "Name (Z–A)"
	},
	{
		value: "size-asc",
		label: "Size (smallest first)"
	},
	{
		value: "size-desc",
		label: "Size (largest first)"
	}
];
var toolId = "merge-pdf";
function Merge({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const form = useForm({ files: [] });
	const [clientError, setClientError] = useState("");
	const [serverErrors, setServerErrors] = useState([]);
	const [result, setResult] = useState(flash?.mergeResult ?? null);
	const [stage, setStage] = useState("idle");
	const [progressOpen, setProgressOpen] = useState(false);
	const [view, setView] = useState("files");
	const [sortOpen, setSortOpen] = useState(false);
	const [addMenuOpen, setAddMenuOpen] = useState(false);
	const [announcement, setAnnouncement] = useState("");
	const fileInput = useRef(null);
	const files = form.data.files;
	const total = files.reduce((sum, file) => sum + file.size, 0);
	const canMerge = files.length >= limits.minFiles && !form.processing;
	const interstitialVisible = !result && files.length > 0 && stage === "idle" && !form.processing;
	useEffect(() => track("tool_viewed", { tool: "pdf_merge" }), []);
	useEffect(() => {
		const value = flash?.mergeResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.mergeResult]);
	useEffect(() => {
		if (files.length === 0 && view === "pages") setView("files");
	}, [files.length, view]);
	const clearFeedback = () => {
		setClientError("");
		setServerErrors([]);
		form.clearErrors();
	};
	const addFiles = (incoming) => {
		if (incoming.length === 0) return;
		clearFeedback();
		setResult(null);
		const next = [...files, ...incoming];
		if (incoming.find((file) => file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf"))) return setClientError("Please select PDF files only.");
		if (incoming.some((file) => file.size > limits.maxFileSizeBytes)) return setClientError(`Each PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`);
		if (next.length > limits.maxFiles) return setClientError(`You can merge up to ${limits.maxFiles} PDFs at once.`);
		if (next.reduce((sum, file) => sum + file.size, 0) > limits.maxOperationSizeBytes) return setClientError(`The combined size must not exceed ${formatFileSize(limits.maxOperationSizeBytes)}.`);
		form.setData("files", next);
		setAnnouncement(`${incoming.length} ${incoming.length === 1 ? "file" : "files"} added to the merge order.`);
	};
	const move = (from, to) => {
		if (from === to || from < 0 || to < 0 || from >= files.length || to >= files.length) return;
		const next = [...files];
		const [item] = next.splice(from, 1);
		next.splice(to, 0, item);
		form.setData("files", next);
		setAnnouncement(`Moved ${item.name} to position ${to + 1} of ${next.length}.`);
	};
	const removeFile = (index) => {
		const removed = files[index];
		clearFeedback();
		form.setData("files", files.filter((_, position) => position !== index));
		setAnnouncement(`${removed?.name ?? "File"} removed from the merge order.`);
	};
	const clearFiles = () => {
		clearFeedback();
		setResult(null);
		setView("files");
		form.setData("files", []);
		setAnnouncement("All files removed.");
	};
	const applySort = (mode) => {
		clearFeedback();
		const next = [...files].sort((first, second) => {
			if (mode === "name-asc") return first.name.localeCompare(second.name, void 0, {
				numeric: true,
				sensitivity: "base"
			});
			if (mode === "name-desc") return second.name.localeCompare(first.name, void 0, {
				numeric: true,
				sensitivity: "base"
			});
			if (mode === "size-asc") return first.size - second.size;
			return second.size - first.size;
		});
		form.setData("files", next);
		setAnnouncement(`Files sorted by ${sortOptions.find((option) => option.value === mode)?.label ?? mode}.`);
	};
	const submit = (event) => {
		event.preventDefault();
		clearFeedback();
		setResult(null);
		if (files.length < limits.minFiles) return setClientError(`Choose at least ${limits.minFiles} PDFs.`);
		setProgressOpen(true);
		setStage("uploading");
		track("tool_started", {
			tool: "pdf_merge",
			file_count: String(files.length)
		});
		form.post("/pdf/merge", {
			forceFormData: true,
			preserveScroll: true,
			onStart: () => setStage("uploading"),
			onProgress: (progress) => {
				if ((progress?.percentage ?? 0) >= 100) setStage("merging");
			},
			onSuccess: (page) => {
				const value = page.props.flash?.mergeResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "pdf_merge",
						file_count: String(value.pageCount),
						page_count: String(value.pageCount)
					});
				} else setServerErrors(["The server completed the request but did not return a merged PDF. Please try again."]);
			},
			onError: (errors) => {
				const messages = Object.values(errors).filter((message) => typeof message === "string");
				setServerErrors(messages.length ? Array.from(new Set(messages)) : ["We could not merge these PDFs. Please try again."]);
				track("tool_failed", {
					tool: "pdf_merge",
					failure_category: "validation_or_processing"
				});
			},
			onFinish: () => setStage("idle")
		});
	};
	const reset = () => {
		form.reset();
		form.setData("files", []);
		form.clearErrors();
		clearFeedback();
		setResult(null);
		setStage("idle");
		setProgressOpen(false);
		setView("files");
		setAnnouncement("");
		window.requestAnimationFrame(() => document.querySelector("[data-merge-upload]")?.focus());
	};
	const closeProgress = () => {
		if (form.processing) return;
		if (result) {
			reset();
			return;
		}
		setProgressOpen(false);
	};
	const downloadMerged = (event) => {
		event.preventDefault();
		track("download_started", { tool: "pdf_merge" });
		if (result) {
			const link = document.createElement("a");
			link.href = result.downloadUrl;
			link.rel = "noopener";
			document.body.appendChild(link);
			link.click();
			link.remove();
		}
	};
	const openPicker = () => fileInput.current?.click();
	const dialogResult = result ? {
		summary: `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"} · ${formatFileSize(result.fileSize)}`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [{
			label: "Pages",
			value: String(result.pageCount)
		}],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download merged PDF",
		expiresAt: result.expiresAt
	} : null;
	const submitLabel = stage === "merging" ? "Merging PDFs…" : stage === "uploading" ? "Uploading PDFs…" : "Merge PDFs";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "merge-form",
		disabled: !canMerge,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/merge",
				acceptedFormats: ["pdf"],
				toolId: "merge-pdf",
				onClaim: (file) => addFiles([file])
			}),
			/* @__PURE__ */ jsx("input", {
				ref: fileInput,
				type: "file",
				accept: "application/pdf,.pdf",
				multiple: true,
				className: "sr-only",
				tabIndex: -1,
				"aria-hidden": "true",
				onChange: (event) => {
					const incoming = Array.from(event.target.files ?? []);
					event.target.value = "";
					addFiles(incoming);
				}
			}),
			/* @__PURE__ */ jsx(ToolWorkbench, {
				title: tool.name,
				description: "Combine PDFs in the exact order you choose.",
				ads,
				actions: result ? void 0 : submitButton,
				toolbar: result ? void 0 : /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx(ToolSegmentedControl, {
						label: "File view",
						value: view,
						onChange: (value) => setView(value),
						options: [{
							value: "files",
							label: "Files",
							icon: /* @__PURE__ */ jsx(Layers, {
								"aria-hidden": "true",
								size: 15
							})
						}, {
							value: "pages",
							label: "Pages",
							icon: /* @__PURE__ */ jsx(LayoutGrid, {
								"aria-hidden": "true",
								size: 15
							}),
							disabled: files.length === 0
						}]
					}),
					/* @__PURE__ */ jsx(ToolToolbarDivider, {}),
					/* @__PURE__ */ jsxs("div", {
						className: "inline-flex h-9 shrink-0 items-center overflow-hidden rounded-lg border bg-white",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: openPicker,
							disabled: form.processing,
							className: "inline-flex h-full items-center gap-1.5 px-3 text-sm font-semibold text-brand-strong transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40",
							children: "Add files"
						}), /* @__PURE__ */ jsxs(Popover, {
							open: addMenuOpen,
							onOpenChange: setAddMenuOpen,
							children: [/* @__PURE__ */ jsx(PopoverTrigger, {
								asChild: true,
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									"aria-label": "More file options",
									className: "grid h-full w-8 place-items-center border-l text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary disabled:opacity-40",
									disabled: form.processing,
									children: /* @__PURE__ */ jsx(ChevronDown, {
										"aria-hidden": "true",
										size: 15
									})
								})
							}), /* @__PURE__ */ jsxs(PopoverContent, {
								className: "w-60 p-1",
								align: "start",
								children: [
									/* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => {
											setAddMenuOpen(false);
											openPicker();
										},
										className: "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
										children: [/* @__PURE__ */ jsx(Plus, {
											"aria-hidden": "true",
											size: 15
										}), "From your device"]
									}),
									/* @__PURE__ */ jsx("div", { className: "my-1 h-px bg-slate-200" }),
									/* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => {
											setAddMenuOpen(false);
											clearFiles();
										},
										disabled: files.length === 0 || form.processing,
										className: "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-40",
										children: [/* @__PURE__ */ jsx(Trash2, {
											"aria-hidden": "true",
											size: 15
										}), "Remove all files"]
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						"aria-disabled": "true",
						"aria-describedby": "rotate-unavailable",
						title: "Page rotation is available in the Rotate PDF tool",
						className: "hidden h-9 shrink-0 cursor-not-allowed items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-slate-400 sm:inline-flex",
						children: [/* @__PURE__ */ jsx(RotateCw, {
							"aria-hidden": "true",
							size: 16
						}), "Rotate"]
					}),
					/* @__PURE__ */ jsx("span", {
						id: "rotate-unavailable",
						className: "sr-only",
						children: "Page rotation is available in the Rotate PDF tool."
					}),
					/* @__PURE__ */ jsxs(Popover, {
						open: sortOpen,
						onOpenChange: setSortOpen,
						children: [/* @__PURE__ */ jsx(PopoverTrigger, {
							asChild: true,
							children: /* @__PURE__ */ jsx(ToolToolbarButton, {
								icon: /* @__PURE__ */ jsx(ArrowDownUp, {
									"aria-hidden": "true",
									size: 16
								}),
								disabled: form.processing || files.length < 2,
								"aria-haspopup": "dialog",
								"aria-expanded": sortOpen,
								children: "Sort"
							})
						}), /* @__PURE__ */ jsxs(PopoverContent, {
							className: "w-56 p-1",
							align: "start",
							children: [/* @__PURE__ */ jsx("p", {
								className: "px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: "Reorder files"
							}), sortOptions.map((option) => /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => {
									applySort(option.value);
									setSortOpen(false);
								},
								className: "flex w-full items-center rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
								children: option.label
							}, option.value))]
						})]
					}),
					/* @__PURE__ */ jsxs(ToolToolbarStat, { children: [
						files.length,
						" ",
						files.length === 1 ? "file" : "files",
						" · ",
						formatFileSize(total)
					] })
				] }),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsx(MergeSupportingContent, { limits }),
				related: relatedTools.length > 0 ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("h2", {
					className: "text-2xl font-bold",
					children: "Related tools"
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-5",
					children: /* @__PURE__ */ jsx(ToolGrid, { tools: relatedTools })
				})] }) : void 0,
				children: progressOpen ? /* @__PURE__ */ jsx(ToolProgressPanel, {
					toolId,
					open: progressOpen,
					label: "Merging PDFs",
					steps: [
						{ title: "Uploading PDFs" },
						{ title: "Merging and verifying" },
						{ title: "Ready to download" }
					],
					stage: stage === "merging" ? "processing" : stage,
					progress: form.progress?.percentage ?? null,
					summary: `${files.length} ${files.length === 1 ? "PDF" : "PDFs"} · ${formatFileSize(total)}`,
					result: dialogResult,
					errors: serverErrors,
					ttlMinutes: limits.ttlMinutes,
					onClose: closeProgress,
					onDownload: downloadMerged,
					actions: /* @__PURE__ */ jsx(FileWorkflowActions, {
						file: null,
						sourceFormat: null,
						manifest: fileActionManifest,
						currentToolId: toolId,
						layout: "stacked",
						startAgainLabel: "Merge more PDFs",
						onStartAgain: reset
					}),
					readyTitle: "Your merged PDF is ready",
					errorTitle: "The PDFs were not merged"
				}) : /* @__PURE__ */ jsx(Fragment$1, { children: /* @__PURE__ */ jsx(PdfPreviewProvider, { children: /* @__PURE__ */ jsxs("div", {
					className: "mx-auto max-w-5xl",
					onDragOver: (event) => {
						if (event.dataTransfer.types.includes("Files")) event.preventDefault();
					},
					onDrop: (event) => {
						if (event.dataTransfer.files.length === 0 || form.processing) return;
						event.preventDefault();
						addFiles(Array.from(event.dataTransfer.files));
					},
					children: [/* @__PURE__ */ jsxs("form", {
						id: "merge-form",
						onSubmit: submit,
						children: [
							files.length === 0 ? /* @__PURE__ */ jsxs("div", {
								"data-merge-upload": true,
								tabIndex: -1,
								className: "mx-auto max-w-2xl outline-none",
								children: [/* @__PURE__ */ jsx(FileDropZone, {
									variant: "hero",
									onFiles: addFiles,
									accept: "application/pdf,.pdf",
									multiple: true,
									disabled: form.processing,
									"aria-label": "Upload PDF files"
								}), /* @__PURE__ */ jsxs("p", {
									className: "mt-3 text-center text-xs text-slate-500",
									children: [
										"PDF only · up to ",
										limits.maxFiles,
										" files · ",
										formatFileSize(limits.maxFileSizeBytes),
										" each"
									]
								})]
							}) : view === "pages" ? /* @__PURE__ */ jsx(MergePagesView, { files }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
								/* @__PURE__ */ jsx("p", {
									className: "text-center text-sm text-slate-600",
									children: "Press and move your files to rearrange them in the order you need."
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-6",
									children: /* @__PURE__ */ jsx(MergeFileGrid, {
										files,
										disabled: form.processing,
										maxFiles: limits.maxFiles,
										maxFileSizeBytes: limits.maxFileSizeBytes,
										onAdd: openPicker,
										onMove: move,
										onRemove: removeFile
									})
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "mt-4 text-center text-xs text-slate-500",
									children: [
										"PDF only · up to ",
										limits.maxFiles,
										" files · ",
										formatFileSize(limits.maxFileSizeBytes),
										" each"
									]
								})
							] }),
							(clientError || serverErrors.length > 0) && /* @__PURE__ */ jsxs("div", {
								"aria-live": "assertive",
								className: "mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "font-semibold",
										children: "The PDFs were not merged."
									}),
									clientError && /* @__PURE__ */ jsx("p", {
										className: "mt-1",
										children: clientError
									}),
									serverErrors.length > 0 && /* @__PURE__ */ jsx("ul", {
										className: "mt-1 list-disc space-y-1 pl-5",
										children: serverErrors.map((message) => /* @__PURE__ */ jsx("li", { children: message }, message))
									})
								]
							}),
							stage === "uploading" && form.progress && /* @__PURE__ */ jsxs(Progress, {
								value: form.progress.percentage ?? 0,
								className: "mt-4 w-full",
								children: [/* @__PURE__ */ jsx(ProgressLabel, { children: "Upload progress" }), /* @__PURE__ */ jsx(ProgressValue, {})]
							}),
							form.processing && stage === "merging" && /* @__PURE__ */ jsx("p", {
								role: "status",
								"aria-live": "polite",
								className: "mt-4 text-center text-sm font-semibold text-slate-600",
								children: "Merging your PDFs…"
							}),
							/* @__PURE__ */ jsx("div", {
								className: "mt-6 flex flex-col items-center gap-3",
								children: /* @__PURE__ */ jsx("button", {
									type: "submit",
									form: "merge-form",
									disabled: !canMerge,
									className: "inline-flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden",
									children: submitLabel
								})
							})
						]
					}), /* @__PURE__ */ jsx("p", {
						"aria-live": "polite",
						className: "sr-only",
						children: announcement
					})]
				}) }) })
			}),
			/* @__PURE__ */ jsx(FloatingInterstitial, {
				placement: "tool-interstitial",
				config: ads,
				visible: interstitialVisible
			})
		]
	});
}
export { Merge as default };
