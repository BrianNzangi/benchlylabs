import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { In as cn, Q as Files, Tn as Type, Wt as Move, dn as Settings2, q as FilePlus2, x as Check } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, i as ToolToolbarDivider, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { n as ToolSingleFileStage, r as ToolFilePreview, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { i as ToolSelectField, r as ToolOptionCards, t as ToolField } from "./tool-settings-GEfU9vum.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { t as parsePageRange } from "./page-range-C08xfVsi.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/watermark.tsx
var toolId = "pdf-watermark";
var positions = [
	{
		value: "top-left",
		label: "Top left",
		area: "items-start justify-start"
	},
	{
		value: "top-center",
		label: "Top center",
		area: "items-start justify-center"
	},
	{
		value: "top-right",
		label: "Top right",
		area: "items-start justify-end"
	},
	{
		value: "center",
		label: "Center",
		area: "items-center justify-center"
	},
	{
		value: "bottom-left",
		label: "Bottom left",
		area: "items-end justify-start"
	},
	{
		value: "bottom-center",
		label: "Bottom center",
		area: "items-end justify-center"
	},
	{
		value: "bottom-right",
		label: "Bottom right",
		area: "items-end justify-end"
	}
];
function Watermark({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		scope: "all",
		selection: "",
		text: "CONFIDENTIAL",
		position: "center",
		rotation: -45,
		font_size: 48,
		opacity: .25
	});
	const [inspection, setInspection] = useState(flash?.watermarkInspection ?? null);
	const [result, setResult] = useState(flash?.watermarkResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	const selectedPages = useMemo(() => inspection && process.data.scope === "selected" ? parsePageRange(process.data.selection, inspection.pageCount) : [], [
		inspection,
		process.data.scope,
		process.data.selection
	]);
	const watermarkedCount = inspection ? process.data.scope === "all" ? inspection.pageCount : selectedPages.length : 0;
	const previewPosition = positions.find((item) => item.value === process.data.position)?.area ?? "items-center justify-center";
	const pageNumbers = useMemo(() => Array.from({ length: inspection?.pageCount ?? 0 }, (_, index) => index + 1), [inspection?.pageCount]);
	const selectedPageSet = useMemo(() => new Set(selectedPages), [selectedPages]);
	const previewFontSize = Math.max(10, process.data.font_size * .25);
	const positionLabel = positions.find((item) => item.value === process.data.position)?.label ?? "Center";
	const styleLabel = `${process.data.rotation}° · ${process.data.font_size}pt · ${Math.round(process.data.opacity * 100)}%`;
	useEffect(() => track("tool_viewed", { tool: "pdf-watermark" }), []);
	useEffect(() => {
		if (flash?.watermarkInspection) {
			setInspection(flash.watermarkInspection);
			process.setData((data) => ({
				...data,
				operation: flash.watermarkInspection.operation,
				capability: flash.watermarkInspection.capability
			}));
		}
	}, [flash?.watermarkInspection]);
	useEffect(() => {
		const value = flash?.watermarkResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.watermarkResult]);
	const collectErrors = (values) => setErrors(Object.values(values).filter((value) => typeof value === "string"));
	const choose = (files, format = "pdf") => {
		const file = files[0];
		setErrors([]);
		setInspection(null);
		setResult(null);
		upload.setData("file", null);
		process.reset();
		setSourceFormat(null);
		if (!file) return;
		if (file.size > limits.maxFileSizeBytes) return setErrors([`The PDF must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
		if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return setErrors(["Please choose a PDF file."]);
		upload.setData("file", file);
		setSourceFormat(format);
		inspect(file);
	};
	const inspect = (file) => {
		setErrors([]);
		track("tool_started", { tool: "pdf-watermark" });
		upload.transform((data) => ({
			...data,
			file
		}));
		upload.post("/pdf/watermark/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const submit = (event) => {
		event.preventDefault();
		setErrors([]);
		const text = process.data.text.trim();
		if (!text) return setErrors(["Enter watermark text."]);
		if (text.length > limits.maxTextLength) return setErrors(["Watermark text is too long."]);
		if (!/^[\x20-\x7E]+$/.test(text)) return setErrors(["Use printable English letters, numbers, spaces, and punctuation only."]);
		if (process.data.scope === "selected" && !selectedPages.length) return setErrors(["Enter page numbers or ranges such as 1, 3-5, 8."]);
		process.transform((data) => ({
			...data,
			text: data.text.trim()
		}));
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/watermark/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.watermarkResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "pdf-watermark",
						page_count: String(value.pageCount),
						watermarked_page_count: String(value.watermarkedPageCount),
						position: value.position,
						rotation: String(value.rotation),
						font_size: String(value.fontSize),
						opacity: String(value.opacity),
						duration: String(value.durationMilliseconds)
					});
				}
			},
			onError: (values) => {
				collectErrors(values);
				track("tool_failed", { tool: "pdf-watermark" });
			},
			onFinish: () => setStage("idle")
		});
	};
	const reset = () => {
		upload.reset();
		process.reset();
		upload.clearErrors();
		process.clearErrors();
		setInspection(null);
		setResult(null);
		setErrors([]);
		setSourceFormat(null);
		setProgressOpen(false);
		setStage("idle");
	};
	const closeDialog = () => {
		if (process.processing) return;
		if (result) {
			reset();
			return;
		}
		setProgressOpen(false);
	};
	const download = (event) => {
		event.preventDefault();
		track("download_started", { tool: "pdf-watermark" });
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
	const canSubmit = Boolean(inspection) && !process.processing && watermarkedCount > 0 && process.data.text.trim().length > 0;
	const submitLabel = process.processing ? "Adding watermark…" : "Add Watermark";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "watermark-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"} · ${result.watermarkedPageCount} watermarked`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [
			{
				label: "Pages",
				value: String(result.pageCount)
			},
			{
				label: "Watermarked",
				value: String(result.watermarkedPageCount)
			},
			{
				label: "Opacity",
				value: `${Math.round(result.opacity * 100)}%`
			}
		],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download PDF",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.pageCount} pages · ${watermarkedCount} watermarked` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/watermark",
				acceptedFormats: ["pdf"],
				toolId,
				onClaim: (file, format) => choose([file], format)
			}),
			/* @__PURE__ */ jsx("input", {
				ref: fileInput,
				type: "file",
				accept: "application/pdf,.pdf",
				className: "sr-only",
				tabIndex: -1,
				"aria-hidden": "true",
				onChange: (event) => {
					const file = event.target.files?.[0];
					event.target.value = "";
					if (file) choose([file]);
				}
			}),
			/* @__PURE__ */ jsx(ToolWorkbench, {
				title: tool.name,
				description: "Add a controlled text watermark without rasterizing your PDF.",
				ads,
				actions: result ? void 0 : submitButton,
				toolbar: result ? void 0 : /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx(ToolToolbarButton, {
						icon: /* @__PURE__ */ jsx(FilePlus2, {
							"aria-hidden": "true",
							size: 16
						}),
						onClick: openPicker,
						disabled: upload.processing || process.processing,
						children: "Replace file"
					}),
					/* @__PURE__ */ jsx(ToolToolbarDivider, {}),
					/* @__PURE__ */ jsxs(Popover, { children: [/* @__PURE__ */ jsx(PopoverTrigger, {
						asChild: true,
						children: /* @__PURE__ */ jsx(ToolToolbarButton, {
							icon: /* @__PURE__ */ jsx(Type, {
								"aria-hidden": "true",
								size: 16
							}),
							disabled: !inspection || process.processing,
							children: "Text"
						})
					}), /* @__PURE__ */ jsx(PopoverContent, {
						className: "w-72 p-3",
						align: "start",
						children: /* @__PURE__ */ jsx(ToolField, {
							label: "Watermark text",
							htmlFor: "watermark-text",
							help: `Printable English letters, numbers and punctuation · ${process.data.text.length}/${limits.maxTextLength}`,
							children: /* @__PURE__ */ jsx("input", {
								id: "watermark-text",
								maxLength: limits.maxTextLength,
								value: process.data.text,
								onChange: (event) => process.setData("text", event.target.value),
								className: "w-full rounded-lg border px-3 py-2"
							})
						})
					})] }),
					/* @__PURE__ */ jsxs(Popover, { children: [/* @__PURE__ */ jsx(PopoverTrigger, {
						asChild: true,
						children: /* @__PURE__ */ jsxs(ToolToolbarButton, {
							icon: /* @__PURE__ */ jsx(Files, {
								"aria-hidden": "true",
								size: 16
							}),
							disabled: !inspection || process.processing,
							children: ["Pages: ", process.data.scope === "all" ? "All" : selectedPages.length]
						})
					}), /* @__PURE__ */ jsxs(PopoverContent, {
						className: "w-80 p-3",
						align: "start",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: "Pages"
							}),
							/* @__PURE__ */ jsx("div", {
								className: "mt-2",
								children: /* @__PURE__ */ jsx(ToolOptionCards, {
									label: "Page scope",
									name: "watermark-scope",
									value: process.data.scope,
									onChange: (value) => process.setData("scope", value),
									options: [{
										value: "all",
										label: "All pages"
									}, {
										value: "selected",
										label: "Selected pages"
									}],
									columns: 2,
									disabled: process.processing
								})
							}),
							process.data.scope === "selected" && /* @__PURE__ */ jsxs("div", {
								className: "mt-3",
								children: [
									/* @__PURE__ */ jsx("label", {
										htmlFor: "watermark-selection",
										className: "text-sm font-medium",
										children: "Pages to watermark"
									}),
									/* @__PURE__ */ jsx("input", {
										id: "watermark-selection",
										value: process.data.selection,
										onChange: (event) => process.setData("selection", event.target.value),
										placeholder: "1,3-5,8",
										className: "mt-1 w-full rounded-lg border px-3 py-2"
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "mt-1 text-xs text-slate-500",
										children: [
											"Pages 1–",
											inspection?.pageCount ?? 0,
											"; ranges and comma-separated pages are supported. ",
											selectedPages.length,
											" selected."
										]
									})
								]
							})
						]
					})] }),
					/* @__PURE__ */ jsxs(Popover, { children: [/* @__PURE__ */ jsx(PopoverTrigger, {
						asChild: true,
						children: /* @__PURE__ */ jsxs(ToolToolbarButton, {
							icon: /* @__PURE__ */ jsx(Move, {
								"aria-hidden": "true",
								size: 16
							}),
							disabled: !inspection || process.processing,
							children: ["Position: ", positionLabel]
						})
					}), /* @__PURE__ */ jsx(PopoverContent, {
						className: "w-56 p-1",
						align: "start",
						children: positions.map((item) => /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => process.setData("position", item.value),
							className: "flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
							children: [/* @__PURE__ */ jsx("span", { children: item.label }), process.data.position === item.value && /* @__PURE__ */ jsx(Check, {
								"aria-hidden": "true",
								size: 15
							})]
						}, item.value))
					})] }),
					/* @__PURE__ */ jsxs(Popover, { children: [/* @__PURE__ */ jsx(PopoverTrigger, {
						asChild: true,
						children: /* @__PURE__ */ jsxs(ToolToolbarButton, {
							icon: /* @__PURE__ */ jsx(Settings2, {
								"aria-hidden": "true",
								size: 16
							}),
							disabled: !inspection || process.processing,
							children: ["Style: ", styleLabel]
						})
					}), /* @__PURE__ */ jsx(PopoverContent, {
						className: "w-72 p-3",
						align: "start",
						children: /* @__PURE__ */ jsxs("div", {
							className: "grid gap-3",
							children: [
								/* @__PURE__ */ jsx(ToolSelectField, {
									label: "Rotation",
									id: "rotation",
									value: String(process.data.rotation),
									onValueChange: (value) => process.setData("rotation", Number(value)),
									options: [
										-45,
										0,
										45
									].map((value) => ({
										value: String(value),
										label: `${value}°`
									}))
								}),
								/* @__PURE__ */ jsx(ToolSelectField, {
									label: "Size",
									id: "watermark-font-size",
									value: String(process.data.font_size),
									onValueChange: (value) => process.setData("font_size", Number(value)),
									options: limits.fontSizes.map((value) => ({
										value: String(value),
										label: `${value} pt`
									}))
								}),
								/* @__PURE__ */ jsx(ToolSelectField, {
									label: "Opacity",
									id: "opacity",
									value: String(process.data.opacity),
									onValueChange: (value) => process.setData("opacity", Number(value)),
									options: limits.opacityValues.map((value) => ({
										value: String(value),
										label: `${Math.round(value * 100)}%`
									}))
								})
							]
						})
					})] }),
					/* @__PURE__ */ jsx(ToolToolbarDivider, {}),
					/* @__PURE__ */ jsx(ToolToolbarStat, { children: inspection ? `${watermarkedCount} ${watermarkedCount === 1 ? "page" : "pages"} will receive the watermark` : "No file" })
				] }),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How to watermark a PDF",
						steps: [
							"Upload your PDF.",
							"Enter your watermark text.",
							"Choose the pages and position.",
							"Adjust rotation, size and opacity.",
							"Add the watermark and download your PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "The watermark is placed above the existing content. Preview the opacity before sharing a confidential draft."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "Native text, not an image",
						items: [
							"The watermark is added as selectable native PDF text.",
							"Existing text, images, vectors, links, page sizes and rotations are preserved.",
							"Rotation helps diagonal watermarks stay readable across a page.",
							"Lower opacity keeps document content legible underneath."
						]
					}),
					/* @__PURE__ */ jsx(ToolLimits, { items: [
						{
							label: "Format",
							value: "PDF only"
						},
						{
							label: "Max text",
							value: `${limits.maxTextLength} characters`
						},
						{
							label: "Character set",
							value: "Printable ASCII"
						},
						{
							label: "Files deleted",
							value: `After ${limits.ttlMinutes} minutes`
						}
					] }),
					/* @__PURE__ */ jsx(ToolUses, { uses: [
						"Confidential drafts",
						"Internal review copies",
						"Client proofs",
						"Training material",
						"Archive labels"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "Can I add more than one watermark?",
							answer: "Yes, but one pass adds one text watermark. Run the tool on the output again if you need a second watermark."
						},
						{
							question: "Will the watermark hurt readability?",
							answer: "Use lower opacity and a corner position to keep the document readable. Center diagonal watermarks are stronger."
						},
						{
							question: "Is the watermark an image?",
							answer: "No. It is added as native PDF text, so it stays sharp at any zoom level and remains selectable."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the watermarked PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
						}
					] })
				] }),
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
					label: "Adding watermark",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Adding watermark" },
						{ title: "Ready to download" }
					],
					stage,
					progress: upload.progress?.percentage ?? null,
					summary: progressSummary,
					result: dialogResult,
					errors,
					ttlMinutes: limits.ttlMinutes,
					onClose: closeDialog,
					onDownload: download,
					actions: /* @__PURE__ */ jsx(FileWorkflowActions, {
						file: upload.data.file,
						sourceFormat,
						manifest: fileActionManifest,
						currentToolId: toolId,
						layout: "stacked",
						startAgainLabel: "Watermark another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your watermarked PDF is ready",
					errorTitle: "The watermark was not added"
				}) : /* @__PURE__ */ jsx(Fragment$1, { children: /* @__PURE__ */ jsx(PdfPreviewProvider, { children: /* @__PURE__ */ jsx("div", {
					className: cn("mx-auto", inspection ? "max-w-none" : "max-w-5xl"),
					children: !inspection ? /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(ToolSingleFileStage, {
						file: upload.data.file,
						format: sourceFormat,
						accept: "application/pdf,.pdf",
						disabled: upload.processing,
						onChoose: (files) => choose(files),
						onReplace: (file) => choose([file]),
						onRemove: reset,
						progress: upload.progress?.percentage ?? null,
						notes: `PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)}`
					}), errors.length > 0 && /* @__PURE__ */ jsx("div", {
						role: "alert",
						className: "mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
						children: /* @__PURE__ */ jsx("ul", {
							className: "list-disc pl-5",
							children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
						})
					})] }) : /* @__PURE__ */ jsxs("form", {
						id: "watermark-form",
						onSubmit: submit,
						children: [/* @__PURE__ */ jsxs(ToolSingleFileStage, {
							file: upload.data.file,
							format: sourceFormat,
							accept: "application/pdf,.pdf",
							disabled: process.processing,
							inspection,
							showPreview: false,
							className: "max-w-none",
							onChoose: (files) => choose(files),
							onReplace: (file) => choose([file]),
							onRemove: reset,
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap items-end justify-between gap-2",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
										className: "font-semibold text-brand-heading",
										children: "Preview"
									}), /* @__PURE__ */ jsxs("p", {
										className: "mt-1 text-sm text-slate-500",
										children: [
											inspection.pageCount,
											" ",
											inspection.pageCount === 1 ? "page" : "pages",
											" · ",
											watermarkedCount,
											" watermarked"
										]
									})] }), /* @__PURE__ */ jsx("p", {
										className: "text-xs text-slate-500",
										children: "Approximate placement; final output is calculated per page."
									})]
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
									children: pageNumbers.map((pageNumber) => {
										const watermarked = process.data.scope === "all" || selectedPageSet.has(pageNumber);
										return /* @__PURE__ */ jsxs("figure", {
											className: cn("relative overflow-hidden rounded-lg border bg-white", watermarked ? "border-brand-secondary/40" : "opacity-60"),
											children: [
												/* @__PURE__ */ jsx(ToolFilePreview, {
													file: upload.data.file,
													format: sourceFormat,
													page: pageNumber,
													className: "rounded-none border-0",
													alt: `Page ${pageNumber} of ${inspection.filename}`
												}),
												/* @__PURE__ */ jsxs("span", {
													className: "absolute left-2 top-2 rounded-md bg-slate-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-white",
													children: ["Page ", pageNumber]
												}),
												watermarked ? /* @__PURE__ */ jsx("div", {
													className: cn("pointer-events-none absolute inset-0 flex p-3", previewPosition),
													children: /* @__PURE__ */ jsx("span", {
														className: "max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-bold text-slate-800",
														style: {
															opacity: process.data.opacity,
															fontSize: `${previewFontSize}px`,
															transform: `rotate(${process.data.rotation}deg)`
														},
														children: process.data.text || "CONFIDENTIAL"
													})
												}) : /* @__PURE__ */ jsx("span", {
													className: "absolute right-2 top-2 rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600",
													children: "Skipped"
												})
											]
										}, pageNumber);
									})
								}),
								/* @__PURE__ */ jsx("button", {
									type: "submit",
									disabled: !canSubmit,
									className: "flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden",
									children: submitLabel
								})
							]
						}), errors.length > 0 && /* @__PURE__ */ jsx("div", {
							role: "alert",
							className: "mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
							children: /* @__PURE__ */ jsx("ul", {
								className: "list-disc pl-5",
								children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
							})
						})]
					})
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
export { Watermark as default };
