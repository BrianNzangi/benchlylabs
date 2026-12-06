import { forwardRef } from "react";
import { In as cn } from "./theme-toggle-BktovN-m.js";
import { jsx } from "react/jsx-runtime";
// resources/js/components/ui/input.tsx
var Input = forwardRef(({ className, type = "text", ...props }, ref) => /* @__PURE__ */ jsx("input", {
	ref,
	type,
	className: cn("min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-brand-strong shadow-xs outline-none placeholder:text-slate-400 focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/20 disabled:cursor-not-allowed disabled:opacity-50", className),
	...props
}));
Input.displayName = "Input";
export { Input as t };
