import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { forwardRef } from "react";
import { In as cn } from "./theme-toggle-BktovN-m.js";
import { jsx } from "react/jsx-runtime";
// resources/js/components/ui/button.tsx
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-50", {
	variants: {
		variant: {
			default: "bg-brand-secondary text-white hover:bg-brand-primary",
			outline: "border bg-white text-slate-700 hover:bg-slate-100",
			ghost: "text-slate-700 hover:bg-slate-100"
		},
		size: {
			default: "min-h-11 px-4 py-2",
			sm: "min-h-7 px-2.5 py-1 text-xs font-medium",
			icon: "size-9 p-0"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = forwardRef(({ className, variant, size, type = "button", asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ jsx(asChild ? Slot : "button", {
		ref,
		...asChild ? {} : { type },
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		...props
	});
});
Button.displayName = "Button";
export { buttonVariants as n, Button as t };
