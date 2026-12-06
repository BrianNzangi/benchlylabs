import { useEffect, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { H as EyeOff, V as Eye, q as FilePlus2 } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, o as ToolSummaryLine, t as ToolField } from "./tool-settings-GEfU9vum.js";
import { n as ToolSingleFileStage, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/unlock.tsx
var toolId = "unlock-pdf";
function Unlock({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		password: ""
	});
	const [inspection, setInspection] = useState(flash?.unlockInspection ?? null);
	const [result, setResult] = useState(flash?.unlockResult ?? null);
	const [errors, setErrors] = useState([]);
	const [show, setShow] = useState(false);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	useEffect(() => track("tool_viewed", { tool: "pdf_unlock" }), []);
	useEffect(() => {
		if (flash?.unlockInspection) {
			setInspection(flash.unlockInspection);
			process.setData({
				operation: flash.unlockInspection.operation,
				capability: flash.unlockInspection.capability,
				password: ""
			});
		}
	}, [flash?.unlockInspection]);
	useEffect(() => {
		const value = flash?.unlockResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.unlockResult]);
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
		upload.post("/pdf/unlock/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const submit = (event) => {
		event.preventDefault();
		setErrors([]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/unlock/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.unlockResult;
				if (value) {
					setResult(value);
					process.setData("password", "");
					track("tool_completed", { tool: "pdf_unlock" });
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
		setShow(false);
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
		track("download_started", { tool: "pdf_unlock" });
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
	const canSubmit = Boolean(inspection) && !process.processing && process.data.password.length > 0;
	const submitLabel = process.processing ? "Unlocking…" : "Unlock PDF";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "unlock-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"} · protection removed`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [{
			label: "Pages",
			value: String(result.pageCount)
		}],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download unlocked PDF",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.pageCount} pages · removing protection` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/unlock",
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
				description: "Remove password protection when you know the correct password.",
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
				privacyNote: "Passwords are used only for processing and are never stored or logged.",
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How unlocking works",
						steps: [
							"Upload the protected PDF.",
							"Enter the password you already know.",
							"Remove the protection.",
							"Download the unlocked PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Use this tool only for documents you own or are authorised to open."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "What unlocking does",
						items: [
							"Creates a copy without the open password.",
							"Keeps the pages, text, images and links unchanged.",
							"Leaves the protected original on your device untouched.",
							"Never stores or logs the password used for processing."
						]
					}),
					/* @__PURE__ */ jsx(ToolLimits, { items: [
						{
							label: "Format",
							value: "PDF only"
						},
						{
							label: "Password",
							value: "The current password"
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
						"Your own archived PDFs",
						"Documents from your employer",
						"Old invoices",
						"Personal scans",
						"Backup copies"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "What if I forgot the password?",
							answer: "This tool cannot guess or recover a password. Ask the document owner for the correct password before unlocking."
						},
						{
							question: "Does unlocking change document permissions?",
							answer: "The unlocked copy opens without the password. Any owner-level permissions applied by the original document are not recreated."
						},
						{
							question: "Is the PDF still protected after unlocking?",
							answer: "No. The output is a new unprotected PDF. Protect it again with Protect PDF if you need a password later."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the unlocked PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Removing PDF protection",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Removing protection" },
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
						startAgainLabel: "Unlock another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your unlocked PDF is ready",
					errorTitle: "The PDF was not unlocked"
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
						id: "unlock-form",
						onSubmit: submit,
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
									title: "Password",
									description: "Enter the password that currently protects this PDF.",
									children: /* @__PURE__ */ jsx(ToolField, {
										label: "Password",
										htmlFor: "unlock-password",
										children: /* @__PURE__ */ jsxs("div", {
											className: "relative",
											children: [/* @__PURE__ */ jsx("input", {
												id: "unlock-password",
												type: show ? "text" : "password",
												autoComplete: "current-password",
												value: process.data.password,
												onChange: (event) => process.setData("password", event.target.value),
												className: "w-full rounded-lg border px-4 py-3 pr-12"
											}), /* @__PURE__ */ jsx("button", {
												type: "button",
												onClick: () => setShow((value) => !value),
												"aria-label": show ? "Hide password" : "Show password",
												className: "absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500",
												children: show ? /* @__PURE__ */ jsx(EyeOff, {
													"aria-hidden": "true",
													size: 18
												}) : /* @__PURE__ */ jsx(Eye, {
													"aria-hidden": "true",
													size: 18
												})
											})]
										})
									})
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, { children: [
									inspection.pageCount,
									" ",
									inspection.pageCount === 1 ? "page" : "pages",
									" will be unlocked into a new PDF."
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
export { Unlock as default };
