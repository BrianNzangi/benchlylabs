import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-CcjDQZ7z.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-Bg_3X4Zm.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-6HzAuSoY.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-BWioB-s5.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-CnQC-CX2.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-CKshkuVM.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-upwlcL3X.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-B9PiC4-h.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-BFeuLVBn.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-B_iqjEva.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-CczY8l47.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-Df6zs3C_.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-B5XgwkiO.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-b4UOMear.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-xsO3iwwJ.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-Z_USoJpP.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-BaRHeWqu.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-BnNwgT8p.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-CAuL3erA.js"),
	"./pages/contact.tsx": () => import("./assets/contact-_Y6krG1L.js"),
	"./pages/content/article.tsx": () => import("./assets/article-CKdYG3ZW.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-BFqD6Tov.js"),
	"./pages/content/category.tsx": () => import("./assets/category-BCjEy6KU.js"),
	"./pages/content/page.tsx": () => import("./assets/page-CdG2las6.js"),
	"./pages/error.tsx": () => import("./assets/error-BdkBsk76.js"),
	"./pages/home.tsx": () => import("./assets/home-C00yoX57.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-DQ81agV1.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-sw3VZgSX.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-BG_ECwXR.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-C7F1RSbV.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-BdAcYhWJ.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-Cb-OIN7C.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-CBbea-MZ.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-BQlfpV1E.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-B4pAyR5a.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-CXaqC6VG.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-CUG5lypE.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-Dj0dpPbg.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-B_JMEKYi.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-DUY3R6Mn.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-BmjJot7i.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-BttevcXv.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-oROTOYaI.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-BZlWCCOB.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-VvIecFXM.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-BZ5zNLYb.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-l51j05UL.js")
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
