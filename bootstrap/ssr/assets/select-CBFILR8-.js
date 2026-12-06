import { In as cn, O as ChevronUp, T as ChevronDown, x as Check } from "./theme-toggle-BktovN-m.js";
import { jsx, jsxs } from "react/jsx-runtime";
import * as SelectPrimitive from "@radix-ui/react-select";
// resources/js/components/ui/select.tsx
var Select = SelectPrimitive.Root;
var SelectGroup = SelectPrimitive.Group;
var SelectValue = SelectPrimitive.Value;
function SelectTrigger({ className, children, ...props }) {
	return /* @__PURE__ */ jsxs(SelectPrimitive.Trigger, {
		className: cn("flex min-h-11 w-full items-center justify-between gap-2 rounded-md border bg-white px-3 py-2 text-sm font-medium text-brand-strong shadow-xs outline-none focus:ring-2 focus:ring-brand-secondary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:truncate", className),
		...props,
		children: [children, /* @__PURE__ */ jsx(SelectPrimitive.Icon, {
			asChild: true,
			children: /* @__PURE__ */ jsx(ChevronDown, { className: "size-4 shrink-0 opacity-60" })
		})]
	});
}
function SelectContent({ className, children, position = "popper", ...props }) {
	return /* @__PURE__ */ jsx(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsxs(SelectPrimitive.Content, {
		position,
		className: cn("z-50 max-h-80 min-w-32 overflow-hidden rounded-md border bg-white text-brand-strong shadow-md data-[state=closed]:animate-out data-[state=open]:animate-in", position === "popper" && "w-(--radix-select-trigger-width)", className),
		...props,
		children: [
			/* @__PURE__ */ jsx(SelectPrimitive.ScrollUpButton, {
				className: "flex h-7 items-center justify-center",
				children: /* @__PURE__ */ jsx(ChevronUp, { className: "size-4" })
			}),
			/* @__PURE__ */ jsx(SelectPrimitive.Viewport, {
				className: "p-1",
				children
			}),
			/* @__PURE__ */ jsx(SelectPrimitive.ScrollDownButton, {
				className: "flex h-7 items-center justify-center",
				children: /* @__PURE__ */ jsx(ChevronDown, { className: "size-4" })
			})
		]
	}) });
}
function SelectLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx(SelectPrimitive.Label, {
		className: cn("px-2 py-1.5 text-xs font-semibold text-slate-500", className),
		...props
	});
}
function SelectItem({ className, children, ...props }) {
	return /* @__PURE__ */ jsxs(SelectPrimitive.Item, {
		className: cn("relative flex w-full cursor-default select-none items-center rounded-sm py-2 pr-8 pl-2 text-sm outline-none focus:bg-brand-soft focus:text-brand-ink data-disabled:pointer-events-none data-disabled:opacity-50", className),
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: "absolute right-2 flex size-4 items-center justify-center",
			children: /* @__PURE__ */ jsx(SelectPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx(Check, { className: "size-4" }) })
		}), /* @__PURE__ */ jsx(SelectPrimitive.ItemText, { children })]
	});
}
export { SelectLabel as a, SelectItem as i, SelectContent as n, SelectTrigger as o, SelectGroup as r, SelectValue as s, Select as t };
