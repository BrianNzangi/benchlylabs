import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { pt as ImageIcon, q as FilePlus2, x as Check } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, i as ToolToolbarDivider, m as ToolUses, n as ToolSegmentedControl, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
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
// resources/js/pages/tools/pdf/to-jpg.tsx
var toolId = "pdf-to-jpg";
var qualities = [{
	value: "standard",
	label: "Standard",
	detail: "Smaller images for sharing and previews."
}, {
	value: "high",
	label: "High",
	detail: "Sharper images with a larger file size."
}];
function PdfToJpg({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		page_mode: "all",
		selected_pages: "",
		quality: "standard"
	});
	const [inspection, setInspection] = useState(flash?.pdfToJpgInspection ?? null);
	const [result, setResult] = useState(flash?.pdfToJpgResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [qualityOpen, setQualityOpen] = useState(false);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	const pages = useMemo(() => inspection ? process.data.page_mode === "all" ? Array.from({ length: inspection.pageCount }, (_, index) => index + 1) : parsePageRange(process.data.selected_pages, inspection.pageCount) : [], [
		inspection,
		process.data.page_mode,
		process.data.selected_pages
	]);
	const overLimit = pages.length > limits.maxRenderPages;
	const allUnavailable = Boolean(inspection && inspection.pageCount > limits.maxRenderPages);
	const quality = qualities.find((item) => item.value === process.data.quality) ?? qualities[0];
	useEffect(() => track("tool_viewed", { tool: "pdf_to_jpg" }), []);
	useEffect(() => {
		if (flash?.pdfToJpgInspection) {
			setInspection(flash.pdfToJpgInspection);
			process.setData({
				operation: flash.pdfToJpgInspection.operation,
				capability: flash.pdfToJpgInspection.capability,
				page_mode: flash.pdfToJpgInspection.pageCount > limits.maxRenderPages ? "selected" : "all",
				selected_pages: "",
				quality: "standard"
			});
		}
	}, [flash?.pdfToJpgInspection]);
	useEffect(() => {
		const value = flash?.pdfToJpgResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.pdfToJpgResult]);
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
		track("tool_started", { tool: "pdf_to_jpg" });
		upload.transform((data) => ({
			...data,
			file
		}));
		upload.post("/pdf/to-jpg/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: (value) => {
				collectErrors(value);
				track("tool_failed", { tool: "pdf_to_jpg" });
			}
		});
	};
	const convert = (event) => {
		event.preventDefault();
		setErrors([]);
		if (!pages.length) return setErrors(["Enter at least one valid page to convert."]);
		if (overLimit) return setErrors([`You can convert up to ${limits.maxRenderPages} pages at a time.`]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/to-jpg/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.pdfToJpgResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "pdf_to_jpg",
						converted_page_count: String(value.imageCount),
						quality_preset: process.data.quality,
						output_type: value.outputType
					});
				}
			},
			onError: (value) => {
				collectErrors(value);
				track("tool_failed", { tool: "pdf_to_jpg" });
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
		track("download_started", {
			tool: "pdf_to_jpg",
			output_type: result?.outputType ?? "unknown"
		});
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
	const canSubmit = Boolean(inspection) && !process.processing && pages.length > 0 && !overLimit;
	const submitLabel = process.processing ? "Converting…" : "Convert to JPG";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "to-jpg-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.imageCount} ${result.imageCount === 1 ? "image" : "images"} · ${result.outputType.toUpperCase()}`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [{
			label: "Images",
			value: String(result.imageCount)
		}, {
			label: "Output",
			value: result.outputType.toUpperCase()
		}],
		downloadUrl: result.downloadUrl,
		downloadLabel: result.outputType === "jpg" ? "Download JPG" : "Download ZIP",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${pages.length} ${pages.length === 1 ? "image" : "images"} · ${quality.label}` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/to-jpg",
				acceptedFormats: ["pdf"],
				acceptedTargets: ["jpg"],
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
				description: "Turn PDF pages into JPG images and download them instantly.",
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
					/* @__PURE__ */ jsx(ToolSegmentedControl, {
						label: "Page scope",
						value: process.data.page_mode,
						onChange: (value) => process.setData("page_mode", value),
						options: [{
							value: "all",
							label: "All pages",
							disabled: allUnavailable
						}, {
							value: "selected",
							label: "Selected"
						}]
					}),
					/* @__PURE__ */ jsxs(Popover, {
						open: qualityOpen,
						onOpenChange: setQualityOpen,
						children: [/* @__PURE__ */ jsx(PopoverTrigger, {
							asChild: true,
							children: /* @__PURE__ */ jsx(ToolToolbarButton, {
								icon: /* @__PURE__ */ jsx(ImageIcon, {
									"aria-hidden": "true",
									size: 16
								}),
								disabled: !inspection || process.processing,
								"aria-haspopup": "dialog",
								"aria-expanded": qualityOpen,
								children: "Quality"
							})
						}), /* @__PURE__ */ jsxs(PopoverContent, {
							className: "w-56 p-1",
							align: "start",
							children: [/* @__PURE__ */ jsx("p", {
								className: "px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: "Image quality"
							}), qualities.map((item) => /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => {
									process.setData("quality", item.value);
									setQualityOpen(false);
								},
								className: "flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
								children: [/* @__PURE__ */ jsx("span", { children: item.label }), process.data.quality === item.value && /* @__PURE__ */ jsx(Check, {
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
						title: "How to convert a PDF to JPG",
						steps: [
							"Upload your PDF.",
							"Choose all pages or select specific pages.",
							"Choose image quality.",
							"Convert to JPG.",
							"Download your JPG or ZIP file."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "A single page downloads as a JPG. Multiple pages download together in a ZIP archive."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "All pages or selected pages",
						items: [
							"All pages renders every page in the PDF.",
							"Selected pages renders only the pages you list, such as 1,3-5,8.",
							"Standard quality creates smaller images; High keeps more detail.",
							"The original PDF on your device is never modified."
						]
					}),
					/* @__PURE__ */ jsx(ToolLimits, { items: [
						{
							label: "Format",
							value: "PDF only"
						},
						{
							label: "Max images",
							value: limits.maxRenderPages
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
						"Presentation slides",
						"Social media previews",
						"Website thumbnails",
						"Design references",
						"Sharing single pages"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "What resolution do the JPGs use?",
							answer: "Pages are rendered at a practical screen resolution. High quality keeps more detail and produces larger image files."
						},
						{
							question: "Is transparency preserved?",
							answer: "JPG does not support transparency. Transparent areas are filled with a solid background on the rendered page."
						},
						{
							question: "Why is there a page limit?",
							answer: `Rendering is limited to ${limits.maxRenderPages} pages per run. For larger documents, convert the pages in smaller groups.`
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the JPG or ZIP output are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Rendering pages",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Rendering pages" },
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
						startAgainLabel: "Convert another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: `Your ${result?.outputType === "jpg" ? "JPG is" : "JPG images are"} ready`,
					errorTitle: "The pages were not converted"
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
						notes: `PDF only · up to ${formatFileSize(limits.maxFileSizeBytes)} · max ${limits.maxRenderPages} pages`
					}), errors.length > 0 && /* @__PURE__ */ jsx("div", {
						role: "alert",
						className: "mx-auto mt-4 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
						children: /* @__PURE__ */ jsx("ul", {
							className: "list-disc pl-5",
							children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
						})
					})] }) : /* @__PURE__ */ jsxs("form", {
						id: "to-jpg-form",
						onSubmit: convert,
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
									title: "Pages",
									description: "Choose which pages become images.",
									children: [
										/* @__PURE__ */ jsx(ToolOptionCards, {
											label: "Page scope",
											name: "jpg-scope",
											value: process.data.page_mode,
											onChange: (value) => process.setData("page_mode", value),
											options: [{
												value: "all",
												label: "All pages",
												disabled: allUnavailable
											}, {
												value: "selected",
												label: "Selected pages"
											}],
											columns: 2,
											disabled: process.processing
										}),
										allUnavailable && /* @__PURE__ */ jsxs(ToolInlineNotice, {
											tone: "amber",
											className: "mt-3",
											children: [
												"This PDF has more than ",
												limits.maxRenderPages,
												" pages. Select specific pages instead."
											]
										}),
										process.data.page_mode === "selected" && /* @__PURE__ */ jsxs("div", {
											className: "mt-4",
											children: [
												/* @__PURE__ */ jsx("label", {
													htmlFor: "jpg-selection",
													className: "font-medium",
													children: "Pages to convert"
												}),
												/* @__PURE__ */ jsx("input", {
													id: "jpg-selection",
													value: process.data.selected_pages,
													onChange: (event) => process.setData("selected_pages", event.target.value),
													placeholder: "1,3-5,8",
													className: "mt-2 w-full rounded-lg border px-4 py-3"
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
										})
									]
								}),
								/* @__PURE__ */ jsx(ToolSettingsSection, {
									title: "Quality",
									description: "Balance image detail against file size.",
									children: /* @__PURE__ */ jsx(ToolOptionCards, {
										label: "Quality",
										name: "jpg-quality",
										value: process.data.quality,
										onChange: (value) => process.setData("quality", value),
										options: qualities,
										columns: 2,
										disabled: process.processing
									})
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, {
									tone: overLimit ? "red" : "brand",
									children: [
										pages.length,
										" ",
										pages.length === 1 ? "image" : "images",
										" will be created",
										overLimit ? ` — reduce to ${limits.maxRenderPages} or fewer.` : "."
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
export { PdfToJpg as default };
