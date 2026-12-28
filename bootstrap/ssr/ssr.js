import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-CsKapajX.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-D6xHW74P.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-Hx_SuA2t.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-gldwcgMS.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-Bco8TzGB.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-243loLRZ.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-oUrl2yRX.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-CfHPjFdF.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-BNuIZ8Lp.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-C1vCEc3X.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-DLX4rk36.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-DiJOVYNn.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-e_dnBaTQ.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-DEM7Umvg.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-D5de_jX_.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-HsP_L6qU.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-B_clW3Fj.js"),
	"./pages/admin/tools/edit.tsx": () => import("./assets/edit-DD1Iw7ov.js"),
	"./pages/admin/tools/index.tsx": () => import("./assets/tools-CrJhuMrJ.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-VcXFa7ch.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-C030KcQW.js"),
	"./pages/contact.tsx": () => import("./assets/contact-CAp2dXvs.js"),
	"./pages/content/article.tsx": () => import("./assets/article-BGC23pqd.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-DO3vmyeJ.js"),
	"./pages/content/category.tsx": () => import("./assets/category-CKCfRmTP.js"),
	"./pages/content/page.tsx": () => import("./assets/page-_icM2Rq1.js"),
	"./pages/error.tsx": () => import("./assets/error-NX8IL_4b.js"),
	"./pages/home.tsx": () => import("./assets/home-Dtx56StT.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-BGHZ1NcL.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-BQb2uTTy.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-BeyFMZQI.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-Dayb9mpX.js"),
	"./pages/tools/pdf/apps.tsx": () => import("./assets/apps-C4aZgkvC.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-hX5fgYri.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-Cuvntgf7.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-6PiG6tqb.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-DD2iijlZ.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-D7Ja1XQU.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-AmjOgk2T.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-Bbti6NbQ.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-DhxHAgHo.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-CeoPFf-Y.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-BzZqZcTW.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-BFVonJhz.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-BpYr2HqA.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-qR--M5oE.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-DT18SQjg.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-CbhuCWwe.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-DKt_Mnjv.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-BdEPdIeE.js")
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
