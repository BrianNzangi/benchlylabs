import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-DIM_FfHb.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-DpdghMQC.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-oHnIwK6F.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-C_0uYz91.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-CInmp7ay.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-MaH0wxr4.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-DS9gXyjb.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-CfHPjFdF.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-BNuIZ8Lp.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-ewtHunSj.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-bM4QE7DK.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-D4LW5mm_.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-e_dnBaTQ.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-CcJMk4_G.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-BjYIR2Zb.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-HsP_L6qU.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-B_clW3Fj.js"),
	"./pages/admin/tools/edit.tsx": () => import("./assets/edit-DD1Iw7ov.js"),
	"./pages/admin/tools/index.tsx": () => import("./assets/tools-KJNb9byG.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-DBhgJk11.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-Hpe0E5gh.js"),
	"./pages/contact.tsx": () => import("./assets/contact-CdCTFwft.js"),
	"./pages/content/article.tsx": () => import("./assets/article-BGC23pqd.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-DO3vmyeJ.js"),
	"./pages/content/category.tsx": () => import("./assets/category-CKCfRmTP.js"),
	"./pages/content/page.tsx": () => import("./assets/page-_icM2Rq1.js"),
	"./pages/error.tsx": () => import("./assets/error-NX8IL_4b.js"),
	"./pages/home.tsx": () => import("./assets/home-C35b0rNX.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-BGHZ1NcL.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-B-UT5aVu.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-DcB3MAIs.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-45_NsFJQ.js"),
	"./pages/tools/pdf/apps.tsx": () => import("./assets/apps-DBfu315_.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-CU4yabrL.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-O1ANSlou.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-HKIx5AfE.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-DbZKw_4O.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-CdQM1Uyh.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-R4oMvcrh.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-DssEaVBs.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-D6lhWYFm.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-DTnwHr5j.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-CYCXPlmr.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-C557jG5o.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-T18KgCAR.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-BLzFrqTM.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-kfYZ7LsX.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-D7e0pqHC.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-DHtCqZKD.js"),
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
