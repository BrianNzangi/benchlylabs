import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-Ca_GVSY4.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-CS3i4u2v.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-BJ3g4kAY.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-BIHzO2sZ.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-DioFbLSz.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-BA-ubpcA.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-BAHFjwEv.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-Ds_Q75Fr.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-DuXhkgwC.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-D23zTdJZ.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-Zs7q_ut5.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-BmG2KhEE.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-DmjY7DBG.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-xMxX_9u_.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-D2g14Ow2.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-CDzJwN0Q.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-Bj_44iDj.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-DkVbu94i.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-BbsdD2Qz.js"),
	"./pages/contact.tsx": () => import("./assets/contact-l9M0WZmP.js"),
	"./pages/content/article.tsx": () => import("./assets/article-kmCEY4fv.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-DQsQobBL.js"),
	"./pages/content/category.tsx": () => import("./assets/category-CCkYVfLn.js"),
	"./pages/content/page.tsx": () => import("./assets/page-CjljR3fQ.js"),
	"./pages/error.tsx": () => import("./assets/error-BT-rFvMm.js"),
	"./pages/home.tsx": () => import("./assets/home-DBa6C-Fe.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-BMLWiCnt.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-BcOtj3oX.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-Cd8aGVvA.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-C4pvOmXF.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-CE8l8aD0.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-Dos9BGEL.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-CQYau0If.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-BwYiYXdy.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-CqL11TMp.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-BFWKTak2.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-DfwlLFrW.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-BdX1gyv2.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-BZ_0AZCT.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-Bh2nn8mR.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-BdeaPiq4.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-7uV3gQQA.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-DNqBfMtq.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-Diui_FlK.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-Ek_D7dZG.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-B17KFOmY.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-DwmjNwes.js")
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
