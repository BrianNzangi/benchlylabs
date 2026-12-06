import { t as ToolCard } from "./tool-card-C9naKr7x.js";
import { jsx } from "react/jsx-runtime";
// resources/js/components/tools/tool-grid.tsx
function ToolGrid({ tools }) {
	return /* @__PURE__ */ jsx("div", {
		className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
		children: tools.map((tool) => /* @__PURE__ */ jsx(ToolCard, { tool }, tool.id))
	});
}
export { ToolGrid as t };
