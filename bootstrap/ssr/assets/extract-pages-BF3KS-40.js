import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { q as FilePlus2 } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, o as ToolSummaryLine } from "./tool-settings-GEfU9vum.js";
import { n as ToolSingleFileStage, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { t as parsePageRange } from "./page-range-C08xfVsi.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/extract-pages.tsx
var toolId = "extract-pdf-pages";
function ExtractPages({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		selection: ""
	});
	const [inspection, setInspection] = useState(flash?.extractPagesInspection ?? null);
	const [result, setResult] = useState(flash?.extractPagesResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	const selected = useMemo(() => inspection ? parsePageRange(process.data.selection, inspection.pageCount) : [], [inspection, process.data.selection]);
	useEffect(() => track("tool_viewed", { tool: "pdf_extract_pages" }), []);
	useEffect(() => {
		if (flash?.extractPagesInspection) {
			setInspection(flash.extractPagesInspection);
			process.setData({
				operation: flash.extractPagesInspection.operation,
				capability: flash.extractPagesInspection.capability,
				selection: ""
			});
		}
	}, [flash?.extractPagesInspection]);
	useEffect(() => {
		const value = flash?.extractPagesResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.extractPagesResult]);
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
		upload.post("/pdf/extract-pages/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const submit = (event) => {
		event.preventDefault();
		setErrors([]);
		if (!selected.length) return setErrors(["Enter at least one valid page to extract."]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/extract-pages/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.extractPagesResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "pdf_extract_pages",
						extracted_page_count: String(selected.length)
					});
				}
			},
			onError: (values) => {
				collectErrors(values);
				track("tool_failed", { tool: "pdf_extract_pages" });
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
		track("download_started", { tool: "pdf_extract_pages" });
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
	const canSubmit = Boolean(inspection) && !process.processing && selected.length > 0;
	const submitLabel = process.processing ? "Extracting pages…" : "Extract Pages";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "extract-pages-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"} extracted`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [{
			label: "Pages",
			value: String(result.pageCount)
		}],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download PDF",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.pageCount} pages · ${selected.length} selected` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/extract-pages",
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
				description: "Save selected pages as a new PDF. Your original file stays untouched.",
				ads,
				actions: result ? void 0 : submitButton,
				toolbar: result ? void 0 : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(ToolToolbarButton, {
					icon: /* @__PURE__ */ jsx(FilePlus2, {
						"aria-hidden": "true",
						size: 16
					}),
					onClick: openPicker,
					disabled: upload.processing || process.processing,
					children: "Replace file"
				}), /* @__PURE__ */ jsx(ToolToolbarStat, { children: inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : "No file" })] }),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How extracting pages works",
						steps: [
							"Upload your PDF.",
							"Enter the pages to extract (for example 1, 3-5).",
							"Review the selected page count.",
							"Extract the pages and download a new PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Only the pages you list are kept in the new PDF."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "What extraction does",
						items: [
							"Copies the selected pages into a new PDF, in the order they appear in the source.",
							"Leaves the original document untouched.",
							"Supports single pages and ranges such as 1,3-5,8.",
							"Preserves the original text, images and page sizes."
						]
					}),
					/* @__PURE__ */ jsx(ToolLimits, { items: [
						{
							label: "Format",
							value: "PDF only"
						},
						{
							label: "Per file",
							value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`
						},
						{
							label: "Range syntax",
							value: "1,3-5,8"
						},
						{
							label: "Files deleted",
							value: `After ${limits.ttlMinutes} minutes`
						}
					] }),
					/* @__PURE__ */ jsx(ToolUses, { uses: [
						"Pulling out chapters",
						"Saving a single page",
						"Building handouts",
						"Extracting signed pages",
						"Splitting by topic"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "Is the page order preserved?",
							answer: "Yes. Selected pages keep their original order inside the source document."
						},
						{
							question: "Does extraction reduce quality?",
							answer: "No. Pages are copied without rasterizing, so text and images keep their original quality."
						},
						{
							question: "Can I extract from an encrypted PDF?",
							answer: "Unlock the PDF first with Unlock PDF. Protected files are rejected before extraction."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the extracted PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Extracting pages",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Extracting pages" },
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
						startAgainLabel: "Extract from another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your extracted PDF is ready",
					errorTitle: "The pages were not extracted"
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
						notes: `PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)}`
					}), errors.length > 0 && /* @__PURE__ */ jsx("div", {
						role: "alert",
						className: "mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
						children: /* @__PURE__ */ jsx("ul", {
							className: "list-disc pl-5",
							children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
						})
					})] }) : /* @__PURE__ */ jsxs("form", {
						id: "extract-pages-form",
						onSubmit: submit,
						children: [/* @__PURE__ */ jsxs(ToolSingleFileStage, {
							file: upload.data.file,
							format: sourceFormat,
							accept: "application/pdf,.pdf",
							disabled: process.processing,
							inspection,
							overlay: selected.length > 0 ? `${selected.length} of ${inspection.pageCount} pages selected` : void 0,
							onChoose: (files) => choose(files),
							onReplace: (file) => choose([file]),
							onRemove: reset,
							children: [
								/* @__PURE__ */ jsxs(ToolSettingsSection, {
									title: "Pages to extract",
									description: "Enter single pages or ranges separated by commas.",
									children: [
										/* @__PURE__ */ jsx("label", {
											htmlFor: "extract-selection",
											className: "sr-only",
											children: "Pages to extract"
										}),
										/* @__PURE__ */ jsx("input", {
											id: "extract-selection",
											value: process.data.selection,
											onChange: (event) => process.setData("selection", event.target.value),
											placeholder: "1,3-5",
											className: "w-full rounded-lg border px-4 py-3"
										}),
										/* @__PURE__ */ jsxs("p", {
											className: "mt-1 text-sm text-slate-500",
											children: [
												"Pages 1–",
												inspection.pageCount,
												"; ranges and comma-separated pages are supported."
											]
										})
									]
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, { children: [
									selected.length,
									" ",
									selected.length === 1 ? "page" : "pages",
									" will be extracted into a new PDF."
								] }),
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
export { ExtractPages as default };
