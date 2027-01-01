import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-4DEIpWnd.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-qmiCmLtI.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-Dt_BJ333.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-D6g9GqK_.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-iswuNf31.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-DXYM49Ll.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-D6NRdL-P.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-DdFmL_Km.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-CddbvBng.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-bGubm2Iq.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-B19VMg0R.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-W6Jg8ELf.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-Dt9geBuW.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-BYEAr4XE.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-u8s7Qfp9.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-DKl6w3oI.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-BykUyyqc.js"),
	"./pages/admin/tools/edit.tsx": () => import("./assets/edit-Bp0Iro4q.js"),
	"./pages/admin/tools/index.tsx": () => import("./assets/tools-Ck1F45jE.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-xOX-w_oX.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-DhszJ6W6.js"),
	"./pages/contact.tsx": () => import("./assets/contact-B5V-og8D.js"),
	"./pages/content/article.tsx": () => import("./assets/article-BUcCuqPA.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-Bqo43BXM.js"),
	"./pages/content/category.tsx": () => import("./assets/category-C8kfQ0dv.js"),
	"./pages/content/page.tsx": () => import("./assets/page-D70Kb66d.js"),
	"./pages/error.tsx": () => import("./assets/error-DZA_3HBg.js"),
	"./pages/home.tsx": () => import("./assets/home-C87nKONR.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-BA8erbQk.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-BT2SBBy3.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-DLklBMNJ.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-BnGgkJXH.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-CWuKkuvw.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-CN-G-ioe.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-B4EyH532.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-BlAl7Ks3.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-DGdmjIRx.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-B16Bdo4i.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-B6oeS288.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-D1dmU2ql.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-Bul6iOjN.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-gqTulW_c.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-DapXrhj7.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-BZzpJAhP.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-C61CFhrJ.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-Dcs93LPT.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-D1LyK1By.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-C-5ditwg.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-BjS2aM01.js"),
	"./pages/tools/workspace/apps.tsx": () => import("./assets/apps-BDoz0qiL.js")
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
