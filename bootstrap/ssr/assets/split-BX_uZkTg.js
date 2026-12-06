import { useEffect, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { Xt as Plus, q as FilePlus2, sn as Scissors, wn as Trash2, x as Check } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, i as ToolToolbarDivider, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, n as ToolInlineNotice, o as ToolSummaryLine, r as ToolOptionCards } from "./tool-settings-GEfU9vum.js";
import { n as ToolSingleFileStage, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { t as parsePageRange } from "./page-range-C08xfVsi.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/split.tsx
var modes = [
	{
		value: "extract",
		label: "Extract pages",
		detail: "Keep the pages you list in one new PDF."
	},
	{
		value: "ranges",
		label: "Split by ranges",
		detail: "Create a separate PDF for each range."
	},
	{
		value: "every",
		label: "Every page",
		detail: "Create one PDF per page."
	}
];
var toolId = "split-pdf";
function Split({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		mode: "extract",
		selection: "",
		ranges: [{
			from: 1,
			to: 1
		}]
	});
	const [inspection, setInspection] = useState(flash?.splitInspection ?? null);
	const [result, setResult] = useState(flash?.splitResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [modeOpen, setModeOpen] = useState(false);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	useEffect(() => track("tool_viewed", { tool: "pdf_split" }), []);
	useEffect(() => {
		if (flash?.splitInspection) {
			setInspection(flash.splitInspection);
			process.setData((data) => ({
				...data,
				operation: flash.splitInspection.operation,
				capability: flash.splitInspection.capability,
				ranges: [{
					from: 1,
					to: flash.splitInspection.pageCount
				}]
			}));
		}
	}, [flash?.splitInspection]);
	useEffect(() => {
		const value = flash?.splitResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.splitResult]);
	const collectErrors = (values) => setErrors(Object.values(values).filter((item) => typeof item === "string"));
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
		upload.transform((data) => ({
			...data,
			file
		}));
		upload.post("/pdf/split/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const split = (event) => {
		event.preventDefault();
		setErrors([]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/split/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.splitResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "pdf_split",
						output_count: String(value.files.length)
					});
				}
			},
			onError: (value) => {
				collectErrors(value);
				track("tool_failed", { tool: "pdf_split" });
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
		track("download_started", { tool: "pdf_split" });
		const url = result?.downloadAllUrl ?? result?.files[0]?.downloadUrl;
		if (url) {
			const link = document.createElement("a");
			link.href = url;
			link.rel = "noopener";
			document.body.appendChild(link);
			link.click();
			link.remove();
		}
	};
	const openPicker = () => fileInput.current?.click();
	const mode = process.data.mode;
	const tooMany = inspection ? inspection.pageCount > limits.maxOutputs : false;
	const validRanges = process.data.ranges.filter((range) => range.from >= 1 && range.to <= (inspection?.pageCount ?? 1) && range.from <= range.to);
	const extractedCount = inspection ? parsePageRange(process.data.selection, inspection.pageCount).length : 0;
	const outputCount = !inspection ? 0 : mode === "extract" ? extractedCount : mode === "ranges" ? validRanges.length : inspection.pageCount;
	const canSubmit = Boolean(inspection) && !process.processing && outputCount > 0 && !(mode === "every" && tooMany);
	const submitLabel = process.processing ? "Splitting…" : mode === "extract" ? "Extract pages" : mode === "every" ? "Split every page" : "Split PDF";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "split-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		title: `Your ${result.files.length === 1 ? "PDF is" : "files are"} ready`,
		summary: `${result.files.length} PDF${result.files.length === 1 ? "" : "s"} · ${formatFileSize(result.totalSize)}`,
		filename: result.files.length === 1 ? result.files[0].filename : null,
		size: result.files.length === 1 ? result.files[0].fileSize : result.totalSize,
		metrics: [{
			label: "Files",
			value: String(result.files.length)
		}],
		files: result.files.map((file) => ({
			id: file.id,
			filename: file.filename,
			fileSize: file.fileSize,
			meta: `${file.pageCount} page${file.pageCount === 1 ? "" : "s"}`,
			downloadUrl: file.downloadUrl
		})),
		downloadUrl: result.downloadAllUrl ?? result.files[0]?.downloadUrl,
		downloadLabel: result.files.length === 1 ? "Download PDF" : "Download all",
		downloadAllUrl: result.downloadAllUrl,
		downloadAllLabel: result.files.length === 1 ? "Download PDF" : "Download all",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.pageCount} pages · ${outputCount} ${outputCount === 1 ? "output" : "outputs"}` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/split",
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
				description: "Extract pages or split a PDF into separate files.",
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
					/* @__PURE__ */ jsxs(Popover, {
						open: modeOpen,
						onOpenChange: setModeOpen,
						children: [/* @__PURE__ */ jsx(PopoverTrigger, {
							asChild: true,
							children: /* @__PURE__ */ jsx(ToolToolbarButton, {
								icon: /* @__PURE__ */ jsx(Scissors, {
									"aria-hidden": "true",
									size: 16
								}),
								disabled: !inspection || process.processing,
								"aria-haspopup": "dialog",
								"aria-expanded": modeOpen,
								children: "Split mode"
							})
						}), /* @__PURE__ */ jsxs(PopoverContent, {
							className: "w-64 p-1",
							align: "start",
							children: [/* @__PURE__ */ jsx("p", {
								className: "px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: "Split mode"
							}), modes.map((item) => /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => {
									process.setData("mode", item.value);
									setModeOpen(false);
								},
								className: "flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
								children: [/* @__PURE__ */ jsx("span", { children: item.label }), mode === item.value && /* @__PURE__ */ jsx(Check, {
									"aria-hidden": "true",
									size: 15
								})]
							}, item.value))]
						})]
					}),
					/* @__PURE__ */ jsx(ToolToolbarStat, { children: inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : "No file" })
				] }),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How to split a PDF",
						steps: [
							"Upload your PDF.",
							"Choose to extract pages, split by ranges, or split every page.",
							"Configure the split.",
							"Split the PDF and download the results."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Every output is a new PDF. Your original file on your device is never modified."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "Extract, ranges or every page",
						items: [
							"Extract pages keeps the pages you list together in one new PDF.",
							"Split by ranges creates one PDF per range, in the order you add them.",
							"Every page creates a separate PDF for each page in the document.",
							"All pages keep their original size, orientation and content."
						]
					}),
					/* @__PURE__ */ jsx(ToolLimits, { items: [
						{
							label: "Format",
							value: "PDF only"
						},
						{
							label: "Max outputs",
							value: limits.maxOutputs
						},
						{
							label: "Per file",
							value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`
						},
						{
							label: "Files deleted",
							value: `After ${limits.ttlMinutes} minutes`
						}
					] }),
					/* @__PURE__ */ jsx(ToolUses, { uses: [
						"Chapter splitting",
						"Separating scans",
						"Sharing single pages",
						"Turning in assignments",
						"Splitting reports"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "Does splitting keep the page order?",
							answer: "Yes. Pages keep their original order inside each output, and ranges are processed in the order you add them."
						},
						{
							question: "Will I get a ZIP file?",
							answer: "Single-page results download as a PDF. When more than one PDF is created, Download all packages them together."
						},
						{
							question: "Can I split an encrypted PDF?",
							answer: "Encrypted PDFs must be unlocked first with Unlock PDF. The split request is rejected for protected files."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and every output PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Splitting PDF",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Splitting pages" },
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
						startAgainLabel: "Split another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: `Your ${result?.files.length === 1 ? "PDF is" : "files are"} ready`,
					errorTitle: "The PDF was not split"
				}) : /* @__PURE__ */ jsx(Fragment$1, { children: /* @__PURE__ */ jsx(PdfPreviewProvider, { children: /* @__PURE__ */ jsx("div", {
					className: "mx-auto max-w-5xl",
					children: !inspection ? /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(ToolSingleFileStage, {
						file: upload.data.file,
						format: sourceFormat,
						accept: "application/pdf,.pdf",
						disabled: upload.processing,
						onChoose: (files) => choose(files),
						onReplace: (file) => choose([file]),
						onRemove: reset,
						progress: upload.progress?.percentage ?? null,
						notes: `PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)} · max ${limits.maxOutputs} outputs`
					}), errors.length > 0 && /* @__PURE__ */ jsx("div", {
						role: "alert",
						className: "mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
						children: /* @__PURE__ */ jsx("ul", {
							className: "list-disc pl-5",
							children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
						})
					})] }) : /* @__PURE__ */ jsxs("form", {
						id: "split-form",
						onSubmit: split,
						children: [/* @__PURE__ */ jsxs(ToolSingleFileStage, {
							file: upload.data.file,
							format: sourceFormat,
							accept: "application/pdf,.pdf",
							disabled: process.processing,
							inspection,
							onChoose: (files) => choose(files),
							onReplace: (file) => choose([file]),
							onRemove: reset,
							children: [
								/* @__PURE__ */ jsxs(ToolSettingsSection, {
									title: "How should this PDF be split?",
									description: "Choose one page selection method.",
									children: [
										/* @__PURE__ */ jsx(ToolOptionCards, {
											label: "Split mode",
											name: "split-mode",
											value: mode,
											onChange: (value) => process.setData("mode", value),
											options: modes,
											disabled: process.processing
										}),
										mode === "extract" && /* @__PURE__ */ jsxs("div", {
											className: "mt-4",
											children: [
												/* @__PURE__ */ jsx("label", {
													htmlFor: "selection",
													className: "font-medium",
													children: "Pages to extract"
												}),
												/* @__PURE__ */ jsx("input", {
													id: "selection",
													value: process.data.selection,
													onChange: (event) => process.setData("selection", event.target.value),
													placeholder: "1, 3-5, 8",
													className: "mt-2 w-full rounded-lg border px-4 py-3"
												}),
												/* @__PURE__ */ jsxs("p", {
													className: "mt-1 text-sm text-slate-500",
													children: [
														"Enter pages from 1–",
														inspection.pageCount,
														", separated by commas. ",
														extractedCount,
														" ",
														extractedCount === 1 ? "page" : "pages",
														" selected."
													]
												})
											]
										}),
										mode === "ranges" && /* @__PURE__ */ jsxs("div", {
											className: "mt-4 space-y-3",
											children: [process.data.ranges.map((range, index) => /* @__PURE__ */ jsxs("div", {
												className: "grid grid-cols-[1fr_1fr_auto] gap-2",
												children: [
													/* @__PURE__ */ jsx("input", {
														"aria-label": `Range ${index + 1} from`,
														type: "number",
														min: "1",
														max: inspection.pageCount,
														value: range.from,
														onChange: (event) => process.setData("ranges", process.data.ranges.map((item, i) => i === index ? {
															...item,
															from: Number(event.target.value)
														} : item)),
														className: "rounded-lg border px-3 py-2"
													}),
													/* @__PURE__ */ jsx("input", {
														"aria-label": `Range ${index + 1} to`,
														type: "number",
														min: "1",
														max: inspection.pageCount,
														value: range.to,
														onChange: (event) => process.setData("ranges", process.data.ranges.map((item, i) => i === index ? {
															...item,
															to: Number(event.target.value)
														} : item)),
														className: "rounded-lg border px-3 py-2"
													}),
													/* @__PURE__ */ jsx("button", {
														type: "button",
														"aria-label": `Remove range ${index + 1}`,
														disabled: process.data.ranges.length === 1,
														onClick: () => process.setData("ranges", process.data.ranges.filter((_, i) => i !== index)),
														className: "rounded p-2 text-red-600 disabled:opacity-30",
														children: /* @__PURE__ */ jsx(Trash2, {
															"aria-hidden": "true",
															size: 18
														})
													})
												]
											}, index)), /* @__PURE__ */ jsxs("button", {
												type: "button",
												disabled: process.data.ranges.length >= limits.maxOutputs,
												onClick: () => process.setData("ranges", [...process.data.ranges, {
													from: 1,
													to: inspection.pageCount
												}]),
												className: "inline-flex items-center gap-2 text-sm font-semibold text-brand-ink",
												children: [/* @__PURE__ */ jsx(Plus, {
													"aria-hidden": "true",
													size: 16
												}), "Add range"]
											})]
										}),
										mode === "every" && /* @__PURE__ */ jsx(ToolInlineNotice, {
											tone: tooMany ? "red" : "brand",
											className: "mt-4",
											children: tooMany ? `This PDF has ${inspection.pageCount} pages. Splitting every page is limited to ${limits.maxOutputs} output files.` : `This will create ${inspection.pageCount} PDF files — one for each page.`
										})
									]
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, {
									tone: tooMany && mode === "every" ? "red" : "brand",
									children: [
										outputCount,
										" output ",
										outputCount === 1 ? "file" : "files",
										" will be created."
									]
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
export { Split as default };
