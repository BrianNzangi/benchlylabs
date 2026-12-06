import { t as ContentEditor } from "./content-editor-Cl1WS5pR.js";
import { jsx } from "react/jsx-runtime";
// resources/js/pages/admin/content/page-form.tsx
function PageForm({ admin, page, mode }) {
	return /* @__PURE__ */ jsx(ContentEditor, {
		admin,
		mode,
		kind: "page",
		record: page
	}, `${mode}-${page?.id ?? "new"}-${page?.status ?? ""}-${page?.updated_at ?? ""}`);
}
export { PageForm as default };
