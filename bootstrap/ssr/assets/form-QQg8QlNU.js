import { Link, router, useForm, usePage } from "@inertiajs/react";
import { useEffect, useMemo, useState } from "react";
import { t as CheckboxField } from "./checkbox-field-B92eyZYs.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as Textarea } from "./textarea-N1re6MzM.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/ads/form.tsx
var providerLabels = {
	awin: "AWIN",
	custom: "Custom"
};
var formatLabels = {
	image: "Image",
	link: "Text link",
	html: "AWIN HTML snippet"
};
function toLocalInput(value) {
	if (!value) return "";
	const date = new Date(value);
	const pad = (part) => String(part).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function parseCreative(snippet) {
	if (snippet.trim() === "" || typeof window === "undefined") return null;
	const parsed = new DOMParser().parseFromString(snippet, "text/html");
	const anchor = parsed.querySelector("a[href]");
	const image = anchor?.querySelector("img[src]") ?? parsed.querySelector("img[src]");
	const href = anchor?.getAttribute("href") ?? "";
	const src = image?.getAttribute("src") ?? "";
	if (!href.startsWith("https://") || !src.startsWith("https://")) return null;
	return {
		href,
		src,
		alt: image?.getAttribute("alt") ?? ""
	};
}
function AdvertisementForm({ admin, ad, mode, placements, providers, formats }) {
	const { status } = usePage().props;
	const [fileUrl, setFileUrl] = useState(null);
	const form = useForm({
		name: ad?.name ?? "",
		provider: ad?.provider ?? "awin",
		placement: ad?.placement ?? placements[0]?.id ?? "homepage-inline",
		format: ad?.format ?? "html",
		target_url: ad?.target_url ?? "",
		image_url: ad?.image_url ?? "",
		alt_text: ad?.alt_text ?? "",
		creative_html: ad?.creative_html ?? "",
		image: null,
		is_active: ad?.is_active ?? false,
		starts_at: toLocalInput(ad?.starts_at ?? null),
		ends_at: toLocalInput(ad?.ends_at ?? null),
		priority: String(ad?.priority ?? 0)
	});
	useEffect(() => {
		if (!form.data.image) {
			setFileUrl(null);
			return;
		}
		const url = URL.createObjectURL(form.data.image);
		setFileUrl(url);
		return () => URL.revokeObjectURL(url);
	}, [form.data.image]);
	const creative = useMemo(() => parseCreative(form.data.creative_html), [form.data.creative_html]);
	const placement = placements.find((option) => option.id === form.data.placement);
	const previewImage = fileUrl ?? form.data.image_url;
	const submit = (event) => {
		event.preventDefault();
		form.transform((data) => ({
			...data,
			target_url: data.target_url.trim() === "" ? null : data.target_url.trim(),
			image_url: data.image_url.trim() === "" ? null : data.image_url.trim(),
			alt_text: data.alt_text.trim() === "" ? null : data.alt_text.trim(),
			creative_html: data.creative_html.trim() === "" ? null : data.creative_html.trim(),
			starts_at: data.starts_at === "" ? null : new Date(data.starts_at).toISOString(),
			ends_at: data.ends_at === "" ? null : new Date(data.ends_at).toISOString(),
			priority: Number(data.priority || 0)
		}));
		const options = {
			forceFormData: true,
			preserveScroll: true,
			onFinish: () => form.transform((data) => data)
		};
		if (mode === "create") form.post("/admin/ads", options);
		else form.put(`/admin/ads/${ad?.id}`, options);
	};
	const remove = () => {
		if (ad && confirm(`Delete “${ad.name}”? This cannot be undone.`)) router.delete(`/admin/ads/${ad.id}`);
	};
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: mode === "create" ? "Create ad" : "Edit ad",
		children: [
			/* @__PURE__ */ jsxs("nav", {
				"aria-label": "Breadcrumb",
				className: "text-sm text-slate-500",
				children: [
					/* @__PURE__ */ jsx(Link, {
						href: "/admin/ads",
						className: "hover:text-slate-800",
						children: "Ads"
					}),
					" ",
					/* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						children: "/"
					}),
					" ",
					/* @__PURE__ */ jsx("span", {
						"aria-current": "page",
						children: mode === "create" ? "Create" : "Edit"
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex flex-wrap items-start justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "text-2xl font-bold text-brand-heading",
					children: mode === "create" ? "Create ad" : "Edit ad"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1 max-w-2xl text-sm text-slate-600",
					children: "Paste an AWIN creative or configure an image or text link. Managed ads render with a visible Sponsored label and are always reviewed before activation."
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ jsx(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ jsx(Link, {
							href: "/admin/ads",
							children: "Cancel"
						})
					}), /* @__PURE__ */ jsx(Button, {
						type: "submit",
						form: "ad-form",
						disabled: form.processing,
						children: form.processing ? "Saving…" : mode === "create" ? "Create ad" : "Save changes"
					})]
				})]
			}),
			status && /* @__PURE__ */ jsx("p", {
				role: "status",
				className: "mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800",
				children: status
			}),
			Object.keys(form.errors).length > 0 && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800",
				children: "Please fix the highlighted fields and try again."
			}),
			/* @__PURE__ */ jsxs("form", {
				id: "ad-form",
				onSubmit: submit,
				className: "mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ jsxs("section", {
						"aria-labelledby": "creative-heading",
						className: "rounded-xl border bg-white p-5 sm:p-6",
						children: [/* @__PURE__ */ jsx("h2", {
							id: "creative-heading",
							className: "text-lg font-bold text-brand-heading",
							children: "Creative"
						}), /* @__PURE__ */ jsxs("div", {
							className: "mt-4 grid gap-5",
							children: [
								/* @__PURE__ */ jsx(Field, {
									label: "Internal name",
									htmlFor: "ad-name",
									error: form.errors.name,
									children: /* @__PURE__ */ jsx(Input, {
										id: "ad-name",
										value: form.data.name,
										onChange: (event) => form.setData("name", event.target.value),
										required: true,
										maxLength: 120,
										placeholder: "e.g. Piscifun autumn AWIN banner"
									})
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "grid gap-5 sm:grid-cols-2",
									children: [/* @__PURE__ */ jsx(SelectField, {
										id: "ad-provider",
										label: "Provider",
										value: form.data.provider,
										onValueChange: (value) => form.setData("provider", value),
										options: providers.map((provider) => ({
											value: provider,
											label: providerLabels[provider] ?? provider
										})),
										error: form.errors.provider
									}), /* @__PURE__ */ jsx(SelectField, {
										id: "ad-placement",
										label: "Placement",
										value: form.data.placement,
										onValueChange: (value) => form.setData("placement", value),
										options: placements.map((option) => ({
											value: option.id,
											label: option.label
										})),
										error: form.errors.placement
									})]
								}),
								/* @__PURE__ */ jsx(SelectField, {
									id: "ad-format",
									label: "Format",
									value: form.data.format,
									onValueChange: (value) => form.setData("format", value),
									options: formats.map((format) => ({
										value: format,
										label: formatLabels[format] ?? format
									})),
									error: form.errors.format
								}),
								form.data.format === "html" && /* @__PURE__ */ jsx(Field, {
									label: "AWIN snippet",
									htmlFor: "ad-creative",
									error: form.errors.creative_html,
									hint: "Paste the full AWIN code. Comments, scripts, iframes, event handlers, and unknown hosts are removed or rejected.",
									children: /* @__PURE__ */ jsx(Textarea, {
										id: "ad-creative",
										value: form.data.creative_html,
										onChange: (event) => form.setData("creative_html", event.target.value),
										rows: 8,
										maxLength: 20480,
										spellCheck: false,
										className: "font-mono text-xs",
										placeholder: "<a rel=\"sponsored\" href=\"https://www.awin1.com/cread.php?...\"><img src=\"https://www.awin1.com/cshow.php?...\" border=\"0\"></a>"
									})
								}),
								form.data.format !== "html" && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Field, {
									label: "Destination URL",
									htmlFor: "ad-target",
									error: form.errors.target_url,
									hint: "Must be an absolute HTTPS URL.",
									children: /* @__PURE__ */ jsx(Input, {
										id: "ad-target",
										type: "url",
										value: form.data.target_url,
										onChange: (event) => form.setData("target_url", event.target.value),
										maxLength: 2048,
										placeholder: "https://advertiser.example/offer"
									})
								}), form.data.format === "image" && /* @__PURE__ */ jsxs(Fragment$1, { children: [
									/* @__PURE__ */ jsx(Field, {
										label: "Image",
										htmlFor: "ad-image",
										error: form.errors.image,
										hint: "JPG, PNG, or WebP up to 2 MB. Uploads are renamed randomly.",
										children: /* @__PURE__ */ jsx("input", {
											id: "ad-image",
											type: "file",
											accept: "image/jpeg,image/png,image/webp",
											onChange: (event) => form.setData("image", event.target.files?.[0] ?? null),
											className: "block w-full rounded-lg border bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-ink"
										})
									}),
									/* @__PURE__ */ jsx(Field, {
										label: "Image URL",
										htmlFor: "ad-image-url",
										error: form.errors.image_url,
										hint: "Optional alternative to an upload. HTTPS only.",
										children: /* @__PURE__ */ jsx(Input, {
											id: "ad-image-url",
											type: "url",
											value: form.data.image_url,
											onChange: (event) => form.setData("image_url", event.target.value),
											maxLength: 2048,
											placeholder: "https://advertiser.example/banner.png"
										})
									}),
									/* @__PURE__ */ jsx(Field, {
										label: "Alt text",
										htmlFor: "ad-alt",
										error: form.errors.alt_text,
										hint: "Required for image ads and shown by screen readers.",
										children: /* @__PURE__ */ jsx(Input, {
											id: "ad-alt",
											value: form.data.alt_text,
											onChange: (event) => form.setData("alt_text", event.target.value),
											maxLength: 200,
											placeholder: "Describe the creative"
										})
									})
								] })] })
							]
						})]
					}), /* @__PURE__ */ jsxs("section", {
						"aria-labelledby": "schedule-heading",
						className: "rounded-xl border bg-white p-5 sm:p-6",
						children: [/* @__PURE__ */ jsx("h2", {
							id: "schedule-heading",
							className: "text-lg font-bold text-brand-heading",
							children: "Schedule and priority"
						}), /* @__PURE__ */ jsxs("div", {
							className: "mt-4 grid gap-5 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ jsx(Field, {
									label: "Starts at",
									htmlFor: "ad-starts",
									error: form.errors.starts_at,
									hint: "Optional. Uses your local time.",
									children: /* @__PURE__ */ jsx(Input, {
										id: "ad-starts",
										type: "datetime-local",
										value: form.data.starts_at,
										onChange: (event) => form.setData("starts_at", event.target.value)
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: "Ends at",
									htmlFor: "ad-ends",
									error: form.errors.ends_at,
									hint: "Optional. Ads stop rendering after this time.",
									children: /* @__PURE__ */ jsx(Input, {
										id: "ad-ends",
										type: "datetime-local",
										value: form.data.ends_at,
										onChange: (event) => form.setData("ends_at", event.target.value)
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: "Priority",
									htmlFor: "ad-priority",
									error: form.errors.priority,
									hint: "Higher numbers win when several ads target the same placement.",
									children: /* @__PURE__ */ jsx(Input, {
										id: "ad-priority",
										type: "number",
										min: 0,
										max: 1e5,
										value: form.data.priority,
										onChange: (event) => form.setData("priority", event.target.value)
									})
								})
							]
						})]
					})]
				}), /* @__PURE__ */ jsxs("aside", {
					className: "space-y-6 xl:sticky xl:top-20 xl:self-start",
					children: [/* @__PURE__ */ jsxs("section", {
						"aria-labelledby": "preview-heading",
						className: "rounded-xl border bg-white p-5",
						children: [
							/* @__PURE__ */ jsx("h2", {
								id: "preview-heading",
								className: "text-lg font-bold text-brand-heading",
								children: "Preview"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-1 text-xs text-slate-500",
								children: placement ? `${placement.label} · ${placement.min_height}px reserved` : "Choose a placement"
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "mt-4 flex min-h-28 flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border border-dashed bg-slate-50 p-3",
								style: { minHeight: placement?.min_height ?? 90 },
								children: [
									/* @__PURE__ */ jsx("span", {
										className: "text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400",
										children: "Sponsored"
									}),
									form.data.format === "html" && (creative ? /* @__PURE__ */ jsx("a", {
										href: creative.href,
										rel: "sponsored nofollow noopener",
										target: "_blank",
										className: "inline-block max-w-full",
										children: /* @__PURE__ */ jsx("img", {
											src: creative.src,
											alt: creative.alt,
											className: "mx-auto h-auto max-w-full"
										})
									}) : /* @__PURE__ */ jsx("p", {
										className: "text-center text-xs text-slate-500",
										children: form.data.creative_html.trim() === "" ? "Paste a snippet to preview it." : "This snippet has no valid HTTPS link and image."
									})),
									form.data.format === "image" && (previewImage ? /* @__PURE__ */ jsx("img", {
										src: previewImage,
										alt: form.data.alt_text || "Ad preview",
										className: "mx-auto h-auto max-w-full"
									}) : /* @__PURE__ */ jsx("p", {
										className: "text-center text-xs text-slate-500",
										children: "Upload an image or paste an image URL."
									})),
									form.data.format === "link" && (form.data.target_url.trim() === "" ? /* @__PURE__ */ jsx("p", {
										className: "text-center text-xs text-slate-500",
										children: "Add a destination URL."
									}) : /* @__PURE__ */ jsx("a", {
										href: form.data.target_url,
										rel: "sponsored nofollow noopener",
										target: "_blank",
										className: "text-sm font-semibold text-[var(--link)] underline underline-offset-2",
										children: form.data.name || "Text link ad"
									}))
								]
							})
						]
					}), /* @__PURE__ */ jsxs("section", {
						"aria-labelledby": "status-heading",
						className: "rounded-xl border bg-white p-5",
						children: [/* @__PURE__ */ jsx("h2", {
							id: "status-heading",
							className: "text-lg font-bold text-brand-heading",
							children: "Status"
						}), /* @__PURE__ */ jsxs("div", {
							className: "mt-4 grid gap-4",
							children: [
								/* @__PURE__ */ jsx(CheckboxField, {
									id: "ad-active",
									label: "Active",
									hint: "Inactive ads never render. Activation is immediate after saving.",
									checked: form.data.is_active,
									onChange: (value) => form.setData("is_active", value)
								}),
								ad && /* @__PURE__ */ jsxs("p", {
									className: "text-xs text-slate-500",
									children: [ad.clicks.toLocaleString(), " recorded clicks. No visitor data is stored."]
								}),
								ad && /* @__PURE__ */ jsx(Button, {
									variant: "outline",
									onClick: remove,
									disabled: form.processing,
									children: "Delete ad"
								})
							]
						})]
					})]
				})]
			})
		]
	});
}
export { AdvertisementForm as default };
