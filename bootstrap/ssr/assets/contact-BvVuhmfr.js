import { Link, useForm } from "@inertiajs/react";
import { C as CheckCircle2, M as Clock3, Nn as X, Pt as Mail, pn as ShieldCheck } from "./theme-toggle-BktovN-m.js";
import { useEffect, useRef, useState } from "react";
import { i as SiteContainer, t as AppLayout } from "./app-layout-G3mmskdT.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as Textarea } from "./textarea-N1re6MzM.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/contact.tsx
var SUCCESS_DISMISS_SECONDS = 5;
function Contact({ seo, subjects }) {
	const [startedAt] = useState(() => Date.now());
	const [successMessage, setSuccessMessage] = useState("");
	const [successOpen, setSuccessOpen] = useState(false);
	const [secondsLeft, setSecondsLeft] = useState(SUCCESS_DISMISS_SECONDS);
	const closeButton = useRef(null);
	const form = useForm({
		name: "",
		email: "",
		subject: "",
		message: "",
		consent: false,
		website: "",
		started_at: startedAt
	});
	const submit = (event) => {
		event.preventDefault();
		form.post("/contact", {
			preserveScroll: true,
			onSuccess: (page) => {
				setSuccessMessage(page.props.status ?? "Thanks — your message has been sent.");
				setSecondsLeft(SUCCESS_DISMISS_SECONDS);
				setSuccessOpen(true);
				form.reset();
				form.setData("started_at", Date.now());
			}
		});
	};
	const dismissSuccess = () => setSuccessOpen(false);
	const generalError = form.errors.form;
	const canSubmit = form.data.name.trim() !== "" && form.data.email.trim() !== "" && form.data.subject !== "" && form.data.message.trim() !== "" && form.data.consent;
	useEffect(() => {
		if (!successOpen) return;
		closeButton.current?.focus();
		setSecondsLeft(SUCCESS_DISMISS_SECONDS);
		const interval = window.setInterval(() => setSecondsLeft((current) => Math.max(0, current - 1)), 1e3);
		const closeOnEscape = (event) => {
			if (event.key === "Escape") setSuccessOpen(false);
		};
		document.addEventListener("keydown", closeOnEscape);
		return () => {
			window.clearInterval(interval);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [successOpen, successMessage]);
	useEffect(() => {
		if (successOpen && secondsLeft === 0) setSuccessOpen(false);
	}, [secondsLeft, successOpen]);
	return /* @__PURE__ */ jsxs(AppLayout, { children: [
		/* @__PURE__ */ jsx(SeoHead, { seo }),
		/* @__PURE__ */ jsx("section", {
			className: "bg-(--background)",
			children: /* @__PURE__ */ jsxs(SiteContainer, {
				className: "py-10 sm:py-14",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "mx-auto max-w-2xl text-center",
					children: [/* @__PURE__ */ jsx("h1", {
						className: "mt-2 text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl",
						children: "Contact us"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-3 text-base leading-7 text-slate-600",
						children: "Questions about a tool, feedback on the site, or a privacy request? Send a message and it will reach our inbox."
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "mx-auto mt-8 grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]",
					children: [/* @__PURE__ */ jsxs("section", {
						"aria-labelledby": "contact-form-heading",
						className: "rounded-xl border bg-white p-5 sm:p-6",
						children: [
							/* @__PURE__ */ jsx("h2", {
								id: "contact-form-heading",
								className: "text-lg font-bold text-brand-heading",
								children: "Send a message"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-1 text-sm text-slate-600",
								children: "Fields marked with an asterisk are required."
							}),
							generalError && /* @__PURE__ */ jsx("p", {
								role: "alert",
								className: "mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800",
								children: generalError
							}),
							/* @__PURE__ */ jsxs("form", {
								onSubmit: submit,
								className: "mt-5 grid gap-5",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "hidden",
										"aria-hidden": "true",
										children: [/* @__PURE__ */ jsx("label", {
											htmlFor: "website",
											children: "Website"
										}), /* @__PURE__ */ jsx("input", {
											id: "website",
											name: "website",
											type: "text",
											tabIndex: -1,
											autoComplete: "off",
											value: form.data.website,
											onChange: (event) => form.setData("website", event.target.value)
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "grid gap-5 sm:grid-cols-2",
										children: [/* @__PURE__ */ jsx(Field, {
											label: "Name *",
											htmlFor: "contact-name",
											error: form.errors.name,
											children: /* @__PURE__ */ jsx(Input, {
												id: "contact-name",
												value: form.data.name,
												onChange: (event) => form.setData("name", event.target.value),
												required: true,
												maxLength: 120,
												autoComplete: "name",
												placeholder: "Your name"
											})
										}), /* @__PURE__ */ jsx(Field, {
											label: "Email *",
											htmlFor: "contact-email",
											error: form.errors.email,
											children: /* @__PURE__ */ jsx(Input, {
												id: "contact-email",
												type: "email",
												value: form.data.email,
												onChange: (event) => form.setData("email", event.target.value),
												required: true,
												maxLength: 254,
												autoComplete: "email",
												placeholder: "you@example.com"
											})
										})]
									}),
									/* @__PURE__ */ jsx(SelectField, {
										id: "contact-subject",
										label: "Subject *",
										value: form.data.subject,
										onValueChange: (value) => form.setData("subject", value),
										options: subjects.map((subject) => ({
											value: subject,
											label: subject
										})),
										placeholder: "Choose a subject",
										error: form.errors.subject
									}),
									/* @__PURE__ */ jsx(Field, {
										label: "Message *",
										htmlFor: "contact-message",
										error: form.errors.message,
										hint: `${form.data.message.length}/5000 · Attachments are not supported.`,
										children: /* @__PURE__ */ jsx(Textarea, {
											id: "contact-message",
											value: form.data.message,
											onChange: (event) => form.setData("message", event.target.value),
											required: true,
											maxLength: 5e3,
											rows: 8,
											placeholder: "Tell us what you need help with."
										})
									}),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsx("input", {
											id: "contact-consent",
											type: "checkbox",
											checked: form.data.consent,
											onChange: (event) => form.setData("consent", event.target.checked),
											className: "mt-0.5 size-4 rounded border-slate-300 accent-brand-secondary"
										}), /* @__PURE__ */ jsxs("label", {
											htmlFor: "contact-consent",
											className: "text-sm leading-6 text-slate-700",
											children: [
												"I agree to the ",
												/* @__PURE__ */ jsx(Link, {
													href: "/pages/privacy-policy",
													className: "font-semibold text-[var(--link)] underline underline-offset-2",
													children: "privacy policy"
												}),
												" and understand my message will be stored so it can be answered. *"
											]
										})]
									}), form.errors.consent && /* @__PURE__ */ jsx("p", {
										role: "alert",
										className: "mt-1.5 text-sm font-medium text-rose-700",
										children: form.errors.consent
									})] }),
									/* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Button, {
										type: "submit",
										disabled: form.processing || !canSubmit,
										className: "w-full sm:w-auto",
										children: form.processing ? "Sending…" : "Send message"
									}) })
								]
							})
						]
					}), /* @__PURE__ */ jsxs("aside", {
						className: "grid gap-4 self-start",
						children: [
							/* @__PURE__ */ jsxs("section", {
								"aria-labelledby": "contact-response-heading",
								className: "rounded-xl border bg-white p-5",
								children: [/* @__PURE__ */ jsxs("h2", {
									id: "contact-response-heading",
									className: "flex items-center gap-2 font-semibold text-brand-heading",
									children: [/* @__PURE__ */ jsx(Clock3, {
										"aria-hidden": "true",
										size: 18
									}), "Response time"]
								}), /* @__PURE__ */ jsx("p", {
									className: "mt-2 text-sm leading-6 text-slate-600",
									children: "We usually reply within two business days. Messages are reviewed in the order they arrive."
								})]
							}),
							/* @__PURE__ */ jsxs("section", {
								"aria-labelledby": "contact-privacy-heading",
								className: "rounded-xl border bg-white p-5",
								children: [/* @__PURE__ */ jsxs("h2", {
									id: "contact-privacy-heading",
									className: "flex items-center gap-2 font-semibold text-brand-heading",
									children: [/* @__PURE__ */ jsx(ShieldCheck, {
										"aria-hidden": "true",
										size: 18
									}), "Privacy and legal"]
								}), /* @__PURE__ */ jsxs("p", {
									className: "mt-2 text-sm leading-6 text-slate-600",
									children: [
										"For how messages are stored and how long they are kept, read our ",
										/* @__PURE__ */ jsx(Link, {
											href: "/pages/privacy-policy",
											className: "font-semibold text-[var(--link)] underline underline-offset-2",
											children: "privacy policy"
										}),
										" and ",
										/* @__PURE__ */ jsx(Link, {
											href: "/pages/terms-of-use",
											className: "font-semibold text-[var(--link)] underline underline-offset-2",
											children: "terms of use"
										}),
										"."
									]
								})]
							}),
							/* @__PURE__ */ jsxs("section", {
								"aria-labelledby": "contact-attachments-heading",
								className: "rounded-xl border bg-white p-5",
								children: [/* @__PURE__ */ jsxs("h2", {
									id: "contact-attachments-heading",
									className: "flex items-center gap-2 font-semibold text-brand-heading",
									children: [/* @__PURE__ */ jsx(Mail, {
										"aria-hidden": "true",
										size: 18
									}), "No attachments"]
								}), /* @__PURE__ */ jsx("p", {
									className: "mt-2 text-sm leading-6 text-slate-600",
									children: "The contact form cannot accept files. Describe the issue instead, and we will tell you if a file is needed."
								})]
							})
						]
					})]
				})]
			})
		}),
		successOpen && /* @__PURE__ */ jsxs("div", {
			className: "fixed inset-0 z-50 flex items-center justify-center p-4",
			children: [/* @__PURE__ */ jsx("div", {
				className: "absolute inset-0 bg-slate-950/50",
				"aria-hidden": "true",
				onClick: dismissSuccess
			}), /* @__PURE__ */ jsxs("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "contact-success-title",
				"aria-describedby": "contact-success-message",
				className: "relative w-full max-w-sm overflow-hidden rounded-2xl border bg-white shadow-xl",
				children: [
					/* @__PURE__ */ jsx("button", {
						ref: closeButton,
						type: "button",
						onClick: dismissSuccess,
						"aria-label": "Close message",
						className: "absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
						children: /* @__PURE__ */ jsx(X, {
							"aria-hidden": "true",
							size: 17
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "px-6 pt-7 text-center",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "mx-auto grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
								children: /* @__PURE__ */ jsx(CheckCircle2, {
									"aria-hidden": "true",
									size: 24
								})
							}),
							/* @__PURE__ */ jsx("h2", {
								id: "contact-success-title",
								className: "mt-4 text-lg font-semibold tracking-tight text-brand-heading",
								children: "Message received"
							}),
							/* @__PURE__ */ jsx("p", {
								id: "contact-success-message",
								role: "status",
								"aria-live": "polite",
								className: "mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-600",
								children: successMessage
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-6 border-t bg-slate-50 px-6 py-4 text-center",
						children: [
							/* @__PURE__ */ jsxs("p", {
								"aria-hidden": "true",
								className: "text-xs font-medium tabular-nums text-slate-500",
								children: [
									"Closing in ",
									secondsLeft,
									"s"
								]
							}),
							/* @__PURE__ */ jsx("div", {
								"aria-hidden": "true",
								className: "mx-auto mt-2 h-1 w-40 overflow-hidden rounded-full bg-slate-200",
								children: /* @__PURE__ */ jsx("span", {
									className: "block h-full rounded-full bg-emerald-600 transition-[width] duration-1000 ease-linear",
									style: { width: `${secondsLeft / SUCCESS_DISMISS_SECONDS * 100}%` }
								})
							}),
							/* @__PURE__ */ jsx(Button, {
								size: "sm",
								variant: "outline",
								className: "mt-4",
								onClick: dismissSuccess,
								children: "Close"
							})
						]
					})
				]
			})]
		})
	] });
}
export { Contact as default };
