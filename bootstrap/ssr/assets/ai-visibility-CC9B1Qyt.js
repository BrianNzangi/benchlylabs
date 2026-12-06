import { Link, router, useForm, usePage } from "@inertiajs/react";
import { b as ChartNoAxesCombined, h as Bot, rt as Globe, wn as Trash2 } from "./theme-toggle-BktovN-m.js";
import { t as AdminPageHeader } from "./admin-page-header-B_jxM0Tt.js";
import { t as MetricCard } from "./metric-card-CYrlgN9S.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as CheckboxField } from "./checkbox-field-B92eyZYs.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as Textarea } from "./textarea-N1re6MzM.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/ai-visibility.tsx
var number = new Intl.NumberFormat("en");
function AiVisibility({ admin, days, summary, referrals, topPaths, checks, engines, today }) {
	const { status } = usePage().props;
	const form = useForm({
		engine: engines[0] ?? "ChatGPT",
		prompt: "",
		checked_on: today,
		brand_cited: false,
		cited_domains: "",
		notes: ""
	});
	const submit = (event) => {
		event.preventDefault();
		form.post("/admin/ai-visibility", {
			preserveScroll: true,
			onSuccess: () => form.reset("prompt", "cited_domains", "notes", "brand_cited")
		});
	};
	const remove = (check) => {
		if (window.confirm("Remove this visibility check?")) router.delete(`/admin/ai-visibility/${check.id}`, { preserveScroll: true });
	};
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "AI visibility",
		children: [
			/* @__PURE__ */ jsx(AdminPageHeader, {
				title: "AI visibility",
				children: "See visits referred by AI assistants, then log the prompts you check each week and who was cited."
			}),
			status && /* @__PURE__ */ jsx("p", {
				className: "mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-900",
				children: status
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ jsx(MetricCard, {
						label: "AI-referred visits",
						value: number.format(summary.referrals),
						note: `Clicks from assistants in the last ${days} days.`,
						icon: Bot
					}),
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Checks logged",
						value: number.format(summary.checks),
						note: "Prompts you recorded in this period.",
						icon: Globe
					}),
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Benchly cited",
						value: summary.brand_cited_rate === null ? "No data" : `${summary.brand_cited_rate}%`,
						note: "Share of logged checks where Benchly was named.",
						icon: ChartNoAxesCombined
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ jsxs("section", {
					className: "rounded-xl border bg-white p-5",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "text-lg font-bold text-brand-heading",
						children: "Referrals by assistant"
					}), referrals.length === 0 ? /* @__PURE__ */ jsx("p", {
						className: "mt-3 text-sm leading-6 text-slate-600",
						children: "No AI referrals recorded yet. Most citations do not produce a click, so use the checks log below to track visibility directly."
					}) : /* @__PURE__ */ jsx("dl", {
						className: "mt-4 space-y-3",
						children: referrals.map((row) => /* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-4 text-sm",
							children: [/* @__PURE__ */ jsx("dt", {
								className: "font-medium text-slate-700",
								children: row.source
							}), /* @__PURE__ */ jsx("dd", {
								className: "font-semibold text-brand-strong",
								children: number.format(row.hits)
							})]
						}, row.source))
					})]
				}), /* @__PURE__ */ jsxs("section", {
					className: "rounded-xl border bg-white p-5",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "text-lg font-bold text-brand-heading",
						children: "Most-referred pages"
					}), topPaths.length === 0 ? /* @__PURE__ */ jsx("p", {
						className: "mt-3 text-sm leading-6 text-slate-600",
						children: "Visit paths will appear here once an assistant sends traffic."
					}) : /* @__PURE__ */ jsx("dl", {
						className: "mt-4 space-y-3",
						children: topPaths.map((row) => /* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-4 text-sm",
							children: [/* @__PURE__ */ jsx("dt", {
								className: "min-w-0 truncate font-mono text-slate-700",
								children: row.path
							}), /* @__PURE__ */ jsx("dd", {
								className: "shrink-0 font-semibold text-brand-strong",
								children: number.format(row.hits)
							})]
						}, row.path))
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 rounded-xl border bg-white p-5",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "text-lg font-bold text-brand-heading",
						children: "Log a check"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-1 text-sm leading-6 text-slate-600",
						children: "Ask a category question in an assistant, record whether Benchly was named, and list the sources it cited. A weekly check is enough to spot a pattern."
					}),
					/* @__PURE__ */ jsxs("form", {
						onSubmit: submit,
						className: "mt-4 grid gap-4 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ jsx(SelectField, {
								id: "ai-engine",
								label: "Assistant",
								value: form.data.engine,
								onValueChange: (value) => form.setData("engine", value),
								options: engines.map((engine) => ({
									value: engine,
									label: engine
								})),
								error: form.errors.engine
							}),
							/* @__PURE__ */ jsx(Field, {
								label: "Date checked",
								htmlFor: "ai-checked-on",
								error: form.errors.checked_on,
								children: /* @__PURE__ */ jsx(Input, {
									id: "ai-checked-on",
									type: "date",
									value: form.data.checked_on,
									onChange: (event) => form.setData("checked_on", event.target.value)
								})
							}),
							/* @__PURE__ */ jsx(Field, {
								label: "Prompt or question",
								htmlFor: "ai-prompt",
								error: form.errors.prompt,
								className: "sm:col-span-2",
								children: /* @__PURE__ */ jsx(Textarea, {
									id: "ai-prompt",
									rows: 3,
									value: form.data.prompt,
									onChange: (event) => form.setData("prompt", event.target.value),
									placeholder: "What is the best free PDF tool for merging files?",
									maxLength: 500
								})
							}),
							/* @__PURE__ */ jsx(Field, {
								label: "Sources cited",
								htmlFor: "ai-domains",
								error: form.errors.cited_domains,
								hint: "One domain per line, or separated by commas.",
								className: "sm:col-span-2",
								children: /* @__PURE__ */ jsx(Textarea, {
									id: "ai-domains",
									rows: 2,
									value: form.data.cited_domains,
									onChange: (event) => form.setData("cited_domains", event.target.value),
									placeholder: "smallpdf.com, ilovepdf.com"
								})
							}),
							/* @__PURE__ */ jsx(Field, {
								label: "Notes",
								htmlFor: "ai-notes",
								error: form.errors.notes,
								className: "sm:col-span-2",
								children: /* @__PURE__ */ jsx(Textarea, {
									id: "ai-notes",
									rows: 2,
									value: form.data.notes,
									onChange: (event) => form.setData("notes", event.target.value),
									placeholder: "What the assistant recommended, and how it described each source.",
									maxLength: 2e3
								})
							}),
							/* @__PURE__ */ jsx(CheckboxField, {
								id: "ai-brand-cited",
								label: "Benchly Labs was named",
								hint: "Tick this when the assistant mentioned or linked to Benchly Labs.",
								checked: form.data.brand_cited,
								onChange: (checked) => form.setData("brand_cited", checked)
							}),
							/* @__PURE__ */ jsx("div", {
								className: "flex items-end justify-end",
								children: /* @__PURE__ */ jsx(Button, {
									type: "submit",
									disabled: form.processing,
									children: form.processing ? "Saving." : "Save check"
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-6 overflow-hidden rounded-xl border bg-white",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-4 border-b p-5",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-lg font-bold text-brand-heading",
							children: "Recent checks"
						}), /* @__PURE__ */ jsxs("span", {
							className: "text-sm text-slate-500",
							children: [checks.data.length, " shown"]
						})]
					}),
					checks.data.length === 0 ? /* @__PURE__ */ jsx("p", {
						className: "p-5 text-sm leading-6 text-slate-600",
						children: "No checks logged in this period. Record the first one above."
					}) : /* @__PURE__ */ jsx("ul", {
						className: "divide-y",
						children: checks.data.map((check) => /* @__PURE__ */ jsxs("li", {
							className: "flex items-start gap-4 p-5",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ jsxs("p", {
										className: "flex flex-wrap items-center gap-2 text-sm font-semibold text-brand-strong",
										children: [
											/* @__PURE__ */ jsx("span", { children: check.engine }),
											/* @__PURE__ */ jsx("time", {
												dateTime: check.checked_on,
												className: "font-normal text-slate-500",
												children: check.checked_on
											}),
											/* @__PURE__ */ jsx("span", {
												className: `rounded-full px-2 py-0.5 text-xs font-semibold ${check.brand_cited ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`,
												children: check.brand_cited ? "Benchly cited" : "Not cited"
											})
										]
									}),
									/* @__PURE__ */ jsx("p", {
										className: "mt-1 text-sm leading-6 text-slate-700",
										children: check.prompt
									}),
									check.cited_domains?.length ? /* @__PURE__ */ jsxs("p", {
										className: "mt-1 text-xs text-slate-500",
										children: ["Cited: ", check.cited_domains.join(", ")]
									}) : null,
									check.notes && /* @__PURE__ */ jsx("p", {
										className: "mt-1 text-sm leading-6 text-slate-600",
										children: check.notes
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "mt-1 text-xs text-slate-400",
										children: ["Logged by ", check.user?.name ?? "an admin"]
									})
								]
							}), /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => remove(check),
								"aria-label": `Delete check for ${check.engine} on ${check.checked_on}`,
								className: "grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
								children: /* @__PURE__ */ jsx(Trash2, {
									"aria-hidden": "true",
									size: 16
								})
							})]
						}, check.id))
					}),
					(checks.prev_page_url || checks.next_page_url) && /* @__PURE__ */ jsxs("nav", {
						"aria-label": "Visibility check pages",
						className: "flex justify-between gap-4 border-t p-5 text-sm font-semibold",
						children: [checks.prev_page_url ? /* @__PURE__ */ jsx(Link, {
							href: checks.prev_page_url,
							preserveScroll: true,
							className: "text-brand-secondary",
							children: "Newer checks"
						}) : /* @__PURE__ */ jsx("span", {}), checks.next_page_url && /* @__PURE__ */ jsx(Link, {
							href: checks.next_page_url,
							preserveScroll: true,
							className: "text-brand-secondary",
							children: "Older checks"
						})]
					})
				]
			})
		]
	});
}
export { AiVisibility as default };
