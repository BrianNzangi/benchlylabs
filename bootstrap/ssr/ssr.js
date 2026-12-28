import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-CNkry9mE.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-BvECIb2G.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-BZ8AqAhI.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-BPbHRPX4.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-D5-m9VQP.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-BTUm_VBs.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-BL5uStDE.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-CfHPjFdF.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-BNuIZ8Lp.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-De0mrA8Z.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-BYqlgd5Q.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-CDCmRXTF.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-e_dnBaTQ.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-8sfgRJXx.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-DlRTRYHO.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-HsP_L6qU.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-B_clW3Fj.js"),
	"./pages/admin/tools/edit.tsx": () => import("./assets/edit-DD1Iw7ov.js"),
	"./pages/admin/tools/index.tsx": () => import("./assets/tools-DQTzozUw.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-LqVZlqjX.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-B2llLBHN.js"),
	"./pages/contact.tsx": () => import("./assets/contact-BOSK_dUe.js"),
	"./pages/content/article.tsx": () => import("./assets/article-BGC23pqd.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-BY2efuSZ.js"),
	"./pages/content/category.tsx": () => import("./assets/category-CKCfRmTP.js"),
	"./pages/content/page.tsx": () => import("./assets/page-_icM2Rq1.js"),
	"./pages/error.tsx": () => import("./assets/error-Buwxw7gT.js"),
	"./pages/home.tsx": () => import("./assets/home-b7EOwjlE.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-BcidgcTL.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-CijaOs8-.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-DP2LPdOJ.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-DsH_Ze81.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-VXvDQfpe.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-B0toIjl5.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-CAmSWY1b.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-BLJ8wbJ4.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-aQ2y0wLV.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-duc5Ig1O.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-Bms6W1Hi.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-BR81J2sm.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-Bfkbj9nx.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-4T4WHcsK.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-VFPkkeW7.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-BxlSFU5O.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-ZZNAP5jQ.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-dViS1MZ1.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-D89WVFed.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-BeWmgNAT.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-CB2MeY7w.js"),
	"./pages/tools/workspace/apps.tsx": () => import("./assets/apps-oBjP03hI.js")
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
