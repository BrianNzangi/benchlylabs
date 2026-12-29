import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-AEP-aZyr.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-CEIYBKQg.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-DJFniZ0M.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-CAKPhUCr.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-C64jHjxy.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-D6HxENy2.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-M8YQLk4Z.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-Qe8KLDgu.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-CHxNItks.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-BYAd70Ws.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-rRzvbxe1.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-R0mK_Oz_.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-BkDQwIDZ.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-WzShUiAa.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-BXDO7XHR.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-DhyMLV2_.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-B0W3jSX3.js"),
	"./pages/admin/tools/edit.tsx": () => import("./assets/edit-BO6M7o3W.js"),
	"./pages/admin/tools/index.tsx": () => import("./assets/tools-BdFiMRSG.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-CdEoOcKv.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-C_9NLjEg.js"),
	"./pages/contact.tsx": () => import("./assets/contact-ByAuBW5l.js"),
	"./pages/content/article.tsx": () => import("./assets/article-DAw4tRva.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-CCgHGN7l.js"),
	"./pages/content/category.tsx": () => import("./assets/category-Vrkj4trJ.js"),
	"./pages/content/page.tsx": () => import("./assets/page-B90edhso.js"),
	"./pages/error.tsx": () => import("./assets/error-Be_x3yfo.js"),
	"./pages/home.tsx": () => import("./assets/home-DWXj9Zyd.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-CfjPcMLv.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-w7hmB7KL.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-Dfvfk-LH.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-CQhk_Oqm.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-DhOu4Fnc.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-Cg5Bg7GA.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-CSbdMuGa.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-CUvNCYUk.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-DgY2raUc.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-BAIvnjxv.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-BGwJ-e_b.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-BgP0iQT-.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-DRWZ7rsD.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-6TyHqXSq.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-CxbD0kmJ.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-C6muHalT.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-BvzQptrI.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-pQ7E7c_o.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-DdSZskjj.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-DQRmtEIx.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-CHzRmHs9.js"),
	"./pages/tools/workspace/apps.tsx": () => import("./assets/apps-gr9YEvJI.js")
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
