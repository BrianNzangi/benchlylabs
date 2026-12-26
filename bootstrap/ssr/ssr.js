import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-CtCD6wdY.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-BK1Yk9en.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-ChmZis3U.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-Ctjc_ygO.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-BblE4j4N.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-BHBoLWab.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-BmoY3SxJ.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-B9HCunxS.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-CQm_nYJv.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-BBw-O0AD.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-DuTX8TFy.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-DYUT4I_v.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-BpgJs5TJ.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-C_VCF6Bz.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-wVn0tm8z.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-BGGgfPOV.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-CjxT-XiH.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-CuwDDk7w.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-BAZwkJw6.js"),
	"./pages/contact.tsx": () => import("./assets/contact-D20GyE6T.js"),
	"./pages/content/article.tsx": () => import("./assets/article-DJ0GSUFS.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-C5MpzK_1.js"),
	"./pages/content/category.tsx": () => import("./assets/category-BW90-wp_.js"),
	"./pages/content/page.tsx": () => import("./assets/page-BAbFhomN.js"),
	"./pages/error.tsx": () => import("./assets/error-ZKd-j2FL.js"),
	"./pages/home.tsx": () => import("./assets/home-COgtw6kE.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-BLus01MR.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-BRbkWZ8w.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-BngO3Rk3.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-CTa2DnKA.js"),
	"./pages/tools/pdf/apps.tsx": () => import("./assets/apps-BHxSOhJI.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-RD7uXqQQ.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-CHADgk0m.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-DcuUR65z.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-DpZB68GN.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-Y2_4JBb9.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-BDD0xTTu.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-Bc162fgY.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-BoHfsVFw.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-CDkv1xC3.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-CjcJg2Cn.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-BWnkWP5Q.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-BCbcKoq0.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-BBACUlF5.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-Cp26e_xH.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-f5WwXtQu.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-ILZzFNhF.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-CEhGmKDG.js")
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
