import { t as ContentEditor } from "./content-editor-Cl1WS5pR.js";
import { jsx } from "react/jsx-runtime";
// resources/js/pages/admin/content/article-form.tsx
function ArticleForm({ admin, article, categories, mode }) {
	return /* @__PURE__ */ jsx(ContentEditor, {
		admin,
		mode,
		kind: "article",
		record: article,
		categories
	}, `${mode}-${article?.id ?? "new"}-${article?.status ?? ""}-${article?.updated_at ?? ""}`);
}
export { ArticleForm as default };
