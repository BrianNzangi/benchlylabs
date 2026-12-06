import { useEffect, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { H as EyeOff, V as Eye, pn as ShieldCheck, q as FilePlus2 } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { t as PdfPreviewProvider } from "./pdf-preview-provider-DDKdKVZA.js";
import { a as ToolSettingsSection, n as ToolInlineNotice, o as ToolSummaryLine, t as ToolField } from "./tool-settings-GEfU9vum.js";
import { n as ToolSingleFileStage, t as scrollToToolbar } from "./scroll-to-toolbar-Aha9L_pZ.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/tools/pdf/protect.tsx
var toolId = "protect-pdf";
function Protect({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ file: null });
	const process = useForm({
		operation: "",
		capability: "",
		password: "",
		password_confirmation: ""
	});
	const [inspection, setInspection] = useState(flash?.protectInspection ?? null);
	const [result, setResult] = useState(flash?.protectResult ?? null);
	const [errors, setErrors] = useState([]);
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [sourceFormat, setSourceFormat] = useState(null);
	const [progressOpen, setProgressOpen] = useState(false);
	const [stage, setStage] = useState("idle");
	const fileInput = useRef(null);
	useEffect(() => track("tool_viewed", { tool: "pdf_protect" }), []);
	useEffect(() => {
		if (flash?.protectInspection) {
			setInspection(flash.protectInspection);
			process.setData({
				operation: flash.protectInspection.operation,
				capability: flash.protectInspection.capability,
				password: "",
				password_confirmation: ""
			});
		}
	}, [flash?.protectInspection]);
	useEffect(() => {
		if (flash?.protectResult) {
			setResult(flash.protectResult);
			setProgressOpen(true);
			process.setData("password", "");
			process.setData("password_confirmation", "");
		}
	}, [flash?.protectResult]);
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
		upload.transform((data) => ({
			...data,
			file
		}));
		upload.post("/pdf/protect/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: scrollToToolbar,
			onError: collectErrors
		});
	};
	const submit = (event) => {
		event.preventDefault();
		setErrors([]);
		if (process.data.password.length < 8) return setErrors(["Use at least 8 characters."]);
		if (process.data.password !== process.data.password_confirmation) return setErrors(["The passwords do not match."]);
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/protect/process", {
			preserveScroll: true,
			onSuccess: (page) => {
				const value = page.props.flash.protectResult;
				if (value) {
					setResult(value);
					process.setData("password", "");
					process.setData("password_confirmation", "");
					track("tool_completed", { tool: "pdf_protect" });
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
		setShowPassword(false);
		setShowConfirmation(false);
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
		track("download_started", { tool: "pdf_protect" });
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
	const passwordTooShort = process.data.password.length > 0 && process.data.password.length < 8;
	const passwordsMismatch = process.data.password_confirmation.length > 0 && process.data.password !== process.data.password_confirmation;
	const canSubmit = Boolean(inspection) && !process.processing && process.data.password.length >= 8 && process.data.password === process.data.password_confirmation;
	const submitLabel = process.processing ? "Protecting…" : "Protect PDF";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "protect-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"} · AES-256 protected`,
		filename: result.filename,
		size: result.fileSize,
		metrics: [{
			label: "Pages",
			value: String(result.pageCount)
		}],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download protected PDF",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.pageCount} pages · AES-256` : "Preparing your PDF";
	const interstitialVisible = Boolean(inspection) && !result && stage === "idle" && !process.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/protect",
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
				description: "Add password protection to a PDF with AES-256 encryption.",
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
					/* @__PURE__ */ jsxs("span", {
						className: "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-3 text-sm font-semibold text-emerald-700",
						children: [/* @__PURE__ */ jsx(ShieldCheck, {
							"aria-hidden": "true",
							size: 15
						}), "AES-256"]
					}),
					/* @__PURE__ */ jsx(ToolToolbarStat, { children: inspection ? `${inspection.pageCount} pages · ${formatFileSize(inspection.fileSize)}` : "No file" })
				] }),
				privacyTtlMinutes: limits.ttlMinutes,
				privacyNote: "Passwords are used only for processing and are never stored or logged.",
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How PDF protection works",
						steps: [
							"Upload your PDF.",
							"Choose a password of at least 8 characters.",
							"Confirm the same password.",
							"Protect the PDF with AES-256 encryption.",
							"Download the protected PDF."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Keep the password somewhere safe. It cannot be recovered from the protected file."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "What AES-256 protection does",
						items: [
							"Requires the password to open the protected PDF.",
							"Encrypts the document with AES-256, a strong industry-standard algorithm.",
							"Leaves the original file on your device untouched.",
							"Never stores or logs the password on the server."
						]
					}),
					/* @__PURE__ */ jsx(ToolLimits, { items: [
						{
							label: "Format",
							value: "PDF only"
						},
						{
							label: "Encryption",
							value: "AES-256"
						},
						{
							label: "Password",
							value: "8+ characters"
						},
						{
							label: "Files deleted",
							value: `After ${limits.ttlMinutes} minutes`
						}
					] }),
					/* @__PURE__ */ jsx(ToolUses, { uses: [
						"Confidential reports",
						"Client documents",
						"HR files",
						"Financial records",
						"Private drafts"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "What happens if I lose the password?",
							answer: "The password cannot be recovered from the encrypted file. Keep a copy in a password manager before sharing the PDF."
						},
						{
							question: "Can I remove the protection later?",
							answer: "Yes. Use Unlock PDF with the same password to create an unprotected copy."
						},
						{
							question: "Are document permissions changed?",
							answer: "The protected file requires the password to open. Editing and printing permissions follow the encryption profile applied by the tool."
						},
						{
							question: "Can I protect an already encrypted PDF?",
							answer: "Unlock the PDF first. Protected or encrypted inputs are rejected before the encryption step."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded copies and the protected PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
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
					label: "Encrypting PDF",
					steps: [
						{ title: "Uploading PDF" },
						{ title: "Encrypting with AES-256" },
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
						startAgainLabel: "Protect another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your protected PDF is ready",
					errorTitle: "The PDF was not protected"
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
						id: "protect-form",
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
								/* @__PURE__ */ jsxs(ToolSettingsSection, {
									title: "Password protection",
									description: "Anyone opening the file will need this password.",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "grid gap-4 sm:grid-cols-2",
											children: [/* @__PURE__ */ jsx(ToolField, {
												label: "Password",
												htmlFor: "protect-password",
												children: /* @__PURE__ */ jsxs("div", {
													className: "relative",
													children: [/* @__PURE__ */ jsx("input", {
														id: "protect-password",
														type: showPassword ? "text" : "password",
														autoComplete: "new-password",
														value: process.data.password,
														onChange: (event) => process.setData("password", event.target.value),
														className: "w-full rounded-lg border px-4 py-3 pr-12"
													}), /* @__PURE__ */ jsx("button", {
														type: "button",
														onClick: () => setShowPassword((value) => !value),
														"aria-label": showPassword ? "Hide password" : "Show password",
														className: "absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500",
														children: showPassword ? /* @__PURE__ */ jsx(EyeOff, {
															"aria-hidden": "true",
															size: 18
														}) : /* @__PURE__ */ jsx(Eye, {
															"aria-hidden": "true",
															size: 18
														})
													})]
												})
											}), /* @__PURE__ */ jsx(ToolField, {
												label: "Confirm password",
												htmlFor: "protect-confirmation",
												children: /* @__PURE__ */ jsxs("div", {
													className: "relative",
													children: [/* @__PURE__ */ jsx("input", {
														id: "protect-confirmation",
														type: showConfirmation ? "text" : "password",
														autoComplete: "new-password",
														value: process.data.password_confirmation,
														onChange: (event) => process.setData("password_confirmation", event.target.value),
														className: "w-full rounded-lg border px-4 py-3 pr-12"
													}), /* @__PURE__ */ jsx("button", {
														type: "button",
														onClick: () => setShowConfirmation((value) => !value),
														"aria-label": showConfirmation ? "Hide password confirmation" : "Show password confirmation",
														className: "absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500",
														children: showConfirmation ? /* @__PURE__ */ jsx(EyeOff, {
															"aria-hidden": "true",
															size: 18
														}) : /* @__PURE__ */ jsx(Eye, {
															"aria-hidden": "true",
															size: 18
														})
													})]
												})
											})]
										}),
										/* @__PURE__ */ jsx("p", {
											className: "mt-3 text-sm text-slate-500",
											children: "Use at least 8 characters. You will need this password to open the protected PDF."
										}),
										passwordTooShort && /* @__PURE__ */ jsx(ToolInlineNotice, {
											tone: "red",
											className: "mt-3",
											children: "Use at least 8 characters."
										}),
										passwordsMismatch && /* @__PURE__ */ jsx(ToolInlineNotice, {
											tone: "red",
											className: "mt-3",
											children: "The passwords do not match."
										})
									]
								}),
								/* @__PURE__ */ jsxs(ToolSummaryLine, { children: [
									inspection.pageCount,
									" ",
									inspection.pageCount === 1 ? "page" : "pages",
									" will be protected with AES-256 encryption."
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
export { Protect as default };
