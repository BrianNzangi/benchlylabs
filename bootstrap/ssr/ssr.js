import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-BO4HVk6-.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-p6wL9ewJ.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-DbhpJ97g.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-BF5R31H0.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-BPEc0jFI.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-CoxkOMmP.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-C-g3uTCJ.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-hILx0RTa.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form--qWJW2a-.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-CV_vKFTV.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-Bxvz-j3K.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-Bnkq3OZ-.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-Cluwee3r.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-B6kyLUit.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-BiVqwC1I.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-CfeyF8QJ.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-Cw9YaNIw.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-BHQ24TFm.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-zBYtVXXm.js"),
	"./pages/contact.tsx": () => import("./assets/contact-ZOX7ixqB.js"),
	"./pages/content/article.tsx": () => import("./assets/article-C_l8cl0u.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-C0uNv8VD.js"),
	"./pages/content/category.tsx": () => import("./assets/category-D-G3cM4q.js"),
	"./pages/content/page.tsx": () => import("./assets/page-DYmIDzQf.js"),
	"./pages/error.tsx": () => import("./assets/error-ClSZS1qZ.js"),
	"./pages/home.tsx": () => import("./assets/home-kw5K3eK9.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-D6zUyvGD.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-DCBs-iEt.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-RIYmLT5h.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-_vN3n666.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-Q0EJusvX.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-EaicSUgF.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-HC9qnJ1q.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-B7_wpocq.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-2vnLKnjX.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-DGQ0KbD5.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-BZaj9Wdj.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-Cwbi2Tlj.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-DdluARg0.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-B7JYWDUs.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-BP6pBH5W.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-Bq4XSKsd.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-CISHa4Cj.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-BFrZF1Wt.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-Dd16nzyQ.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-BD_PD4OH.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-j5-R5WHe.js")
});
createServer((page) => createInertiaApp({
	page,
	render: renderToString,
	title: (title) => title,
	resolve: async (name) => {
		return (await pages[`./pages/${name}.tsx`]()).default;
	},
	setup: ({ App, props }) => /* @__PURE__ */ jsx(App, { ...props })
}));
export {};
