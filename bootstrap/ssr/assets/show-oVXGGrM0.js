import { Link, useForm, usePage } from "@inertiajs/react";
import { Nn as X, pn as ShieldCheck, s as ArrowLeft } from "./theme-toggle-BktovN-m.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { t as AdminPageHeader } from "./admin-page-header-B_jxM0Tt.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as Textarea } from "./textarea-N1re6MzM.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/users/show.tsx
var displayDateTime = new Intl.DateTimeFormat("en", {
	dateStyle: "medium",
	timeStyle: "short"
});
var durations = {
	"7_days": "7 days",
	"30_days": "30 days",
	"90_days": "90 days",
	"1_year": "1 year",
	indefinite: "Indefinite"
};
var formatDate = (value) => value ? displayDateTime.format(new Date(value)) : "Unavailable";
function ConfirmationDialog({ open, title, description, confirmLabel, busy, danger = false, onCancel, onConfirm, children }) {
	const cancelButton = useRef(null);
	useEffect(() => {
		if (!open) return;
		cancelButton.current?.focus();
		const close = (event) => event.key === "Escape" && onCancel();
		document.addEventListener("keydown", close);
		return () => document.removeEventListener("keydown", close);
	}, [open, onCancel]);
	if (!open) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "fixed inset-0 z-50 grid place-items-center p-4",
		children: [/* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-label": "Close confirmation",
			className: "absolute inset-0 bg-black/50",
			onClick: onCancel
		}), /* @__PURE__ */ jsxs("section", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "confirmation-title",
			"aria-describedby": "confirmation-description",
			className: "relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl",
			children: [
				/* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onCancel,
					"aria-label": "Close confirmation",
					className: "absolute right-3 top-3 grid size-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand-secondary",
					children: /* @__PURE__ */ jsx(X, {
						"aria-hidden": "true",
						size: 19
					})
				}),
				/* @__PURE__ */ jsx("h2", {
					id: "confirmation-title",
					className: "pr-10 text-lg font-bold text-brand-heading",
					children: title
				}),
				/* @__PURE__ */ jsx("p", {
					id: "confirmation-description",
					className: "mt-2 text-sm leading-6 text-slate-600",
					children: description
				}),
				children,
				/* @__PURE__ */ jsxs("div", {
					className: "mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end",
					children: [/* @__PURE__ */ jsx(Button, {
						ref: cancelButton,
						type: "button",
						variant: "outline",
						onClick: onCancel,
						children: "Cancel"
					}), /* @__PURE__ */ jsx(Button, {
						type: "button",
						disabled: busy,
						onClick: onConfirm,
						className: danger ? "bg-rose-700 hover:bg-rose-800" : "",
						children: busy ? "Working…" : confirmLabel
					})]
				})
			]
		})]
	});
}
function UserShow({ admin, managedUser, currentPlan, grants, auditHistory }) {
	const { status } = usePage().props;
	const grantForm = useForm({
		duration: "30_days",
		reason: ""
	});
	const revokeForm = useForm({ reason: "" });
	const [confirmGrant, setConfirmGrant] = useState(false);
	const [grantToRevoke, setGrantToRevoke] = useState(null);
	const activeGrant = grants.find((grant) => !grant.revokedAt && new Date(grant.startsAt) <= /* @__PURE__ */ new Date() && (!grant.expiresAt || new Date(grant.expiresAt) > /* @__PURE__ */ new Date()));
	const expectedExpiration = useMemo(() => {
		if (grantForm.data.duration === "indefinite") return "No expiration";
		const date = /* @__PURE__ */ new Date();
		if (grantForm.data.duration === "7_days") date.setUTCDate(date.getUTCDate() + 7);
		if (grantForm.data.duration === "30_days") date.setUTCDate(date.getUTCDate() + 30);
		if (grantForm.data.duration === "90_days") date.setUTCDate(date.getUTCDate() + 90);
		if (grantForm.data.duration === "1_year") date.setUTCFullYear(date.getUTCFullYear() + 1);
		return displayDateTime.format(date);
	}, [grantForm.data.duration]);
	const submitGrant = () => grantForm.post(`/admin/users/${managedUser.id}/plan-grants`, {
		preserveScroll: true,
		onSuccess: () => {
			setConfirmGrant(false);
			grantForm.reset();
		}
	});
	const submitRevocation = () => {
		if (!grantToRevoke) return;
		revokeForm.post(`/admin/users/${managedUser.id}/plan-grants/${grantToRevoke.id}/revoke`, {
			preserveScroll: true,
			onSuccess: () => {
				setGrantToRevoke(null);
				revokeForm.reset();
			}
		});
	};
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "User Details",
		children: [
			/* @__PURE__ */ jsxs(Link, {
				href: "/admin/users",
				className: "inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
				children: [/* @__PURE__ */ jsx(ArrowLeft, {
					"aria-hidden": "true",
					size: 17
				}), "Back to users"]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-4",
				children: /* @__PURE__ */ jsx(AdminPageHeader, {
					title: managedUser.name,
					children: "User Details"
				})
			}),
			status && /* @__PURE__ */ jsx("div", {
				role: "status",
				className: "mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800",
				children: status
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "grid gap-6",
					children: [
						/* @__PURE__ */ jsxs("section", {
							className: "rounded-xl border bg-white p-5",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "font-semibold text-brand-heading",
								children: "Account Information"
							}), /* @__PURE__ */ jsxs("dl", {
								className: "mt-4 grid gap-4 sm:grid-cols-2",
								children: [
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
										className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
										children: "User ID"
									}), /* @__PURE__ */ jsx("dd", {
										className: "mt-1 text-sm text-brand-strong",
										children: managedUser.id
									})] }),
									/* @__PURE__ */ jsxs("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ jsx("dt", {
											className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
											children: "Name"
										}), /* @__PURE__ */ jsx("dd", {
											className: "mt-1 break-words text-sm text-brand-strong",
											children: managedUser.name
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ jsx("dt", {
											className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
											children: "Email"
										}), /* @__PURE__ */ jsx("dd", {
											className: "mt-1 break-all text-sm text-brand-strong",
											children: managedUser.email
										})]
									}),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
										className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
										children: "Administrator"
									}), /* @__PURE__ */ jsx("dd", {
										className: "mt-1 text-sm text-brand-strong",
										children: managedUser.isAdmin ? "Yes" : "No"
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
										className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
										children: "Registered"
									}), /* @__PURE__ */ jsx("dd", {
										className: "mt-1 text-sm text-brand-strong",
										children: formatDate(managedUser.createdAt)
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
										className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
										children: "Last account update"
									}), /* @__PURE__ */ jsx("dd", {
										className: "mt-1 text-sm text-brand-strong",
										children: formatDate(managedUser.updatedAt)
									})] })
								]
							})]
						}),
						/* @__PURE__ */ jsxs("section", {
							className: "rounded-xl border bg-white p-5",
							children: [
								/* @__PURE__ */ jsx("h2", {
									className: "font-semibold text-brand-heading",
									children: "Email Verification"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-3 text-sm font-semibold text-brand-strong",
									children: managedUser.emailVerified ? "Verified" : "Unverified"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-1 text-sm text-slate-600",
									children: managedUser.emailVerifiedAt ? `Verified ${formatDate(managedUser.emailVerifiedAt)}` : "This user has not verified their email address."
								})
							]
						}),
						/* @__PURE__ */ jsx("section", {
							className: "rounded-xl border bg-white p-5",
							children: /* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-3",
								children: [/* @__PURE__ */ jsx(ShieldCheck, {
									"aria-hidden": "true",
									size: 22,
									className: "mt-0.5 text-brand-ink"
								}), /* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx("h2", {
										className: "font-semibold text-brand-heading",
										children: "Current Plan"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "mt-2 text-lg font-bold text-brand-strong",
										children: currentPlan.code === "pro" ? "Pro" : "Free"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "mt-1 text-sm text-slate-600",
										children: currentPlan.code === "pro" ? currentPlan.expiresAt ? `Administrator-issued access expires ${formatDate(currentPlan.expiresAt)}.` : "Administrator-issued access has no scheduled expiration." : "No active Pro entitlement."
									})
								] })]
							})
						})
					]
				}), /* @__PURE__ */ jsxs("section", {
					className: "h-fit rounded-xl border border-brand-secondary/30 bg-white p-5 xl:sticky xl:top-24",
					children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-semibold text-brand-heading",
							children: "Pro Access Management"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm leading-6 text-slate-600",
							children: "Grant administrative access only. No payment is collected."
						}),
						activeGrant ? /* @__PURE__ */ jsxs("div", {
							className: "mt-5 rounded-lg bg-brand-soft p-4 text-sm text-brand-ink",
							children: [
								/* @__PURE__ */ jsxs("p", {
									className: "font-semibold",
									children: ["Active Pro grant #", activeGrant.id]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-1",
									children: activeGrant.expiresAt ? `Expires ${formatDate(activeGrant.expiresAt)}` : "No expiration"
								}),
								/* @__PURE__ */ jsx(Button, {
									type: "button",
									variant: "outline",
									onClick: () => setGrantToRevoke(activeGrant),
									className: "mt-4 border-rose-300 text-rose-700 hover:bg-rose-50",
									children: "Revoke this grant"
								})
							]
						}) : /* @__PURE__ */ jsxs("form", {
							onSubmit: (event) => {
								event.preventDefault();
								setConfirmGrant(true);
							},
							className: "mt-5 grid gap-4",
							children: [
								/* @__PURE__ */ jsx(SelectField, {
									label: "Access duration",
									id: "grant-duration",
									value: grantForm.data.duration,
									onValueChange: (value) => grantForm.setData("duration", value),
									options: [
										{
											value: "7_days",
											label: "7 days"
										},
										{
											value: "30_days",
											label: "30 days"
										},
										{
											value: "90_days",
											label: "90 days"
										},
										{
											value: "1_year",
											label: "1 year"
										},
										{
											value: "indefinite",
											label: "Indefinite"
										}
									]
								}),
								/* @__PURE__ */ jsx(Field, {
									label: "Administrative reason (optional)",
									htmlFor: "grant-reason",
									children: /* @__PURE__ */ jsx(Textarea, {
										id: "grant-reason",
										value: grantForm.data.reason,
										onChange: (event) => grantForm.setData("reason", event.target.value),
										maxLength: 500,
										rows: 4,
										placeholder: "Internal testing, customer support…"
									})
								}),
								grantForm.errors.duration && /* @__PURE__ */ jsx("p", {
									role: "alert",
									className: "text-sm font-medium text-rose-700",
									children: grantForm.errors.duration
								}),
								grantForm.errors.reason && /* @__PURE__ */ jsx("p", {
									role: "alert",
									className: "text-sm font-medium text-rose-700",
									children: grantForm.errors.reason
								}),
								/* @__PURE__ */ jsx(Button, {
									type: "submit",
									children: "Review Pro grant"
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 overflow-hidden rounded-xl border bg-white",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "border-b p-5",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "font-semibold text-brand-heading",
						children: "Plan Grant History"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-1 text-sm text-slate-600",
						children: "Administrative entitlement records are retained after revocation or expiration."
					})]
				}), grants.length === 0 ? /* @__PURE__ */ jsx("p", {
					className: "p-5 text-sm text-slate-500",
					children: "No plan grants recorded."
				}) : /* @__PURE__ */ jsx("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ jsxs("table", {
						className: "w-full min-w-[58rem] text-left text-sm",
						children: [/* @__PURE__ */ jsx("thead", {
							className: "bg-slate-50 text-xs uppercase tracking-wide text-slate-500",
							children: /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsx("th", {
									className: "px-5 py-3",
									children: "Grant"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-4 py-3",
									children: "Started"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-4 py-3",
									children: "Expiration"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-4 py-3",
									children: "Status"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-4 py-3",
									children: "Created by"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-5 py-3",
									children: "Reason"
								})
							] })
						}), /* @__PURE__ */ jsx("tbody", {
							className: "divide-y",
							children: grants.map((grant) => /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsxs("th", {
									scope: "row",
									className: "px-5 py-4",
									children: [
										"Pro #",
										grant.id,
										/* @__PURE__ */ jsx("span", {
											className: "block text-xs font-normal text-slate-500",
											children: grant.source
										})
									]
								}),
								/* @__PURE__ */ jsx("td", {
									className: "whitespace-nowrap px-4 py-4",
									children: formatDate(grant.startsAt)
								}),
								/* @__PURE__ */ jsx("td", {
									className: "whitespace-nowrap px-4 py-4",
									children: grant.expiresAt ? formatDate(grant.expiresAt) : "No expiration"
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-4",
									children: grant.revokedAt ? `Revoked ${formatDate(grant.revokedAt)}` : new Date(grant.expiresAt ?? "9999-01-01") <= /* @__PURE__ */ new Date() ? "Expired" : "Active"
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-4",
									children: grant.createdBy?.name ?? "System / CLI"
								}),
								/* @__PURE__ */ jsx("td", {
									className: "max-w-80 px-5 py-4 break-words text-slate-600",
									children: grant.reason ?? "No reason provided"
								})
							] }, grant.id))
						})]
					})
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-xl border bg-white p-5",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "font-semibold text-brand-heading",
					children: "Administrative Plan-Change History"
				}), auditHistory.length === 0 ? /* @__PURE__ */ jsx("p", {
					className: "mt-3 text-sm text-slate-500",
					children: "No administrative plan changes recorded."
				}) : /* @__PURE__ */ jsx("ol", {
					className: "mt-4 grid gap-3",
					children: auditHistory.map((audit) => /* @__PURE__ */ jsxs("li", {
						className: "rounded-lg border p-4 text-sm",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap justify-between gap-2",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "font-semibold text-brand-strong",
									children: [
										audit.action === "plan_grant.created" ? "Pro grant created" : "Pro grant revoked",
										" ",
										/* @__PURE__ */ jsxs("span", {
											className: "font-normal text-slate-500",
											children: ["#", audit.grantId]
										})
									]
								}), /* @__PURE__ */ jsx("time", {
									className: "text-slate-500",
									children: formatDate(audit.occurredAt)
								})]
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "mt-1 text-slate-600",
								children: ["Actor: ", audit.actor?.name ?? "System / CLI"]
							}),
							audit.reason && /* @__PURE__ */ jsxs("p", {
								className: "mt-1 break-words text-slate-600",
								children: ["Reason: ", audit.reason]
							})
						]
					}, audit.id))
				})]
			}),
			/* @__PURE__ */ jsx(ConfirmationDialog, {
				open: confirmGrant,
				title: "Confirm Pro access",
				description: `Grant Pro access to ${managedUser.name}. This is an administrative entitlement and does not collect payment.`,
				confirmLabel: "Grant Pro access",
				busy: grantForm.processing,
				onCancel: () => setConfirmGrant(false),
				onConfirm: submitGrant,
				children: /* @__PURE__ */ jsxs("dl", {
					className: "mt-4 rounded-lg bg-slate-50 p-4 text-sm",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex justify-between gap-4",
							children: [/* @__PURE__ */ jsx("dt", { children: "Plan" }), /* @__PURE__ */ jsx("dd", {
								className: "font-semibold",
								children: "Pro"
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-2 flex justify-between gap-4",
							children: [/* @__PURE__ */ jsx("dt", { children: "Duration" }), /* @__PURE__ */ jsx("dd", {
								className: "font-semibold",
								children: durations[grantForm.data.duration]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-2 flex justify-between gap-4",
							children: [/* @__PURE__ */ jsx("dt", { children: "Expected expiration" }), /* @__PURE__ */ jsx("dd", {
								className: "text-right font-semibold",
								children: expectedExpiration
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ jsxs(ConfirmationDialog, {
				open: grantToRevoke !== null,
				title: "Confirm Pro revocation",
				description: `Revoke grant #${grantToRevoke?.id} for ${managedUser.name}. Their effective plan will be recalculated and another active grant may keep them on Pro.`,
				confirmLabel: "Revoke Pro access",
				busy: revokeForm.processing,
				danger: true,
				onCancel: () => {
					setGrantToRevoke(null);
					revokeForm.reset();
				},
				onConfirm: submitRevocation,
				children: [/* @__PURE__ */ jsx(Field, {
					label: "Revocation reason (optional)",
					htmlFor: "revoke-reason",
					className: "mt-4",
					children: /* @__PURE__ */ jsx(Textarea, {
						id: "revoke-reason",
						value: revokeForm.data.reason,
						onChange: (event) => revokeForm.setData("reason", event.target.value),
						maxLength: 500,
						rows: 3
					})
				}), revokeForm.errors.reason && /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "mt-2 text-sm text-rose-700",
					children: revokeForm.errors.reason
				})]
			})
		]
	});
}
export { UserShow as default };
