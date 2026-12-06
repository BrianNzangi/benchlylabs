import { Link, useForm, usePage } from "@inertiajs/react";
import { t as CheckboxField } from "./checkbox-field-B92eyZYs.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/ads/settings.tsx
var providers = [
	{
		value: "adsense",
		label: "Google AdSense"
	},
	{
		value: "managed",
		label: "Managed ads only"
	},
	{
		value: "both",
		label: "Both (managed ads take priority)"
	}
];
var sourceLabels = {
	managed: "Managed ad",
	adsense: "AdSense",
	none: "Nothing"
};
var sourceStyles = {
	managed: "bg-amber-50 text-amber-800",
	adsense: "bg-emerald-50 text-emerald-800",
	none: "bg-slate-100 text-slate-600"
};
function AdSettingsPage({ admin, settings, placements, sources }) {
	const { status } = usePage().props;
	const form = useForm({
		ads_enabled: settings.ads_enabled,
		provider: settings.provider,
		adsense_client: settings.adsense_client ?? "",
		adsense_slots: placements.reduce((slots, placement) => {
			slots[placement.id] = settings.adsense_slots[placement.id] ?? "";
			return slots;
		}, {}),
		adsense_test_mode: settings.adsense_test_mode,
		consent_required: settings.consent_required,
		ads_txt_publisher: settings.ads_txt_publisher ?? ""
	});
	const submit = (event) => {
		event.preventDefault();
		form.transform((data) => ({
			...data,
			adsense_client: data.adsense_client.trim() === "" ? null : data.adsense_client.trim(),
			ads_txt_publisher: data.ads_txt_publisher.trim() === "" ? null : data.ads_txt_publisher.trim()
		}));
		form.put("/admin/ads/settings", {
			preserveScroll: true,
			onFinish: () => form.transform((data) => data)
		});
	};
	const adsenseEnabled = form.data.provider === "adsense" || form.data.provider === "both";
	return /* @__PURE__ */ jsx(AdminLayout, {
		admin,
		title: "Ad settings",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto w-full max-w-3xl",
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
							children: "Settings"
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-3 flex items-start justify-between gap-3 sm:gap-4",
					children: [/* @__PURE__ */ jsx("div", {
						className: "min-w-0 flex-1",
						children: /* @__PURE__ */ jsx("h1", {
							className: "text-2xl font-bold text-brand-heading",
							children: "Ad settings"
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex shrink-0 items-center gap-2",
						children: [/* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "outline",
							size: "sm",
							children: /* @__PURE__ */ jsx(Link, {
								href: "/admin/ads",
								children: "Manage ads"
							})
						}), /* @__PURE__ */ jsx(Button, {
							type: "submit",
							form: "ad-settings-form",
							size: "sm",
							disabled: form.processing,
							children: form.processing ? "Saving…" : "Save settings"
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
					id: "ad-settings-form",
					onSubmit: submit,
					className: "mt-6 max-w-3xl space-y-6",
					children: [
						/* @__PURE__ */ jsxs("section", {
							"aria-labelledby": "delivery-heading",
							className: "rounded-xl border bg-white p-5 sm:p-6",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
									children: "Step 1"
								}),
								/* @__PURE__ */ jsx("h2", {
									id: "delivery-heading",
									className: "mt-1 text-lg font-bold text-brand-heading",
									children: "Delivery"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-1 text-sm text-slate-600",
									children: "Choose whether ads run, which provider powers each placement, and how consent is handled."
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "mt-4 grid gap-4",
									children: [
										/* @__PURE__ */ jsx(CheckboxField, {
											id: "ads-enabled",
											label: "Ads enabled",
											hint: "The master switch for every placement.",
											checked: form.data.ads_enabled,
											onChange: (value) => form.setData("ads_enabled", value)
										}),
										/* @__PURE__ */ jsx(SelectField, {
											id: "ads-provider",
											label: "Provider",
											value: form.data.provider,
											onValueChange: (value) => form.setData("provider", value),
											options: providers,
											error: form.errors.provider
										}),
										/* @__PURE__ */ jsx(CheckboxField, {
											id: "consent-required",
											label: "Consent required",
											hint: "Blocks ads and shows the consent banner until a visitor chooses.",
											checked: form.data.consent_required,
											onChange: (value) => form.setData("consent_required", value)
										}),
										adsenseEnabled && form.data.ads_enabled && !form.data.adsense_client.trim() && /* @__PURE__ */ jsx("p", {
											className: "rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900",
											children: "AdSense is selected but no client ID is set, so AdSense placements will stay empty."
										}),
										settings.updated_at && /* @__PURE__ */ jsxs("p", {
											className: "text-xs text-slate-500",
											children: ["Last updated ", new Date(settings.updated_at).toLocaleString()]
										}),
										/* @__PURE__ */ jsx("div", {
											className: "border-t pt-4",
											children: /* @__PURE__ */ jsx(Button, {
												type: "submit",
												disabled: form.processing,
												children: form.processing ? "Saving…" : "Save settings"
											})
										})
									]
								})
							]
						}),
						/* @__PURE__ */ jsxs("section", {
							"aria-labelledby": "adsense-heading",
							className: "rounded-xl border bg-white p-5 sm:p-6",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
									children: "Step 2"
								}),
								/* @__PURE__ */ jsx("h2", {
									id: "adsense-heading",
									className: "mt-1 text-lg font-bold text-brand-heading",
									children: "AdSense"
								}),
								adsenseEnabled ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("p", {
									className: "mt-1 text-sm text-slate-600",
									children: "Configure the Google AdSense client, one slot per placement, test mode, and the ads.txt seller record."
								}), /* @__PURE__ */ jsxs("div", {
									className: "mt-4 grid gap-5",
									children: [
										/* @__PURE__ */ jsx(Field, {
											label: "AdSense client ID",
											htmlFor: "adsense-client",
											error: form.errors.adsense_client,
											hint: "Format: ca-pub- followed by 16 digits.",
											children: /* @__PURE__ */ jsx(Input, {
												id: "adsense-client",
												value: form.data.adsense_client,
												onChange: (event) => form.setData("adsense_client", event.target.value),
												placeholder: "ca-pub-1234567890123456",
												inputMode: "text"
											})
										}),
										/* @__PURE__ */ jsxs("div", { children: [
											/* @__PURE__ */ jsx("p", {
												className: "text-sm font-semibold text-slate-700",
												children: "Slot ID per placement"
											}),
											/* @__PURE__ */ jsx("p", {
												className: "mt-1 text-xs text-slate-500",
												children: "Leave blank to skip AdSense in that placement. Slot IDs are numeric."
											}),
											form.errors.adsense_slots && /* @__PURE__ */ jsx("p", {
												role: "alert",
												className: "mt-1 text-sm font-medium text-rose-700",
												children: form.errors.adsense_slots
											}),
											/* @__PURE__ */ jsx("div", {
												className: "mt-3 grid gap-4 sm:grid-cols-2",
												children: placements.map((placement) => /* @__PURE__ */ jsx(Field, {
													label: placement.label,
													htmlFor: `slot-${placement.id}`,
													error: form.errors[`adsense_slots.${placement.id}`],
													hint: `${placement.min_height}px reserved`,
													children: /* @__PURE__ */ jsx(Input, {
														id: `slot-${placement.id}`,
														value: form.data.adsense_slots[placement.id] ?? "",
														onChange: (event) => form.setData("adsense_slots", {
															...form.data.adsense_slots,
															[placement.id]: event.target.value
														}),
														inputMode: "numeric",
														placeholder: "e.g. 1234567890"
													})
												}, placement.id))
											})
										] }),
										/* @__PURE__ */ jsx(CheckboxField, {
											id: "adsense-test-mode",
											label: "AdSense test mode",
											hint: "Adds data-adtest=on to every unit. Turn this off for production.",
											checked: form.data.adsense_test_mode,
											onChange: (value) => form.setData("adsense_test_mode", value)
										}),
										/* @__PURE__ */ jsx(Field, {
											label: "ads.txt publisher ID",
											htmlFor: "ads-txt-publisher",
											error: form.errors.ads_txt_publisher,
											hint: "google.com seller record. Defaults to the AdSense client ID without the ca- prefix.",
											children: /* @__PURE__ */ jsx(Input, {
												id: "ads-txt-publisher",
												value: form.data.ads_txt_publisher,
												onChange: (event) => form.setData("ads_txt_publisher", event.target.value),
												placeholder: "pub-1234567890123456"
											})
										}),
										/* @__PURE__ */ jsxs("p", {
											className: "text-xs text-slate-500",
											children: [
												"ads.txt is served at ",
												/* @__PURE__ */ jsx("a", {
													href: "/ads.txt",
													className: "font-semibold text-[var(--link)] underline underline-offset-2",
													children: "/ads.txt"
												}),
												" when ads and AdSense are enabled."
											]
										})
									]
								})] }) : /* @__PURE__ */ jsx("p", {
									className: "mt-3 rounded-lg border border-dashed bg-slate-50 p-4 text-sm leading-6 text-slate-600",
									children: "Managed ads only. Switch the provider to “Google AdSense” or “Both” to configure the client ID, slots, test mode, and ads.txt record. Your existing AdSense values are kept for when you switch back."
								})
							]
						}),
						/* @__PURE__ */ jsxs("section", {
							"aria-labelledby": "placements-heading",
							className: "rounded-xl border bg-white p-5 sm:p-6",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
									children: "Step 3"
								}),
								/* @__PURE__ */ jsx("h2", {
									id: "placements-heading",
									className: "mt-1 text-lg font-bold text-brand-heading",
									children: "Resolved placements"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-1 text-xs text-slate-500",
									children: "What visitors see right now. Managed ads win ties, then AdSense, otherwise nothing."
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-4 overflow-x-auto",
									children: /* @__PURE__ */ jsxs("table", {
										className: "w-full text-left text-sm",
										children: [/* @__PURE__ */ jsx("thead", {
											className: "border-b text-xs uppercase tracking-wide text-slate-500",
											children: /* @__PURE__ */ jsxs("tr", { children: [
												/* @__PURE__ */ jsx("th", {
													className: "py-2 pr-4",
													children: "Placement"
												}),
												/* @__PURE__ */ jsx("th", {
													className: "py-2 pr-4",
													children: "Reserved height"
												}),
												/* @__PURE__ */ jsx("th", {
													className: "py-2 pr-4",
													children: "Resolved source"
												}),
												adsenseEnabled && /* @__PURE__ */ jsx("th", {
													className: "py-2",
													children: "AdSense slot"
												})
											] })
										}), /* @__PURE__ */ jsx("tbody", { children: placements.map((placement) => {
											const source = sources[placement.id] ?? "none";
											return /* @__PURE__ */ jsxs("tr", {
												className: "border-b last:border-0",
												children: [
													/* @__PURE__ */ jsx("td", {
														className: "py-2 pr-4 font-medium text-slate-800",
														children: placement.label
													}),
													/* @__PURE__ */ jsxs("td", {
														className: "py-2 pr-4 text-slate-600",
														children: [placement.min_height, "px"]
													}),
													/* @__PURE__ */ jsx("td", {
														className: "py-2 pr-4",
														children: /* @__PURE__ */ jsx("span", {
															className: `inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${sourceStyles[source]}`,
															children: sourceLabels[source]
														})
													}),
													adsenseEnabled && /* @__PURE__ */ jsx("td", {
														className: "py-2 text-slate-600",
														children: form.data.adsense_slots[placement.id] || "—"
													})
												]
											}, placement.id);
										}) })]
									})
								})
							]
						})
					]
				})
			]
		})
	});
}
export { AdSettingsPage as default };
