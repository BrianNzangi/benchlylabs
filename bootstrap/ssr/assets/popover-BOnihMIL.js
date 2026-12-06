import { In as cn } from "./theme-toggle-BktovN-m.js";
import { jsx } from "react/jsx-runtime";
import * as PopoverPrimitive from "@radix-ui/react-popover";
// resources/js/components/ui/popover.tsx
var Popover = PopoverPrimitive.Root;
var PopoverTrigger = PopoverPrimitive.Trigger;
function PopoverContent({ className, align = "start", sideOffset = 6, ...props }) {
	return /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsx(PopoverPrimitive.Content, {
		align,
		sideOffset,
		className: cn("z-50 rounded-xl border bg-white text-brand-strong shadow-lg outline-none", className),
		...props
	}) });
}
export { PopoverContent as n, PopoverTrigger as r, Popover as t };
