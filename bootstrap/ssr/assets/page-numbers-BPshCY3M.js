import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { Et as ListOrdered, q as FilePlus2, x as Check } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, i as ToolToolbarDivider, m as ToolUses, n as ToolSegmentedControl, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { n as ToolSingleFileStage, r as ToolFilePreview, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, i as ToolSelectField, o as ToolSummaryLine, r as ToolOptionCards, t as ToolField } from "./tool-settings-GEfU9vum.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { t as parsePageRange } from "./page-range-C08xfVsi.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/page-numbers.tsx
var toolId = "pdf-page-numbers";
var positions = [
	{
		value: "top-left",
		label: "Top left",
		short: "TL",
		area: "items-start justify-start"
	},
	{
		value: "top-center",
		label: "Top center",
		short: "TC",
		area: "items-start justify-center"
	},
	{
		value: "top-right",
		label: "Top right",
		short: "TR",
		area: "items-start justify-end"
	},
	{
		value: "bottom-left",
		label: "Bottom left",
		short: "BL",
		area: "items-end justify-start"
	},
	{
		value: "bottom-center",
		label: "Bottom center",
		short: "BC",
		area: "items-end justify-center"
	},
	{
		value: "bottom-right",
		label: "Bottom right",
		short: "BR",
		area: "items-end justify-end"
	}
];
var formats = [
	{
		value: "number",
		label: "1"
	},
	{
		value: "page-number",
		label: "Page 1"
	},
	{
		value: "number-of-total",
		label: "1 of N"
	},
	{
		value: "page-number-of-total",
		label: "Page 1 of N"
	}
];
function PageNumbers({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		scope: "all",
		selection: "",
		starting_number: 1,
		format: "number",
		position: "bottom-center",
		font_size: 10
	});
	const [inspection, setInspection] = useState(flash?.pageNumbersInspection ?? null);
	const [result, setResult] = useState(flash?.pageNumbersResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [positionOpen, setPositionOpen] = useState(false);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	const selectedPages = useMemo(() => inspection && process.data.scope === "selected" ? parsePageRange(process.data.selection, inspection.pageCount) : [], [
		inspection,
		process.data.scope,
		process.data.selection
	]);
	const numberedCount = inspection ? process.data.scope === "all" ? inspection.pageCount : selectedPages.length : 0;
	useEffect(() => track("tool_viewed", { tool: "pdf-page-numbers" }), []);
	useEffect(() => {
		if (flash?.pageNumbersInspection) {
			setInspection(flash.pageNumbersInspection);
			process.setData((data) => ({
				...data,
				operation: flash.pageNumbersInspection.operation,
				capability: flash.pageNumbersInspection.capability
			}));
		}
	}, [flash?.pageNumbersInspection]);
	useEffect(() => {
		const value = flash?.pageNumbersResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.pageNumbersResult]);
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
		track("tool_started", { tool: "pdf-page-numbers" });
		upload.transform((data) => ({
			...data,
			file
		}));
		upload.post("/pdf/page-numbers/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const submit = (event) => {
		event.preventDefault();
		setErrors([]);
		if (process.data.scope === "selected" && !selectedPages.length) return setErrors(["Enter page numbers or ranges such as 1, 3-5, 8."]);
		if (process.data.starting_number < 1 || process.data.starting_number > 999999) return setErrors(["Enter a valid starting page number."]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/page-numbers/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.pageNumbersResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "pdf-page-numbers",
						page_count: String(value.pageCount),
						numbered_page_count: String(value.numberedPageCount),
						position: value.position,
						format: value.format,
						duration: String(value.durationMilliseconds)
					});
				}
			},
			onError: (values) => {
				collectErrors(values);
				track("tool_failed", { tool: "pdf-page-numbers" });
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
		track("download_started", { tool: "pdf-page-numbers" });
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
	const canSubmit = Boolean(inspection) && !process.processing && numberedCount > 0;
	const submitLabel = process.processing ? "Adding numbers…" : "Add Page Numbers";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "page-numbers-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"} · ${result.numberedPageCount} numbered`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [
			{
				label: "Pages",
				value: String(result.pageCount)
			},
			{
				label: "Numbered",
				value: String(result.numberedPageCount)
			},
			{
				label: "Starts at",
				value: String(result.startingNumber)
			}
		],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download PDF",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.pageCount} pages · ${numberedCount} numbered` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	const position = positions.find((item) => item.value === process.data.position) ?? positions[4];
	const previewText = process.data.format === "page-number" ? `Page ${process.data.starting_number}` : process.data.format === "number-of-total" ? `${process.data.starting_number} of ${numberedCount}` : process.data.format === "page-number-of-total" ? `Page ${process.data.starting_number} of ${numberedCount}` : String(process.data.starting_number);
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/page-numbers",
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
				description: "Add page numbers to your PDF and choose where they appear. Numbers stay selectable.",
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
						label: "Pages to number",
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
					/* @__PURE__ */ jsxs(Popover, {
						open: positionOpen,
						onOpenChange: setPositionOpen,
						children: [/* @__PURE__ */ jsx(PopoverTrigger, {
							asChild: true,
							children: /* @__PURE__ */ jsx(ToolToolbarButton, {
								icon: /* @__PURE__ */ jsx(ListOrdered, {
									"aria-hidden": "true",
									size: 16
								}),
								disabled: !inspection || process.processing,
								"aria-haspopup": "dialog",
								"aria-expanded": positionOpen,
								children: "Position"
							})
						}), /* @__PURE__ */ jsxs(PopoverContent, {
							className: "w-52 p-1",
							align: "start",
							children: [/* @__PURE__ */ jsx("p", {
								className: "px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: "Position"
							}), positions.map((item) => /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => {
									process.setData("position", item.value);
									setPositionOpen(false);
								},
								className: "flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
								children: [/* @__PURE__ */ jsx("span", { children: item.label }), process.data.position === item.value && /* @__PURE__ */ jsx(Check, {
									"aria-hidden": "true",
									size: 15
								})]
							}, item.value))]
						})]
					}),
					/* @__PURE__ */ jsx(ToolToolbarStat, { children: inspection ? `${inspection.pageCount} pages · ${numberedCount} numbered` : "No file" })
				] }),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How to add page numbers to a PDF",
						steps: [
							"Upload your PDF.",
							"Choose which pages to number.",
							"Select the format and position.",
							"Choose the starting number and font size.",
							"Add the numbers and download your PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Numbers are added as selectable vector text. Existing text, images, links, page sizes and rotations are preserved."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "Positions and formats",
						items: [
							"Six positions place the number in a page corner or edge centre.",
							"Plain numbers, “Page 1”, “1 of N” and “Page 1 of N” are supported.",
							"For “of N” formats, N is the number of selected pages.",
							"The preview follows your position, format and font size."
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
							label: "Font sizes",
							value: limits.fontSizes.map((size) => `${size} pt`).join(", ")
						},
						{
							label: "Files deleted",
							value: `After ${limits.ttlMinutes} minutes`
						}
					] }),
					/* @__PURE__ */ jsx(ToolUses, { uses: [
						"Reports",
						"Contracts",
						"Manuscripts",
						"Printed handouts",
						"Court filings"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "Are the numbers selectable text?",
							answer: "Yes. Numbers are added as native vector text, not baked into a screenshot."
						},
						{
							question: "What if the PDF already has numbers?",
							answer: "The tool adds another number layer. Choose a different position or start from a PDF without existing numbers for a clean result."
						},
						{
							question: "How do mixed page sizes work?",
							answer: "Each page keeps its own size and orientation. The number is placed relative to that page."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the numbered PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Adding page numbers",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Adding numbers" },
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
						startAgainLabel: "Number another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your numbered PDF is ready",
					errorTitle: "Page numbers were not added"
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
						id: "page-numbers-form",
						onSubmit: submit,
						children: [/* @__PURE__ */ jsxs(ToolSingleFileStage, {
							file: upload.data.file,
							format: sourceFormat,
							accept: "application/pdf,.pdf",
							disabled: process.processing,
							inspection,
							showPreview: false,
							onChoose: (files) => choose(files),
							onReplace: (file) => choose([file]),
							onRemove: reset,
							children: [/* @__PURE__ */ jsxs("div", {
								className: "grid gap-6 lg:grid-cols-[1fr_320px]",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "space-y-4",
									children: [
										/* @__PURE__ */ jsxs(ToolSettingsSection, {
											title: "Pages",
											description: "Number every page or only the pages you choose.",
											children: [/* @__PURE__ */ jsx(ToolOptionCards, {
												label: "Page scope",
												name: "number-scope",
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
														htmlFor: "number-selection",
														className: "font-medium",
														children: "Pages to number"
													}),
													/* @__PURE__ */ jsx("input", {
														id: "number-selection",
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
															selectedPages.length,
															" selected."
														]
													})
												]
											})]
										}),
										/* @__PURE__ */ jsx(ToolSettingsSection, {
											title: "Position",
											description: "Avoid placing numbers over important content.",
											children: /* @__PURE__ */ jsx(ToolOptionCards, {
												label: "Position",
												name: "number-position",
												value: process.data.position,
												onChange: (value) => process.setData("position", value),
												options: positions.map((item) => ({
													value: item.value,
													label: item.short,
													ariaLabel: item.label
												})),
												columns: 3,
												disabled: process.processing
											})
										}),
										/* @__PURE__ */ jsx(ToolSettingsSection, {
											title: "Number format",
											children: /* @__PURE__ */ jsx(ToolOptionCards, {
												label: "Number format",
												name: "number-format",
												value: process.data.format,
												onChange: (value) => process.setData("format", value),
												options: formats,
												columns: 4,
												disabled: process.processing
											})
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "grid gap-4 sm:grid-cols-2",
											children: [/* @__PURE__ */ jsx(ToolField, {
												label: "Start numbering at",
												htmlFor: "starting-number",
												children: /* @__PURE__ */ jsx("input", {
													id: "starting-number",
													type: "number",
													min: "1",
													max: "999999",
													value: process.data.starting_number,
													onChange: (event) => process.setData("starting_number", Number(event.target.value)),
													className: "w-full rounded-lg border px-4 py-3"
												})
											}), /* @__PURE__ */ jsx(ToolSelectField, {
												label: "Font size",
												id: "font-size",
												value: String(process.data.font_size),
												onValueChange: (value) => process.setData("font_size", Number(value)),
												options: limits.fontSizes.map((size) => ({
													value: String(size),
													label: `${size} pt`
												}))
											})]
										}),
										/* @__PURE__ */ jsxs(ToolSummaryLine, { children: [
											numberedCount,
											" ",
											numberedCount === 1 ? "page" : "pages",
											" will be numbered, starting at ",
											process.data.starting_number,
											"."
										] }),
										/* @__PURE__ */ jsx("p", {
											className: "text-sm text-slate-500",
											children: "Choose a position that doesn't overlap important document content."
										})
									]
								}), /* @__PURE__ */ jsxs("aside", { children: [
									/* @__PURE__ */ jsx("p", {
										className: "font-semibold",
										children: "Approximate preview"
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "relative mt-2 overflow-hidden rounded-lg border bg-white",
										children: [/* @__PURE__ */ jsx(ToolFilePreview, {
											file: upload.data.file,
											format: sourceFormat
										}), /* @__PURE__ */ jsx("div", {
											className: `pointer-events-none absolute inset-0 flex p-4 ${position.area}`,
											children: /* @__PURE__ */ jsx("span", {
												className: "whitespace-nowrap font-semibold text-slate-800",
												style: { fontSize: `${Math.max(9, process.data.font_size * 1.2)}px` },
												children: previewText
											})
										})]
									}),
									/* @__PURE__ */ jsx("p", {
										className: "mt-2 text-xs text-slate-500",
										children: "Preview is approximate. Final placement is calculated per page."
									})
								] })]
							}), /* @__PURE__ */ jsx("button", {
								type: "submit",
								disabled: !canSubmit,
								className: "flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden",
								children: submitLabel
							})]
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
export { PageNumbers as default };
