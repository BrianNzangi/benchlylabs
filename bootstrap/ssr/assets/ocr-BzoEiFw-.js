import { useEffect, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { on as ScanText, q as FilePlus2, vt as Languages, x as Check } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, i as ToolToolbarDivider, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, i as ToolSelectField, n as ToolInlineNotice, o as ToolSummaryLine } from "./tool-settings-GEfU9vum.js";
import { n as ToolSingleFileStage, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/ocr.tsx
var toolId = "ocr-pdf";
var statusCopy = {
	image_only: "This PDF has no selectable text yet. English OCR will add a searchable text layer.",
	mixed: "This PDF mixes text and scanned pages. OCR will run on the pages that need it.",
	searchable: "This PDF already has selectable text. OCR can still improve scanned areas."
};
function OcrPdf({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		language: "eng"
	});
	const [inspection, setInspection] = useState(flash?.ocrPdfInspection ?? null);
	const [result, setResult] = useState(flash?.ocrPdfResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [languageOpen, setLanguageOpen] = useState(false);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	useEffect(() => track("tool_viewed", { tool: "ocr_pdf" }), []);
	useEffect(() => {
		const value = flash?.ocrPdfInspection;
		if (value) {
			setInspection(value);
			process.setData({
				operation: value.operation,
				capability: value.capability,
				language: value.languages[0]?.code ?? "eng"
			});
		}
	}, [flash?.ocrPdfInspection]);
	useEffect(() => {
		const value = flash?.ocrPdfResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.ocrPdfResult]);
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
		upload.post("/pdf/ocr/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const run = (event) => {
		event.preventDefault();
		setErrors([]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/ocr/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.ocrPdfResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "ocr_pdf",
						source_page_count: String(value.pageCount),
						language: value.language
					});
				}
			},
			onError: collectErrors,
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
		track("download_started", { tool: "ocr_pdf" });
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
	const languageLabel = inspection?.languages.find((language) => language.code === process.data.language)?.label ?? process.data.language.toUpperCase();
	const canSubmit = Boolean(inspection) && !process.processing;
	const submitLabel = process.processing ? "Running OCR…" : "Run OCR";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "ocr-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"} · ${result.recognizedCharacters.toLocaleString()} characters recognized`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [
			{
				label: "Pages",
				value: String(result.pageCount)
			},
			{
				label: "Recognized characters",
				value: result.recognizedCharacters.toLocaleString()
			},
			{
				label: "Language",
				value: result.language.toUpperCase()
			}
		],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download searchable PDF",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.pageCount} pages · ${inspection.pagesNeedingOcr} needing OCR` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/ocr",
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
				description: "Make scanned PDF text searchable.",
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
					inspection && inspection.languages.length > 1 && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(ToolToolbarDivider, {}), /* @__PURE__ */ jsxs(Popover, {
						open: languageOpen,
						onOpenChange: setLanguageOpen,
						children: [/* @__PURE__ */ jsx(PopoverTrigger, {
							asChild: true,
							children: /* @__PURE__ */ jsx(ToolToolbarButton, {
								icon: /* @__PURE__ */ jsx(Languages, {
									"aria-hidden": "true",
									size: 16
								}),
								disabled: process.processing,
								"aria-haspopup": "dialog",
								"aria-expanded": languageOpen,
								children: languageLabel
							})
						}), /* @__PURE__ */ jsxs(PopoverContent, {
							className: "w-56 p-1",
							align: "start",
							children: [/* @__PURE__ */ jsx("p", {
								className: "px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: "OCR language"
							}), inspection.languages.map((language) => /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => {
									process.setData("language", language.code);
									setLanguageOpen(false);
								},
								className: "flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
								children: [/* @__PURE__ */ jsx("span", { children: language.label }), process.data.language === language.code && /* @__PURE__ */ jsx(Check, {
									"aria-hidden": "true",
									size: 15
								})]
							}, language.code))]
						})]
					})] }),
					/* @__PURE__ */ jsx(ToolToolbarStat, { children: inspection ? `${inspection.pageCount} pages · ${inspection.pagesNeedingOcr} needing OCR` : "No file" })
				] }),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How to make a scanned PDF searchable",
						steps: [
							"Upload your PDF.",
							"Review how much of the document needs OCR.",
							"Choose the OCR language when more than one is available.",
							"Run OCR and download the searchable PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "OCR adds a text layer above the original page image, so the document looks the same and becomes searchable."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "What OCR changes",
						items: [
							"Adds selectable, searchable text to scanned pages.",
							"Leaves pages that already contain text intact.",
							"Keeps the original page appearance and images.",
							"Creates a new PDF; the uploaded file is untouched."
						]
					}),
					/* @__PURE__ */ jsx(ToolLimits, { items: [
						{
							label: "Format",
							value: "PDF only"
						},
						{
							label: "Max pages",
							value: limits.maxPages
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
						"Scanned contracts",
						"Archived paperwork",
						"Searchable reports",
						"Recipe collections",
						"Old books"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "What if the PDF already has text?",
							answer: "Existing text stays intact. OCR focuses on pages that still need a text layer and can improve scanned areas."
						},
						{
							question: "How accurate is OCR on a poor scan?",
							answer: "Accuracy depends on resolution, contrast and page skew. Clean, straight scans at a reasonable resolution produce the best results."
						},
						{
							question: "Is there a page limit?",
							answer: `Yes. OCR processes up to ${limits.maxPages} pages per document in one run.`
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the searchable PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Running OCR",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Running OCR" },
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
						startAgainLabel: "OCR another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your searchable PDF is ready",
					errorTitle: "OCR could not be completed"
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
						notes: `PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)} · max ${limits.maxPages} pages`
					}), errors.length > 0 && /* @__PURE__ */ jsx("div", {
						role: "alert",
						className: "mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
						children: /* @__PURE__ */ jsx("ul", {
							className: "list-disc pl-5",
							children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
						})
					})] }) : /* @__PURE__ */ jsxs("form", {
						id: "ocr-form",
						onSubmit: run,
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
								/* @__PURE__ */ jsx(ToolInlineNotice, {
									icon: /* @__PURE__ */ jsx(ScanText, { size: 20 }),
									children: statusCopy[inspection.textStatus]
								}),
								inspection.languages.length > 1 && /* @__PURE__ */ jsx(ToolSettingsSection, {
									title: "OCR language",
									description: "Keep this in sync with the language in the toolbar.",
									children: /* @__PURE__ */ jsx(ToolSelectField, {
										label: "Language",
										id: "ocr-language",
										value: process.data.language,
										onValueChange: (value) => process.setData("language", value),
										options: inspection.languages.map((language) => ({
											value: language.code,
											label: language.label
										}))
									})
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, { children: [
									inspection.pagesNeedingOcr,
									" ",
									inspection.pagesNeedingOcr === 1 ? "page" : "pages",
									" will receive a text layer in ",
									languageLabel,
									"."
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
export { OcrPdf as default };
