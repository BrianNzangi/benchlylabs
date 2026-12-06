import { Form } from "@inertiajs/react";
import { A as CircleAlert, D as ChevronRight, E as ChevronLeft, In as cn, O as ChevronUp, T as ChevronDown, pn as ShieldCheck, tt as Gauge, v as CalendarDays, z as Download } from "./theme-toggle-BktovN-m.js";
import { useEffect, useRef, useState } from "react";
import { t as AdminPageHeader } from "./admin-page-header-B_jxM0Tt.js";
import { t as MetricCard } from "./metric-card-CYrlgN9S.js";
import { n as buttonVariants, t as Button } from "./button-BFI7a_uE.js";
import { DayPicker } from "react-day-picker";
import { jsx, jsxs } from "react/jsx-runtime";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { i as SelectItem, n as SelectContent, o as SelectTrigger, s as SelectValue, t as Select } from "./select-CBFILR8-.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
// resources/js/components/ui/calendar.tsx
function CalendarDayButton({ className, day, modifiers, ...props }) {
	const ref = useRef(null);
	useEffect(() => {
		if (modifiers.focused) ref.current?.focus();
	}, [modifiers.focused]);
	return /* @__PURE__ */ jsx("button", {
		ref,
		type: "button",
		"data-day": day.isoDate,
		...props,
		className: cn("inline-flex size-9 items-center justify-center rounded-md text-sm font-normal text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed", modifiers.selected && "bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary)]", !modifiers.selected && modifiers.today && "bg-slate-100 font-semibold", !modifiers.selected && modifiers.outside && "text-slate-400", !modifiers.selected && modifiers.disabled && "text-slate-300 opacity-50", className)
	});
}
function Calendar({ className, classNames, showOutsideDays = true, components, ...props }) {
	return /* @__PURE__ */ jsx(DayPicker, {
		showOutsideDays,
		className: cn("p-3", className),
		classNames: {
			root: "relative w-fit",
			months: "flex flex-col gap-4",
			month: "flex w-full flex-col gap-4",
			nav: "absolute inset-x-0 top-0 flex w-full items-center justify-between",
			button_previous: cn(buttonVariants({
				variant: "ghost",
				size: "icon"
			}), "size-8 text-slate-600"),
			button_next: cn(buttonVariants({
				variant: "ghost",
				size: "icon"
			}), "size-8 text-slate-600"),
			month_caption: "flex h-8 w-full items-center justify-center",
			caption_label: "text-sm font-semibold text-brand-strong",
			month_grid: "w-full border-collapse",
			weekdays: "flex",
			weekday: "w-9 text-[0.8rem] font-medium text-slate-500",
			week: "mt-1 flex w-full",
			day: "relative size-9 p-0 text-center",
			hidden: "invisible",
			...classNames
		},
		components: {
			DayButton: CalendarDayButton,
			Chevron: ({ orientation, className: chevronClassName, ...chevronProps }) => {
				return /* @__PURE__ */ jsx(orientation === "left" ? ChevronLeft : orientation === "right" ? ChevronRight : orientation === "up" ? ChevronUp : ChevronDown, {
					className: cn("size-4", chevronClassName),
					...chevronProps
				});
			},
			...components
		},
		...props
	});
}
// resources/js/pages/admin/analytics.tsx
var number = new Intl.NumberFormat("en");
var displayDate = new Intl.DateTimeFormat("en-US", {
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
});
var isoToDate = (value) => {
	const [year, month, day] = value.split("-").map(Number);
	return new Date(year, month - 1, day);
};
var dateToIso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
function DateField({ label, name, value, disabled, onChange }) {
	const [open, setOpen] = useState(false);
	return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-1.5 text-sm font-medium text-slate-700",
		children: [
			/* @__PURE__ */ jsx("span", { children: label }),
			/* @__PURE__ */ jsx("input", {
				type: "hidden",
				name,
				value: dateToIso(value)
			}),
			/* @__PURE__ */ jsxs(Popover, {
				open,
				onOpenChange: setOpen,
				children: [/* @__PURE__ */ jsx(PopoverTrigger, {
					asChild: true,
					children: /* @__PURE__ */ jsxs(Button, {
						type: "button",
						variant: "outline",
						"aria-label": `${label}: ${displayDate.format(value)}`,
						className: "justify-start font-normal",
						children: [/* @__PURE__ */ jsx(CalendarDays, {
							"aria-hidden": "true",
							size: 17,
							className: "text-slate-500"
						}), displayDate.format(value)]
					})
				}), /* @__PURE__ */ jsx(PopoverContent, {
					align: "start",
					className: "w-auto p-0",
					children: /* @__PURE__ */ jsx(Calendar, {
						mode: "single",
						required: true,
						selected: value,
						defaultMonth: value,
						disabled,
						onSelect: (date) => {
							if (date) {
								onChange(date);
								setOpen(false);
							}
						}
					})
				})]
			})
		]
	});
}
function Analytics({ admin, filters, report, reportingTimezone, measurementStartedAt }) {
	const maxTrend = Math.max(1, ...report.trend.map((day) => day.succeeded + day.failed));
	const hasActivity = report.kpis.successful_operations + report.kpis.failed_operations + report.outcomes.processing > 0;
	const [preset, setPreset] = useState(filters.preset);
	const [start, setStart] = useState(() => isoToDate(filters.start));
	const [end, setEnd] = useState(() => isoToDate(filters.end));
	useEffect(() => {
		setPreset(filters.preset);
		setStart(isoToDate(filters.start));
		setEnd(isoToDate(filters.end));
	}, [
		filters.preset,
		filters.start,
		filters.end
	]);
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: "Analytics",
		children: [
			/* @__PURE__ */ jsxs(AdminPageHeader, {
				title: "Analytics",
				children: [
					"Server-verified operational evidence. Reporting uses ",
					reportingTimezone,
					" day boundaries and began on ",
					measurementStartedAt,
					"."
				]
			}),
			/* @__PURE__ */ jsxs(Form, {
				action: "/admin/analytics",
				method: "get",
				className: "mt-6 grid gap-4 rounded-xl border bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid gap-1.5 text-sm font-medium text-slate-700",
						children: [
							/* @__PURE__ */ jsx("span", { children: "Period" }),
							/* @__PURE__ */ jsx("input", {
								type: "hidden",
								name: "preset",
								value: preset
							}),
							/* @__PURE__ */ jsxs(Select, {
								value: preset,
								onValueChange: setPreset,
								children: [/* @__PURE__ */ jsx(SelectTrigger, {
									"aria-label": "Period",
									children: /* @__PURE__ */ jsx(SelectValue, {})
								}), /* @__PURE__ */ jsxs(SelectContent, { children: [
									/* @__PURE__ */ jsx(SelectItem, {
										value: "today",
										children: "Today"
									}),
									/* @__PURE__ */ jsx(SelectItem, {
										value: "7d",
										children: "Last 7 days"
									}),
									/* @__PURE__ */ jsx(SelectItem, {
										value: "30d",
										children: "Last 30 days"
									}),
									/* @__PURE__ */ jsx(SelectItem, {
										value: "90d",
										children: "Last 90 days"
									}),
									/* @__PURE__ */ jsx(SelectItem, {
										value: "custom",
										children: "Custom range"
									})
								] })]
							})
						]
					}),
					/* @__PURE__ */ jsx(DateField, {
						label: "Start date",
						name: "start",
						value: start,
						disabled: { after: end },
						onChange: (date) => {
							setStart(date);
							if (date > end) setEnd(date);
							setPreset("custom");
						}
					}),
					/* @__PURE__ */ jsx(DateField, {
						label: "End date",
						name: "end",
						value: end,
						disabled: { before: start },
						onChange: (date) => {
							setEnd(date);
							if (date < start) setStart(date);
							setPreset("custom");
						}
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "submit",
						children: "Apply"
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				"aria-label": "Key performance indicators",
				className: "mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Successful operations",
						value: number.format(report.kpis.successful_operations),
						note: "Verified server completions",
						icon: ShieldCheck
					}),
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Failed operations",
						value: number.format(report.kpis.failed_operations),
						note: "Verified server processing failures",
						icon: CircleAlert
					}),
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Measured downloads",
						value: number.format(report.kpis.downloads),
						note: "First authorized response delivery per operation",
						icon: Download
					}),
					/* @__PURE__ */ jsx(MetricCard, {
						label: "Success rate",
						value: report.kpis.success_rate === null ? "Unavailable" : `${report.kpis.success_rate}%`,
						note: "Successes ÷ completed successes and failures",
						icon: Gauge
					})
				]
			}),
			!hasActivity && /* @__PURE__ */ jsxs("div", {
				className: "mt-6 rounded-xl border border-dashed bg-white p-8 text-center",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "font-semibold text-brand-heading",
					children: "No server operation activity in this period"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-2 text-sm text-slate-600",
					children: "This is different from metrics whose measurement is not configured."
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-6 xl:grid-cols-2",
				children: [/* @__PURE__ */ jsxs("section", {
					"aria-labelledby": "trend-heading",
					className: "rounded-xl border bg-white p-5",
					children: [
						/* @__PURE__ */ jsx("h2", {
							id: "trend-heading",
							className: "font-semibold text-brand-heading",
							children: "Operation trend"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm text-slate-600",
							children: "Daily verified successes and failures."
						}),
						/* @__PURE__ */ jsx("div", {
							className: "mt-5 max-h-80 space-y-2 overflow-y-auto",
							role: "img",
							"aria-label": "Daily operation outcomes; exact values are listed beside each bar",
							children: report.trend.map((day) => /* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-[6.5rem_minmax(0,1fr)_4rem] items-center gap-3 text-xs",
								children: [
									/* @__PURE__ */ jsx("span", {
										className: "tabular-nums text-slate-600",
										children: day.date
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex h-3 overflow-hidden rounded-full bg-slate-100",
										children: [/* @__PURE__ */ jsx("span", {
											className: "bg-emerald-600",
											style: { width: `${day.succeeded / maxTrend * 100}%` }
										}), /* @__PURE__ */ jsx("span", {
											className: "bg-rose-600",
											style: { width: `${day.failed / maxTrend * 100}%` }
										})]
									}),
									/* @__PURE__ */ jsxs("span", {
										className: "text-right tabular-nums text-slate-600",
										children: [
											day.succeeded,
											" / ",
											day.failed
										]
									})
								]
							}, day.date))
						})
					]
				}), /* @__PURE__ */ jsxs("section", {
					"aria-labelledby": "category-heading",
					className: "rounded-xl border bg-white p-5",
					children: [
						/* @__PURE__ */ jsx("h2", {
							id: "category-heading",
							className: "font-semibold text-brand-heading",
							children: "Category breakdown"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm text-slate-600",
							children: "Canonical ToolRegistry categories with measured operations."
						}),
						/* @__PURE__ */ jsx("div", {
							className: "mt-5 space-y-3",
							children: report.categories.length ? report.categories.map((category) => /* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between gap-4 border-b pb-3 last:border-0",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-sm font-medium text-slate-700",
									children: category.name
								}), /* @__PURE__ */ jsx("span", {
									className: "tabular-nums text-sm font-semibold text-brand-strong",
									children: number.format(category.operations)
								})]
							}, category.key)) : /* @__PURE__ */ jsx("p", {
								className: "text-sm text-slate-500",
								children: "No measured category activity."
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				"aria-labelledby": "tools-heading",
				className: "mt-6 overflow-hidden rounded-xl border bg-white",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "p-5",
					children: [/* @__PURE__ */ jsx("h2", {
						id: "tools-heading",
						className: "font-semibold text-brand-heading",
						children: "Tool performance"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-1 text-sm text-slate-600",
						children: "Ordered by measured server operations; ties use tool name."
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ jsxs("table", {
						className: "w-full min-w-[46rem] text-left text-sm",
						children: [/* @__PURE__ */ jsx("thead", {
							className: "border-y bg-slate-50 text-xs uppercase tracking-wide text-slate-500",
							children: /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsx("th", {
									className: "px-5 py-3",
									children: "Tool"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-4 py-3",
									children: "Category"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-4 py-3 text-right",
									children: "Starts"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-4 py-3 text-right",
									children: "Succeeded"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-4 py-3 text-right",
									children: "Failed"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-4 py-3 text-right",
									children: "Success rate"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "px-5 py-3 text-right",
									children: "Downloads"
								})
							] })
						}), /* @__PURE__ */ jsx("tbody", {
							className: "divide-y",
							children: report.tools.map((tool) => /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsx("th", {
									scope: "row",
									className: "px-5 py-3 font-medium text-brand-strong",
									children: tool.name
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 text-slate-600",
									children: tool.category
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 text-right tabular-nums",
									children: tool.starts
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 text-right tabular-nums",
									children: tool.successes
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 text-right tabular-nums",
									children: tool.failures
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-4 py-3 text-right tabular-nums",
									children: tool.success_rate === null ? "—" : `${tool.success_rate}%`
								}),
								/* @__PURE__ */ jsx("td", {
									className: "px-5 py-3 text-right tabular-nums",
									children: tool.downloads
								})
							] }, tool.key))
						})]
					})
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 grid gap-6 xl:grid-cols-2",
				children: [/* @__PURE__ */ jsxs("section", {
					className: "rounded-xl border bg-white p-5",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "font-semibold text-brand-heading",
						children: "Operational health"
					}), /* @__PURE__ */ jsxs("dl", {
						className: "mt-4 grid gap-3 text-sm",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex justify-between gap-4",
								children: [/* @__PURE__ */ jsx("dt", {
									className: "text-slate-600",
									children: "Average processing duration"
								}), /* @__PURE__ */ jsx("dd", {
									className: "font-semibold tabular-nums",
									children: report.operational_health.average_duration_ms === null ? "No measured duration" : `${number.format(report.operational_health.average_duration_ms)} ms`
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex justify-between gap-4",
								children: [/* @__PURE__ */ jsx("dt", {
									className: "text-slate-600",
									children: "Processing over 15 minutes"
								}), /* @__PURE__ */ jsx("dd", {
									className: "font-semibold tabular-nums",
									children: report.operational_health.stale_processing
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex justify-between gap-4",
								children: [/* @__PURE__ */ jsx("dt", {
									className: "text-slate-600",
									children: "Cleanup"
								}), /* @__PURE__ */ jsx("dd", {
									className: "text-right font-medium text-amber-700",
									children: "Unavailable"
								})]
							})
						]
					})]
				}), /* @__PURE__ */ jsxs("section", {
					className: "rounded-xl border bg-white p-5",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "font-semibold text-brand-heading",
						children: "Unavailable measurements"
					}), /* @__PURE__ */ jsx("ul", {
						className: "mt-4 space-y-2 text-sm text-slate-600",
						children: Object.entries(report.availability).map(([key, value]) => /* @__PURE__ */ jsxs("li", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ jsx(CircleAlert, {
								"aria-hidden": "true",
								size: 17,
								className: "mt-0.5 shrink-0 text-amber-600"
							}), /* @__PURE__ */ jsxs("span", { children: [
								/* @__PURE__ */ jsx("span", {
									className: "font-medium text-slate-800",
									children: key.replaceAll("_", " ")
								}),
								" — ",
								value
							] })]
						}, key))
					})]
				})]
			})
		]
	});
}
export { Analytics as default };
