import { i as SelectItem, n as SelectContent, o as SelectTrigger, s as SelectValue, t as Select } from "./select-CBFILR8-.js";
import { In as cn } from "./theme-toggle-BktovN-m.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/tools/tool-settings.tsx
function ToolSettingsSection({ title, description, className, children }) {
	return /* @__PURE__ */ jsxs("section", {
		className: cn("rounded-xl border bg-white p-4 sm:p-5", className),
		children: [
			/* @__PURE__ */ jsx("h2", {
				className: "font-semibold text-brand-heading",
				children: title
			}),
			description && /* @__PURE__ */ jsx("p", {
				className: "mt-1 text-sm leading-6 text-slate-500",
				children: description
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-3",
				children
			})
		]
	});
}
function ToolOptionCards({ label, name, value, options, onChange, columns = 3, disabled = false, hideLabel = false }) {
	const grid = {
		1: "grid-cols-1",
		2: "grid-cols-2",
		3: "grid-cols-3",
		4: "grid-cols-2 sm:grid-cols-4"
	}[columns];
	return /* @__PURE__ */ jsxs("fieldset", {
		disabled,
		className: "min-w-0",
		children: [/* @__PURE__ */ jsx("legend", {
			className: hideLabel ? "sr-only" : "font-medium text-slate-800",
			children: label
		}), /* @__PURE__ */ jsx("div", {
			className: cn("mt-2 grid gap-2", grid),
			children: options.map((option) => {
				const active = option.value === value;
				return /* @__PURE__ */ jsxs("label", {
					"aria-label": option.ariaLabel,
					className: cn("relative flex cursor-pointer flex-col rounded-lg border p-3 text-sm transition-colors", "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-secondary", active ? "border-brand-secondary bg-brand-soft text-brand-ink" : "bg-white hover:border-slate-300", option.disabled && "cursor-not-allowed opacity-50"),
					children: [
						/* @__PURE__ */ jsx("input", {
							type: "radio",
							name,
							value: option.value,
							checked: active,
							disabled: option.disabled,
							onChange: () => onChange(option.value),
							className: "sr-only"
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "flex items-center gap-1.5 font-semibold",
							children: [option.icon, option.label]
						}),
						option.description && /* @__PURE__ */ jsx("span", {
							className: "mt-1 text-slate-500",
							children: option.description
						})
					]
				}, option.value);
			})
		})]
	});
}
function ToolField({ label, htmlFor, help, className, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className,
		children: [
			/* @__PURE__ */ jsx("label", {
				htmlFor,
				className: "font-medium text-slate-800",
				children: label
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-2",
				children
			}),
			help && /* @__PURE__ */ jsx("p", {
				className: "mt-1 text-sm text-slate-500",
				children: help
			})
		]
	});
}
function ToolSelectField({ label, id, value, onValueChange, options, help, disabled = false, className }) {
	return /* @__PURE__ */ jsx(ToolField, {
		label,
		htmlFor: id,
		help,
		className,
		children: /* @__PURE__ */ jsxs(Select, {
			value,
			onValueChange,
			disabled,
			children: [/* @__PURE__ */ jsx(SelectTrigger, {
				id,
				"aria-label": label,
				children: /* @__PURE__ */ jsx(SelectValue, {})
			}), /* @__PURE__ */ jsx(SelectContent, { children: options.map((option) => /* @__PURE__ */ jsx(SelectItem, {
				value: option.value,
				children: option.label
			}, option.value)) })]
		})
	});
}
var noticeTones = {
	brand: "border-brand-secondary/30 bg-brand-soft text-brand-ink",
	emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
	amber: "border-amber-200 bg-amber-50 text-amber-800",
	red: "border-red-200 bg-red-50 text-red-700"
};
function ToolInlineNotice({ tone = "brand", icon, children, className }) {
	return /* @__PURE__ */ jsxs("div", {
		role: tone === "red" ? "alert" : void 0,
		className: cn("flex gap-3 rounded-lg border p-4 text-sm leading-6", noticeTones[tone], className),
		children: [icon && /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: "shrink-0",
			children: icon
		}), /* @__PURE__ */ jsx("div", {
			className: "min-w-0",
			children
		})]
	});
}
var summaryTones = {
	brand: "bg-brand-soft text-brand-ink",
	amber: "bg-amber-50 text-amber-800",
	red: "bg-red-50 text-red-700"
};
function ToolSummaryLine({ tone = "brand", children }) {
	return /* @__PURE__ */ jsx("p", {
		role: "status",
		"aria-live": "polite",
		className: cn("rounded-lg p-3 text-sm font-medium", summaryTones[tone]),
		children
	});
}
export { ToolSettingsSection as a, ToolSelectField as i, ToolInlineNotice as n, ToolSummaryLine as o, ToolOptionCards as r, ToolField as t };
