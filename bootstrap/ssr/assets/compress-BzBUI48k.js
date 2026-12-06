import { useEffect, useRef, useState } from "react";
import { router, useForm } from "@inertiajs/react";
import { Rt as Minimize2, q as FilePlus2, x as Check } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, i as ToolToolbarDivider, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, o as ToolSummaryLine, r as ToolOptionCards } from "./tool-settings-GEfU9vum.js";
import { n as ToolSingleFileStage, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { n as claimFileHandoff, s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/compress.tsx
var levels = [
	{
		value: "balanced",
		label: "Balanced",
		detail: "Good quality with a smaller file."
	},
	{
		value: "strong",
		label: "Strong",
		detail: "Smaller file with reduced image quality."
	},
	{
		value: "maximum",
		label: "Maximum",
		detail: "Smallest practical file with more aggressive image compression."
	}
];
var capitalize = (value) => value[0].toUpperCase() + value.slice(1);
var toolId = "compress-pdf";
function CompressPdf({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		compression_level: "balanced"
	});
	const [inspection, setInspection] = useState(flash?.compressPdfInspection ?? null);
	const [result, setResult] = useState(flash?.compressPdfResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [levelOpen, setLevelOpen] = useState(false);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const [retrying, setRetrying] = useState(false);
	const fileInput = useRef(null);
	const level = levels.find((item) => item.value === process.data.compression_level) ?? levels[0];
	useEffect(() => track("tool_viewed", { tool: "compress_pdf" }), []);
	useEffect(() => {
		const value = flash?.compressPdfInspection;
		if (value) {
			setInspection(value);
			process.setData({
				operation: value.operation,
				capability: value.capability,
				compression_level: "balanced"
			});
		}
	}, [flash?.compressPdfInspection]);
	useEffect(() => {
		const value = flash?.compressPdfResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.compressPdfResult]);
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
	useEffect(() => {
		const handoff = claimFileHandoff({
			route: "/pdf/compress",
			acceptedFormats: ["pdf"]
		});
		if (!handoff) return;
		choose([handoff.file], handoff.sourceFormat);
		track("universal_handoff_completed", {
			tool: "compress_pdf",
			file_type: handoff.sourceFormat,
			output_format: "same",
			origin: handoff.origin
		});
	}, []);
	const inspect = (file) => {
		setErrors([]);
		track("tool_started", { tool: "compress_pdf" });
		upload.transform((data) => ({
			...data,
			file
		}));
		upload.post("/pdf/compress/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: (value) => {
				collectErrors(value);
				track("tool_failed", { tool: "compress_pdf" });
			}
		});
	};
	const compress = (event) => {
		event?.preventDefault();
		setErrors([]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/compress/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash?.compressPdfResult;
				if (value) {
					setResult(value);
					if (value.capability) process.setData("capability", value.capability);
					track(value.noReduction ? "compression_no_reduction" : "tool_completed", {
						tool: "compress_pdf",
						compression_level: value.compressionLevel,
						percent_saved: String(value.percentSaved),
						result_status: value.noReduction ? "no_reduction" : "success"
					});
				}
			},
			onError: (value) => {
				collectErrors(value);
				track("tool_failed", { tool: "compress_pdf" });
			},
			onFinish: () => setStage("idle")
		});
	};
	const retry = () => {
		if (!result?.retryLevel || !result.capability) return;
		const capability = result.capability;
		const retryLevel = result.retryLevel;
		track("compression_retry", {
			tool: "compress_pdf",
			compression_level: retryLevel
		});
		setErrors([]);
		setResult(null);
		setProgressOpen(true);
		setStage("processing");
		setRetrying(true);
		router.post("/pdf/compress/process", {
			operation: process.data.operation,
			capability,
			compression_level: retryLevel
		}, {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash?.compressPdfResult;
				if (value) {
					setResult(value);
					process.setData({
						operation: process.data.operation,
						capability: value.capability ?? capability,
						compression_level: value.compressionLevel
					});
					track(value.noReduction ? "compression_no_reduction" : "tool_completed", {
						tool: "compress_pdf",
						compression_level: value.compressionLevel,
						percent_saved: String(value.percentSaved),
						result_status: value.noReduction ? "no_reduction" : "success"
					});
				}
			},
			onError: (value) => {
				collectErrors(value);
				track("tool_failed", { tool: "compress_pdf" });
			},
			onFinish: () => {
				setStage("idle");
				setRetrying(false);
			}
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
		setRetrying(false);
	};
	const closeDialog = () => {
		if (process.processing || retrying) return;
		if (result) {
			reset();
			return;
		}
		setProgressOpen(false);
	};
	const download = (event) => {
		event.preventDefault();
		track("download_started", { tool: "compress_pdf" });
		if (result?.downloadUrl) {
			const link = document.createElement("a");
			link.href = result.downloadUrl;
			link.rel = "noopener";
			document.body.appendChild(link);
			link.click();
			link.remove();
		}
	};
	const openPicker = () => fileInput.current?.click();
	const submitLabel = upload.processing ? "Uploading…" : process.processing ? "Compressing…" : "Compress PDF";
	const submitButton = /* @__PURE__ */ jsx("button", {
		id: "compress-submit",
		type: "submit",
		form: "compress-form",
		disabled: !inspection || process.processing || retrying,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		tone: result.success ? "success" : "warning",
		title: result.success ? "Your compressed PDF is ready" : `This PDF is already well optimized${result.compressionLevel !== "maximum" ? ` at the ${capitalize(result.compressionLevel)} level` : ""}.`,
		summary: result.success ? `${result.pageCount} pages · ${formatFileSize(result.originalSize)} → ${formatFileSize(result.compressedSize ?? 0)}` : result.retryLevel ? `Try ${capitalize(result.retryLevel)} compression for a smaller file.` : "Maximum compression is already applied.",
		filename: result.success ? `compressed-${inspection?.filename ?? "document.pdf"}` : inspection?.filename ?? null,
		size: result.success ? result.compressedSize ?? result.originalSize : result.originalSize,
		metrics: result.success ? [
			{
				label: "Original",
				value: formatFileSize(result.originalSize)
			},
			{
				label: "Compressed",
				value: formatFileSize(result.compressedSize ?? 0)
			},
			{
				label: "Saved",
				value: `${formatFileSize(result.bytesSaved)} · ${result.percentSaved}%`
			}
		] : [{
			label: "Original",
			value: formatFileSize(result.originalSize)
		}, {
			label: "Compression level",
			value: capitalize(result.compressionLevel)
		}],
		originalSize: result.originalSize,
		resultSize: result.compressedSize ?? result.originalSize,
		savedBytes: result.bytesSaved,
		savedPercent: result.percentSaved,
		downloadUrl: result.success ? result.downloadUrl : null,
		downloadLabel: "Download PDF",
		expiresAt: result.success ? result.expiresAt : null
	} : null;
	const workflowActions = /* @__PURE__ */ jsx(FileWorkflowActions, {
		file: upload.data.file,
		sourceFormat,
		manifest: fileActionManifest,
		currentToolId: toolId,
		layout: "stacked",
		startAgainLabel: "Compress another PDF",
		onStartAgain: () => {
			reset();
			openPicker();
		}
	});
	const successActions = result?.noReduction ? /* @__PURE__ */ jsxs("div", {
		className: "mt-5 space-y-3",
		children: [result.retryLevel && /* @__PURE__ */ jsxs("button", {
			type: "button",
			onClick: retry,
			className: "inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
			children: ["Try ", capitalize(result.retryLevel)]
		}), workflowActions]
	}) : workflowActions;
	const progressSummary = inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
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
				description: "Reduce PDF file size while keeping your document usable.",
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
						open: levelOpen,
						onOpenChange: setLevelOpen,
						children: [/* @__PURE__ */ jsx(PopoverTrigger, {
							asChild: true,
							children: /* @__PURE__ */ jsx(ToolToolbarButton, {
								icon: /* @__PURE__ */ jsx(Minimize2, {
									"aria-hidden": "true",
									size: 16
								}),
								disabled: !inspection || process.processing,
								"aria-haspopup": "dialog",
								"aria-expanded": levelOpen,
								children: "Compression level"
							})
						}), /* @__PURE__ */ jsxs(PopoverContent, {
							className: "w-64 p-1",
							align: "start",
							children: [/* @__PURE__ */ jsx("p", {
								className: "px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: "Compression level"
							}), levels.map((item) => /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => {
									process.setData("compression_level", item.value);
									setLevelOpen(false);
								},
								className: "flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
								children: [/* @__PURE__ */ jsx("span", { children: item.label }), process.data.compression_level === item.value && /* @__PURE__ */ jsx(Check, {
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
						title: "How to compress a PDF",
						steps: [
							"Upload your PDF.",
							"Choose a compression level.",
							"Select Compress PDF.",
							"Compare the file sizes.",
							"Download the smaller PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Compression keeps the text readable and lowers the size of embedded images. Review the result before sharing it."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "What compression changes",
						items: [
							"Balanced keeps good quality while shrinking images and redundant data.",
							"Strong reduces image quality further for a smaller file.",
							"Maximum applies the most aggressive practical image compression.",
							"The original file on your device is never modified; you receive a new PDF."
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
						"Email attachments",
						"Portal uploads",
						"Application forms",
						"Archive storage",
						"Faster sharing"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "Will compressing reduce quality?",
							answer: "Balanced keeps good quality. Strong and Maximum reduce image quality more aggressively to create a smaller file. Text remains selectable."
						},
						{
							question: "Can I compress the same PDF twice?",
							answer: "Yes, but each pass can reduce quality further. Start from the original file when you want to try another level."
						},
						{
							question: "Can I compress an encrypted PDF?",
							answer: "Encrypted PDFs must be unlocked first with Unlock PDF. Password-protected files are rejected before compression."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the compressed PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Compressing PDF",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Compressing and verifying" },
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
					actions: successActions,
					readyTitle: "Your compressed PDF is ready",
					errorTitle: "The PDF was not compressed"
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
						id: "compress-form",
						onSubmit: compress,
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
								/* @__PURE__ */ jsx(ToolSettingsSection, {
									title: "Compression level",
									description: "Choose how much quality to trade for a smaller file.",
									children: /* @__PURE__ */ jsx(ToolOptionCards, {
										label: "Compression level",
										name: "compression-level",
										value: process.data.compression_level,
										onChange: (value) => process.setData("compression_level", value),
										options: levels.map((item) => ({
											value: item.value,
											label: item.label,
											description: item.detail
										})),
										disabled: process.processing
									})
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, { children: [
									level.label,
									": ",
									level.detail
								] }),
								/* @__PURE__ */ jsx("button", {
									type: "submit",
									disabled: process.processing,
									className: "flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden",
									children: process.processing ? "Compressing…" : "Compress PDF"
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
export { CompressPdf as default };
