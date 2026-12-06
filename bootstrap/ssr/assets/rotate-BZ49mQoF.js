import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { nn as RotateCcw, q as FilePlus2, rn as RotateCw } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, i as ToolToolbarDivider, m as ToolUses, n as ToolSegmentedControl, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, o as ToolSummaryLine, r as ToolOptionCards } from "./tool-settings-GEfU9vum.js";
import { n as ToolSingleFileStage, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { t as parsePageRange } from "./page-range-C08xfVsi.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/rotate.tsx
var rotations = [
	{
		value: "counterclockwise",
		label: "90° left",
		icon: RotateCcw,
		degrees: -90
	},
	{
		value: "clockwise",
		label: "90° right",
		icon: RotateCw,
		degrees: 90
	},
	{
		value: "half-turn",
		label: "180°",
		icon: RotateCw,
		degrees: 180
	}
];
var toolId = "rotate-pdf";
function Rotate({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		scope: "all",
		rotation: "clockwise",
		selection: ""
	});
	const [inspection, setInspection] = useState(flash?.rotateInspection ?? null);
	const [result, setResult] = useState(flash?.rotateResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	const selected = useMemo(() => inspection && process.data.scope === "selected" ? parsePageRange(process.data.selection, inspection.pageCount) : [], [
		inspection,
		process.data.scope,
		process.data.selection
	]);
	useEffect(() => track("tool_viewed", { tool: "pdf_rotate" }), []);
	useEffect(() => {
		if (flash?.rotateInspection) {
			setInspection(flash.rotateInspection);
			process.setData((data) => ({
				...data,
				operation: flash.rotateInspection.operation,
				capability: flash.rotateInspection.capability
			}));
		}
	}, [flash?.rotateInspection]);
	useEffect(() => {
		const value = flash?.rotateResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.rotateResult]);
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
		upload.post("/pdf/rotate/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const submit = (event) => {
		event.preventDefault();
		setErrors([]);
		if (process.data.scope === "selected" && !selected.length) return setErrors(["Enter at least one valid page to rotate."]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/rotate/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.rotateResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "pdf_rotate",
						rotation: value.rotation,
						scope: value.scope
					});
				}
			},
			onError: (values) => {
				collectErrors(values);
				track("tool_failed", { tool: "pdf_rotate" });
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
		track("download_started", { tool: "pdf_rotate" });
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
	const rotation = rotations.find((item) => item.value === process.data.rotation) ?? rotations[1];
	const rotationLabel = rotation.label;
	const selectedCount = process.data.scope === "all" ? inspection?.pageCount ?? 0 : selected.length;
	const canSubmit = Boolean(inspection) && !process.processing && selectedCount > 0;
	const submitLabel = process.processing ? "Rotating…" : "Rotate PDF";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "rotate-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.scope === "all" ? `All ${result.pageCount}` : String(result.rotatedPageCount)} ${result.pageCount === 1 ? "page" : "pages"} rotated`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [
			{
				label: "Pages",
				value: String(result.pageCount)
			},
			{
				label: "Rotated",
				value: result.scope === "all" ? `All ${result.pageCount}` : String(result.rotatedPageCount)
			},
			{
				label: "Rotation",
				value: rotationLabel
			}
		],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download rotated PDF",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.pageCount} pages · ${rotationLabel}` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/rotate",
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
				description: "Rotate all pages or selected pages in a PDF.",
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
					rotations.map((item) => {
						const Icon = item.icon;
						const active = process.data.rotation === item.value;
						return /* @__PURE__ */ jsx(ToolToolbarButton, {
							icon: /* @__PURE__ */ jsx(Icon, {
								"aria-hidden": "true",
								size: 16
							}),
							"aria-pressed": active,
							onClick: () => process.setData("rotation", item.value),
							disabled: !inspection || process.processing,
							className: active ? "bg-brand-soft text-brand-ink" : void 0,
							children: item.label
						}, item.value);
					}),
					/* @__PURE__ */ jsx(ToolToolbarDivider, {}),
					/* @__PURE__ */ jsx(ToolSegmentedControl, {
						label: "Page scope",
						value: process.data.scope,
						onChange: (value) => process.setData("scope", value),
						options: [{
							value: "all",
							label: "All pages"
						}, {
							value: "selected",
							label: "Selected"
						}]
					}),
					/* @__PURE__ */ jsx(ToolToolbarStat, { children: inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : "No file" })
				] }),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How to rotate a PDF",
						steps: [
							"Upload your PDF.",
							"Choose to rotate all pages or selected pages.",
							"Pick a rotation direction.",
							"Rotate the pages and download your PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Rotating changes the page orientation only. Text, images and links stay intact."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "All pages or selected pages",
						items: [
							"All pages applies the same rotation to every page in the document.",
							"Selected pages rotates only the pages you list, such as 1, 3-5.",
							"Use 180° when a page was scanned upside down.",
							"The preview shows the chosen rotation without changing the source file."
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
							label: "Rotations",
							value: "90° left, 90° right, 180°"
						},
						{
							label: "Files deleted",
							value: `After ${limits.ttlMinutes} minutes`
						}
					] }),
					/* @__PURE__ */ jsx(ToolUses, { uses: [
						"Upside-down scans",
						"Landscape tables",
						"Phone photos in PDFs",
						"Presentation handouts",
						"Print-ready pages"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "Does rotation reduce quality?",
							answer: "No. The page orientation changes without rasterizing the content, so text and images keep their original quality."
						},
						{
							question: "Can I rotate a page twice?",
							answer: "Yes. Each rotation applies to the current orientation, so two 90° rotations produce a 180° result. Start from the original if you want a clean pass."
						},
						{
							question: "What about mixed page sizes?",
							answer: "Every page keeps its own size and orientation. Rotating one page does not resize the others."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the rotated PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Rotating PDF",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Rotating pages" },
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
						startAgainLabel: "Rotate another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your rotated PDF is ready",
					errorTitle: "The PDF was not rotated"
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
						id: "rotate-form",
						onSubmit: submit,
						children: [/* @__PURE__ */ jsxs(ToolSingleFileStage, {
							file: upload.data.file,
							format: sourceFormat,
							accept: "application/pdf,.pdf",
							disabled: process.processing,
							inspection,
							rotation: rotation.degrees,
							onChoose: (files) => choose(files),
							onReplace: (file) => choose([file]),
							onRemove: reset,
							children: [
								/* @__PURE__ */ jsxs(ToolSettingsSection, {
									title: "Pages",
									description: "Rotate every page or only the pages you choose.",
									children: [/* @__PURE__ */ jsx(ToolOptionCards, {
										label: "Page scope",
										name: "rotate-scope",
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
									}), process.data.scope === "selected" && /* @__PURE__ */ jsxs("div", {
										className: "mt-4",
										children: [
											/* @__PURE__ */ jsx("label", {
												htmlFor: "rotate-selection",
												className: "font-medium",
												children: "Pages to rotate"
											}),
											/* @__PURE__ */ jsx("input", {
												id: "rotate-selection",
												value: process.data.selection,
												onChange: (event) => process.setData("selection", event.target.value),
												placeholder: "1,3-5,8",
												className: "mt-2 w-full rounded-lg border px-4 py-3"
											}),
											/* @__PURE__ */ jsxs("p", {
												className: "mt-1 text-sm text-slate-500",
												children: [
													"Pages 1–",
													inspection.pageCount,
													"; ranges and comma-separated pages are supported. ",
													selected.length,
													" selected."
												]
											})
										]
									})]
								}),
								/* @__PURE__ */ jsx(ToolSettingsSection, {
									title: "Rotation",
									description: "The preview follows this choice.",
									children: /* @__PURE__ */ jsx(ToolOptionCards, {
										label: "Rotation",
										name: "rotate-rotation",
										value: process.data.rotation,
										onChange: (value) => process.setData("rotation", value),
										options: rotations.map((item) => ({
											value: item.value,
											label: item.label,
											icon: /* @__PURE__ */ jsx(item.icon, {
												"aria-hidden": "true",
												size: 20
											})
										})),
										disabled: process.processing
									})
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, { children: [
									selectedCount,
									" ",
									selectedCount === 1 ? "page" : "pages",
									" will be rotated ",
									rotationLabel,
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
export { Rotate as default };
