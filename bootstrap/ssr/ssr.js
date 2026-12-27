import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-nnqWAjaN.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-D_EMpGq4.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-DPb-nb3_.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-C32Ts7ac.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-G-DBBY2k.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-BvKITGpZ.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-CcmeoaVv.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-DLwLhz1_.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-ZcvktnBk.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-8j0BxasK.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-DfNWE9mo.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-Dhr7o9jJ.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-8NSOtBOC.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-BpzJUzPG.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-SIU8g9T_.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-CYK_cOzE.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-CSLUT8bu.js"),
	"./pages/admin/tools/edit.tsx": () => import("./assets/edit-BCltWTYm.js"),
	"./pages/admin/tools/index.tsx": () => import("./assets/tools-C36obRG8.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-D5nnx_Aw.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-C-xhf06E.js"),
	"./pages/contact.tsx": () => import("./assets/contact-DfcRd6nl.js"),
	"./pages/content/article.tsx": () => import("./assets/article-CREGOc1y.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-Dv88URr6.js"),
	"./pages/content/category.tsx": () => import("./assets/category-l80FyHcE.js"),
	"./pages/content/page.tsx": () => import("./assets/page-SOL0JsK4.js"),
	"./pages/error.tsx": () => import("./assets/error-CqQ9qAbz.js"),
	"./pages/home.tsx": () => import("./assets/home-BfQ7wY4T.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-DzST7R5G.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-CXv6S2KG.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-B_RbcGJf.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-DGe6ahAp.js"),
	"./pages/tools/pdf/apps.tsx": () => import("./assets/apps-BdjmS9Ik.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-UdDmWfAF.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-CgVdho-E.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-DFFKKpYL.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-BGoHcGHX.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-Cst2NX_q.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-Cd_IgLrz.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-CywxVD-C.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-DOn8ihPD.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers--Cb9TaMi.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-unS6tMhw.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-D1DDk5fe.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-CxS1N7KZ.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-DWlE1A9Z.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-zPDcO3yN.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-aVrT9rwd.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-B7gkKQSL.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-DYRB-OKy.js")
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
