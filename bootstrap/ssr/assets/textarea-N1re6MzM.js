import { forwardRef } from "react";
import { In as cn } from "./theme-toggle-BktovN-m.js";
import { jsx } from "react/jsx-runtime";
// resources/js/components/ui/textarea.tsx
var Textarea = forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("textarea", {
	ref,
	className: cn("min-h-24 w-full resize-y rounded-lg border bg-white px-3 py-2 text-sm text-brand-strong shadow-xs outline-none placeholder:text-slate-400 focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/20 disabled:cursor-not-allowed disabled:opacity-50", className),
	...props
}));
Textarea.displayName = "Textarea";
export { Textarea as t };
