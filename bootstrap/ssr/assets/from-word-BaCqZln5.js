import { useEffect, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { G as FileOutput, q as FilePlus2 } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, n as ToolInlineNotice, o as ToolSummaryLine } from "./tool-settings-GEfU9vum.js";
import { n as ToolSingleFileStage, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { n as claimFileHandoff, s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/from-word.tsx
var toolId = "word-to-pdf";
var accept = ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
function WordToPdf({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: ""
	});
	const [inspection, setInspection] = useState(flash?.wordToPdfInspection ?? null);
	const [result, setResult] = useState(flash?.wordToPdfResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	useEffect(() => track("tool_viewed", { tool: "word_to_pdf" }), []);
	useEffect(() => {
		if (flash?.wordToPdfInspection) {
			setInspection(flash.wordToPdfInspection);
			process.setData({
				operation: flash.wordToPdfInspection.operation,
				capability: flash.wordToPdfInspection.capability
			});
		}
	}, [flash?.wordToPdfInspection]);
	useEffect(() => {
		const value = flash?.wordToPdfResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.wordToPdfResult]);
	const collectErrors = (values) => setErrors(Object.values(values).filter((item) => typeof item === "string"));
	const choose = (file, format = "docx") => {
		setErrors([]);
		setInspection(null);
		setResult(null);
		upload.setData("file", null);
		process.reset();
		setSourceFormat(null);
		if (!file) return;
		if (!file.name.toLowerCase().endsWith(".docx")) return setErrors(["Only .docx Word documents are supported."]);
		if (file.size > limits.maxFileSizeBytes) return setErrors([`The DOCX must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
		upload.setData("file", file);
		setSourceFormat(format);
		inspect(file);
	};
	useEffect(() => {
		const handoff = claimFileHandoff({
			route: "/pdf/from-word",
			acceptedFormats: ["docx"],
			acceptedTargets: ["pdf"]
		});
		if (!handoff) return;
		choose(handoff.file, handoff.sourceFormat);
		track("universal_handoff_completed", {
			tool: "word_to_pdf",
			file_type: handoff.sourceFormat,
			output_format: "pdf",
			origin: handoff.origin
		});
	}, []);
	const inspect = (file) => {
		setErrors([]);
		upload.transform((data) => ({
			...data,
			file
		}));
		upload.post("/pdf/from-word/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const convert = (event) => {
		event.preventDefault();
		setErrors([]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/from-word/process", {
			preserveScroll: true,
			onError: collectErrors,
			onSuccess: (page) => {
				const value = page.props.flash.wordToPdfResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "word_to_pdf",
						output_page_count: String(value.pageCount)
					});
				}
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
		track("download_started", { tool: "word_to_pdf" });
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
	const canSubmit = Boolean(inspection) && !process.processing;
	const submitLabel = process.processing ? "Converting…" : "Convert to PDF";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "from-word-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"} · converted in ${(result.durationMilliseconds / 1e3).toFixed(1)}s`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [{
			label: "Pages",
			value: String(result.pageCount)
		}, {
			label: "Duration",
			value: `${(result.durationMilliseconds / 1e3).toFixed(1)}s`
		}],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download converted.pdf",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${formatFileSize(inspection.fileSize)} · ${inspection.characterCount.toLocaleString()} characters` : "Preparing your DOCX";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	const packageFlags = inspection ? [
		{
			label: "Tables",
			value: inspection.hasTables ? "Yes" : "No"
		},
		{
			label: "Images",
			value: inspection.hasImages ? "Yes" : "No"
		},
		{
			label: "Headers / footers",
			value: inspection.hasHeadersOrFooters ? "Yes" : "No"
		}
	] : [];
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx("input", {
				ref: fileInput,
				type: "file",
				accept,
				className: "sr-only",
				tabIndex: -1,
				"aria-hidden": "true",
				onChange: (event) => {
					const file = event.target.files?.[0];
					event.target.value = "";
					if (file) choose(file);
				}
			}),
			/* @__PURE__ */ jsx(ToolWorkbench, {
				title: tool.name,
				description: "Convert a DOCX document into a searchable PDF while preserving its layout.",
				ads,
				actions: result ? void 0 : submitButton,
				toolbar: result ? void 0 : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(ToolToolbarButton, {
					icon: /* @__PURE__ */ jsx(FilePlus2, {
						"aria-hidden": "true",
						size: 16
					}),
					onClick: openPicker,
					disabled: upload.processing || process.processing,
					children: "Replace DOCX"
				}), /* @__PURE__ */ jsx(ToolToolbarStat, { children: inspection ? formatFileSize(inspection.fileSize) : upload.data.file ? formatFileSize(upload.data.file.size) : "No file" })] }),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How Word to PDF works",
						steps: [
							"Upload a .docx document.",
							"Wait while the package is screened for unsafe content.",
							"Convert with LibreOffice.",
							"Download the rendered PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Page count is measured after rendering, so it appears with the result rather than before conversion."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "Secure DOCX handling",
						items: [
							"Packages are checked for ZIP abuse, macros, ActiveX and embedded objects.",
							"Unsafe XML and network or local-file relationships are rejected.",
							"Common text, images, tables, lists, links, headers and footers are preserved.",
							"Missing server fonts may be substituted and can shift the layout."
						]
					}),
					/* @__PURE__ */ jsx(ToolLimits, { items: [
						{
							label: "Format",
							value: "DOCX only"
						},
						{
							label: "Per file",
							value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`
						},
						{
							label: "Engine",
							value: "LibreOffice"
						},
						{
							label: "Files deleted",
							value: `After ${limits.ttlMinutes} minutes`
						}
					] }),
					/* @__PURE__ */ jsx(ToolUses, { uses: [
						"Contracts",
						"Reports",
						"Letters",
						"CVs",
						"Shareable drafts"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "Are macros supported?",
							answer: "No. Macro-enabled packages and active content are rejected before conversion."
						},
						{
							question: "What happens to embedded objects?",
							answer: "Unsafe embedded objects are rejected. Supported images and normal document content are converted."
						},
						{
							question: "Why is the page count only shown after conversion?",
							answer: "The PDF page count depends on how LibreOffice lays out the document, so it is measured from the rendered output."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Converting with LibreOffice",
					steps: [
						{ title: "Uploading DOCX" },
						{ title: "Inspecting package" },
						{ title: "Converting with LibreOffice" },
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
						startAgainLabel: "Convert another DOCX",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your PDF is ready",
					errorTitle: "The DOCX was not converted"
				}) : /* @__PURE__ */ jsx(Fragment$1, { children: /* @__PURE__ */ jsx(PdfPreviewProvider, { children: /* @__PURE__ */ jsx("div", {
					className: "mx-auto max-w-5xl",
					children: !inspection ? /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(ToolSingleFileStage, {
						file: upload.data.file,
						format: sourceFormat,
						accept,
						disabled: upload.processing,
						onChoose: (files) => choose(files[0]),
						onReplace: (file) => choose(file),
						onRemove: reset,
						progress: upload.progress?.percentage ?? null,
						notes: `DOCX only · up to ${formatFileSize(limits.maxFileSizeBytes)}`
					}), errors.length > 0 && /* @__PURE__ */ jsx("div", {
						role: "alert",
						className: "mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
						children: /* @__PURE__ */ jsx("ul", {
							className: "list-disc pl-5",
							children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
						})
					})] }) : /* @__PURE__ */ jsxs("form", {
						id: "from-word-form",
						onSubmit: convert,
						children: [/* @__PURE__ */ jsxs(ToolSingleFileStage, {
							file: upload.data.file,
							format: sourceFormat,
							accept,
							disabled: process.processing,
							inspection,
							onChoose: (files) => choose(files[0]),
							onReplace: (file) => choose(file),
							onRemove: reset,
							notes: `DOCX only · up to ${formatFileSize(limits.maxFileSizeBytes)}`,
							children: [
								/* @__PURE__ */ jsx(ToolSettingsSection, {
									title: "Package summary",
									description: "Measured during the security inspection.",
									children: /* @__PURE__ */ jsxs("dl", {
										className: "grid grid-cols-2 gap-3 text-sm sm:grid-cols-4",
										children: [
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
												className: "text-slate-500",
												children: "Characters"
											}), /* @__PURE__ */ jsx("dd", {
												className: "font-semibold",
												children: inspection.characterCount.toLocaleString()
											})] }),
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
												className: "text-slate-500",
												children: "Embedded images"
											}), /* @__PURE__ */ jsx("dd", {
												className: "font-semibold",
												children: inspection.mediaCount
											})] }),
											packageFlags.map((flag) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
												className: "text-slate-500",
												children: flag.label
											}), /* @__PURE__ */ jsx("dd", {
												className: "font-semibold",
												children: flag.value
											})] }, flag.label))
										]
									})
								}),
								/* @__PURE__ */ jsx(ToolInlineNotice, {
									tone: "emerald",
									icon: /* @__PURE__ */ jsx(FileOutput, { size: 20 }),
									children: "The document package passed security inspection. Page count will be measured after LibreOffice renders the PDF."
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, { children: [
									"DOCX → PDF · ",
									inspection.characterCount.toLocaleString(),
									" characters ready to convert."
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
export { WordToPdf as default };
