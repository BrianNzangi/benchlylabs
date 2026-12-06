import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { q as FilePlus2 } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, n as ToolInlineNotice, o as ToolSummaryLine } from "./tool-settings-GEfU9vum.js";
import { n as ToolSingleFileStage, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { t as parsePageRange } from "./page-range-C08xfVsi.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/delete-pages.tsx
var toolId = "delete-pdf-pages";
function DeletePages({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		selection: ""
	});
	const [inspection, setInspection] = useState(flash?.deletePagesInspection ?? null);
	const [result, setResult] = useState(flash?.deletePagesResult ?? null);
	const [errors, setErrors] = useState([]);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	const deleted = useMemo(() => inspection ? parsePageRange(process.data.selection, inspection.pageCount) : [], [inspection, process.data.selection]);
	const remaining = inspection ? inspection.pageCount - deleted.length : 0;
	useEffect(() => track("tool_viewed", { tool: "pdf_delete_pages" }), []);
	useEffect(() => {
		if (flash?.deletePagesInspection) {
			setInspection(flash.deletePagesInspection);
			process.setData({
				operation: flash.deletePagesInspection.operation,
				capability: flash.deletePagesInspection.capability,
				selection: ""
			});
		}
	}, [flash?.deletePagesInspection]);
	useEffect(() => {
		const value = flash?.deletePagesResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.deletePagesResult]);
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
		upload.post("/pdf/delete-pages/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const submit = (event) => {
		event.preventDefault();
		setErrors([]);
		if (!deleted.length) return setErrors(["Enter at least one page to delete."]);
		if (!remaining) return setErrors(["You must keep at least one page in the PDF."]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/delete-pages/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.deletePagesResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "pdf_delete_pages",
						deleted_page_count: String(value.deletedPageCount),
						remaining_page_count: String(value.pageCount)
					});
				}
			},
			onError: (values) => {
				collectErrors(values);
				track("tool_failed", { tool: "pdf_delete_pages" });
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
		track("download_started", { tool: "pdf_delete_pages" });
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
	const canSubmit = Boolean(inspection) && !process.processing && deleted.length > 0 && remaining > 0;
	const submitLabel = process.processing ? "Removing pages…" : "Delete Pages";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "delete-pages-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.pageCount} pages remaining · ${result.deletedPageCount} deleted`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [{
			label: "Pages remaining",
			value: String(result.pageCount)
		}, {
			label: "Pages deleted",
			value: String(result.deletedPageCount)
		}],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download PDF",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.pageCount} pages · ${deleted.length} to remove` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/delete-pages",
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
				description: "Remove pages you no longer need and download a new PDF. Your original is never modified.",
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
						title: "How to delete PDF pages",
						steps: [
							"Upload your PDF.",
							"Enter the pages to delete (for example 2 or 4-6).",
							"Review the deleted and remaining counts.",
							"Delete the pages and download a new PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Your original PDF is never modified. You always receive a new file."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "What deleting pages does",
						items: [
							"Removes only the pages you list and keeps every other page in order.",
							"Creates a new PDF; the file on your device is untouched.",
							"Supports single pages and ranges such as 2,4-6.",
							"Requires at least one page to remain in the document."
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
						"Removing blank pages",
						"Dropping cover sheets",
						"Trimming drafts",
						"Removing duplicates",
						"Preparing submissions"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "Can I recover a deleted page?",
							answer: "Yes. The original file is unchanged, so upload it again and delete a different selection."
						},
						{
							question: "Is the original file modified?",
							answer: "No. The tool always creates a new PDF and leaves the source file on your device untouched."
						},
						{
							question: "Can I delete pages from an encrypted PDF?",
							answer: "Unlock the PDF first with Unlock PDF. Protected files are rejected before the page removal step."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the new PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Removing pages",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Removing pages" },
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
						startAgainLabel: "Delete pages from another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your new PDF is ready",
					errorTitle: "The pages were not removed"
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
						id: "delete-pages-form",
						onSubmit: submit,
						children: [/* @__PURE__ */ jsxs(ToolSingleFileStage, {
							file: upload.data.file,
							format: sourceFormat,
							accept: "application/pdf,.pdf",
							disabled: process.processing,
							inspection,
							overlay: deleted.length > 0 ? `${deleted.length} of ${inspection.pageCount} pages will be removed` : void 0,
							onChoose: (files) => choose(files),
							onReplace: (file) => choose([file]),
							onRemove: reset,
							children: [
								/* @__PURE__ */ jsxs(ToolSettingsSection, {
									title: "Pages to delete",
									description: "Enter single pages or ranges separated by commas.",
									children: [
										/* @__PURE__ */ jsx("label", {
											htmlFor: "delete-selection",
											className: "sr-only",
											children: "Pages to delete"
										}),
										/* @__PURE__ */ jsx("input", {
											id: "delete-selection",
											value: process.data.selection,
											onChange: (event) => process.setData("selection", event.target.value),
											placeholder: "2,4-6",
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
								remaining === 0 && /* @__PURE__ */ jsx(ToolInlineNotice, {
									tone: "red",
									children: "You must keep at least one page in the PDF. Change the selection before deleting."
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, {
									tone: remaining === 0 ? "red" : "brand",
									children: [
										deleted.length,
										" ",
										deleted.length === 1 ? "page" : "pages",
										" will be deleted, leaving ",
										remaining,
										"."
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
export { DeletePages as default };
