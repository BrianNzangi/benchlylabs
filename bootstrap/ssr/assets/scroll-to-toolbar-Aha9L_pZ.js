import { In as cn, Y as FileText, q as FilePlus2, wn as Trash2 } from "./theme-toggle-BktovN-m.js";
import { t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { t as FileDropZone } from "./file-drop-zone-CUxa5uPP.js";
import { c as ProgressLabel, l as ProgressValue, s as Progress } from "./tool-workbench-BqjHlWB5.js";
import { a as renderPdfPage, i as openPdfDocument, n as useOptionalPdfPreview } from "./pdf-preview-provider-DDKdKVZA.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState } from "react";
// resources/js/components/tools/tool-file-preview.tsx
/**
* Lazy first-page preview shared by the single-file workbench tools. DOCX and
* other non-PDF inputs fall back to a document icon instead of attempting a
* PDF.js render.
*/
function ToolFilePreview({ file, format, rotation = 0, className, alt, page = 1 }) {
	const preview = useOptionalPdfPreview();
	const frame = useRef(null);
	const localDocument = useRef(null);
	const [visible, setVisible] = useState(false);
	const [source, setSource] = useState(null);
	const [failed, setFailed] = useState(false);
	const isPdf = Boolean(file && (format === "pdf" || file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")));
	const openLocally = useCallback((next) => {
		if (localDocument.current?.file === next) return localDocument.current.promise;
		if (localDocument.current) {
			const previous = localDocument.current.promise;
			localDocument.current = null;
			previous.then((document) => document.destroy()).catch(() => {});
		}
		const promise = openPdfDocument(next);
		localDocument.current = {
			file: next,
			promise
		};
		return promise;
	}, []);
	useEffect(() => () => {
		if (localDocument.current) {
			const { promise } = localDocument.current;
			localDocument.current = null;
			promise.then((document) => document.destroy()).catch(() => {});
		}
	}, []);
	useEffect(() => {
		setSource(null);
		setFailed(false);
		setVisible(false);
	}, [file, page]);
	useEffect(() => {
		const element = frame.current;
		if (!element || !isPdf) return;
		const observer = new IntersectionObserver((entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				setVisible(true);
				observer.disconnect();
			}
		}, { rootMargin: "200px" });
		observer.observe(element);
		return () => observer.disconnect();
	}, [
		file,
		isPdf,
		page
	]);
	useEffect(() => {
		if (!visible || !file || !isPdf) return;
		let cancelled = false;
		(preview ? preview.getDocument(file) : openLocally(file)).then((document) => renderPdfPage(document.pdf, page, 320)).then((thumbnail) => {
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
		preview,
		openLocally,
		isPdf,
		page
	]);
	const style = rotation === 0 ? void 0 : { transform: `rotate(${rotation}deg)` };
	return /* @__PURE__ */ jsx("div", {
		ref: frame,
		"data-tool-file-preview": true,
		className: cn("grid aspect-[3/4] place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white", className),
		children: source ? /* @__PURE__ */ jsx("img", {
			src: source,
			alt: alt ?? `Page ${page} of ${file?.name ?? "file"}`,
			loading: "lazy",
			style,
			className: "h-full w-full object-contain transition-transform"
		}) : failed || !isPdf ? /* @__PURE__ */ jsxs("span", {
			className: "grid place-items-center gap-1 px-2 text-center text-slate-400",
			children: [
				/* @__PURE__ */ jsx(FileText, {
					"aria-hidden": "true",
					size: 28
				}),
				/* @__PURE__ */ jsx("span", {
					className: "text-[10px] font-semibold uppercase tracking-wide",
					children: file ? format?.toUpperCase() ?? "File" : "No file"
				}),
				!isPdf && file && /* @__PURE__ */ jsx("span", {
					className: "text-[10px]",
					children: "No preview"
				})
			]
		}) : /* @__PURE__ */ jsx("span", { className: "size-6 animate-pulse rounded bg-slate-200" })
	});
}
// resources/js/components/tools/tool-single-file-stage.tsx
/**
* Upload → selected file → inspected summary surface used by the single-file
* PDF tools. The page keeps ownership of the form and request logic.
*/
function ToolSingleFileStage({ file, format, accept, disabled = false, inspection = null, onChoose, onReplace, onRemove, progress = null, rotation = 0, overlay, notes, showPreview = true, className, children }) {
	if (!file && !inspection) return /* @__PURE__ */ jsxs("div", {
		"data-tool-upload": true,
		tabIndex: -1,
		className: cn("mx-auto max-w-2xl outline-none", className),
		children: [
			/* @__PURE__ */ jsx(FileDropZone, {
				variant: "hero",
				onFiles: onChoose,
				accept,
				disabled,
				"aria-label": "Upload your file"
			}),
			notes && /* @__PURE__ */ jsx("p", {
				className: "mt-3 text-center text-xs text-slate-500",
				children: notes
			}),
			children
		]
	});
	const filename = inspection?.filename ?? file?.name ?? "Selected file";
	const pages = inspection?.pageCount;
	const size = inspection?.fileSize ?? file?.size ?? 0;
	return /* @__PURE__ */ jsxs("div", {
		"data-tool-upload": true,
		tabIndex: -1,
		className: cn("mx-auto max-w-2xl space-y-4 outline-none", className),
		children: [/* @__PURE__ */ jsxs("section", {
			"aria-busy": progress != null,
			className: "rounded-xl border bg-white p-4 sm:p-5",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-4 sm:flex-row sm:items-start",
					children: [showPreview && /* @__PURE__ */ jsxs("div", {
						className: "relative mx-auto w-32 shrink-0 sm:mx-0",
						children: [/* @__PURE__ */ jsx(ToolFilePreview, {
							file,
							format,
							rotation
						}), overlay && /* @__PURE__ */ jsx("span", {
							className: "absolute inset-x-1 bottom-1 rounded-md bg-slate-950/80 px-2 py-1 text-center text-[11px] font-semibold text-white",
							children: overlay
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "truncate font-semibold",
								title: filename,
								children: filename
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "mt-1 text-sm text-slate-500",
								children: [
									format?.toUpperCase() ?? "File",
									" · ",
									formatFileSize(size),
									pages != null && /* @__PURE__ */ jsxs(Fragment, { children: [
										" · ",
										pages,
										" ",
										pages === 1 ? "page" : "pages"
									] })
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "mt-3 flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ jsxs("label", {
									className: "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border bg-white px-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-secondary",
									children: [
										/* @__PURE__ */ jsx(FilePlus2, {
											"aria-hidden": "true",
											size: 15
										}),
										"Replace file",
										/* @__PURE__ */ jsx("input", {
											type: "file",
											accept,
											disabled,
											className: "sr-only",
											onChange: (event) => {
												const replacement = event.target.files?.[0];
												if (replacement) onReplace(replacement);
												event.currentTarget.value = "";
											}
										})
									]
								}), /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: onRemove,
									disabled,
									className: "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40",
									children: [/* @__PURE__ */ jsx(Trash2, {
										"aria-hidden": "true",
										size: 15
									}), "Remove"]
								})]
							})
						]
					})]
				}),
				progress != null && /* @__PURE__ */ jsxs(Progress, {
					value: progress,
					className: "mt-4 w-full",
					children: [/* @__PURE__ */ jsx(ProgressLabel, { children: "Upload progress" }), /* @__PURE__ */ jsx(ProgressValue, {})]
				}),
				inspection && /* @__PURE__ */ jsxs("div", {
					className: "mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-(--background) px-3 py-2 text-sm text-slate-600",
					children: [
						inspection.pageCount != null && /* @__PURE__ */ jsxs("span", { children: [
							/* @__PURE__ */ jsx("strong", {
								className: "font-semibold text-brand-strong",
								children: inspection.pageCount
							}),
							" ",
							inspection.pageCount === 1 ? "page" : "pages"
						] }),
						/* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx("strong", {
							className: "font-semibold text-brand-strong",
							children: formatFileSize(inspection.fileSize)
						}) }),
						/* @__PURE__ */ jsx("span", {
							className: "truncate text-slate-500",
							title: inspection.filename,
							children: inspection.filename
						})
					]
				})
			]
		}), children]
	});
}
// resources/js/lib/scroll-to-toolbar.ts
/**
* Returns the visitor to the tool header and toolbar once a file finishes
* inspecting. Tool pages call this from the inspect request's onSuccess.
*/
function scrollToToolbar() {
	if (typeof window === "undefined") return;
	const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	window.scrollTo({
		top: 0,
		behavior: reduceMotion ? "auto" : "smooth"
	});
}
export { ToolSingleFileStage as n, ToolFilePreview as r, scrollToToolbar as t };
