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
	"./pages/content/blog.tsx": () => import("./assets/blog-BY2efuSZ.js"),
	"./pages/content/category.tsx": () => import("./assets/category-CKCfRmTP.js"),
	"./pages/content/page.tsx": () => import("./assets/page-_icM2Rq1.js"),
	"./pages/error.tsx": () => import("./assets/error-Buwxw7gT.js"),
	"./pages/home.tsx": () => import("./assets/home-b7EOwjlE.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-BcidgcTL.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-dEX-zH1k.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-BVIHHEqu.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-CHsbSKDJ.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-CcMm4poe.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-CiMU_7Rt.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-Dx9pr_Cp.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-DThaMpBo.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-CLIiFxkV.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-DgtlFfgF.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-Ddi6V9qP.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-DGxyOBYk.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-CnRourmp.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-C1nUpbA9.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-DgC5gwQT.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-B7Wn7Mlx.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-B4vv2uNK.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-BSIvu2SB.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-DUq-AD5J.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-CF07PuGj.js"),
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
