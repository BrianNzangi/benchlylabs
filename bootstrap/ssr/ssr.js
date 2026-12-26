import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-VvLG5lS7.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-BkqscfYc.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-Djtkr5Ra.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-DKq8WKLc.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-X2Oi-BIH.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-rY5ISjhP.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-DHZ8O-tc.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-D-X3NLK6.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-C-obNxxr.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-BEHzFI3F.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-CabOAJY-.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-BTIh8tOr.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-BSz7Qmkm.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-Ce0QZY5L.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-rsRBPA7W.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-D6Tek3Wc.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-mD7fGHeS.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-D4U8K2T-.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-BBF8h0Uu.js"),
	"./pages/contact.tsx": () => import("./assets/contact-BlFivZSN.js"),
	"./pages/content/article.tsx": () => import("./assets/article-shFm9fmC.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-BYbJn9Ej.js"),
	"./pages/content/category.tsx": () => import("./assets/category-CojXaSBD.js"),
	"./pages/content/page.tsx": () => import("./assets/page-CZP1AUDx.js"),
	"./pages/error.tsx": () => import("./assets/error-BJ9wHwnF.js"),
	"./pages/home.tsx": () => import("./assets/home-C9bzSdWz.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-CcM65rAE.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-DwMVeNs6.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-C45-tvTO.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-CInm2NtI.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-7zqw65ws.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-DFTzz42v.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-5AuiOo9J.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-D0nQhBoH.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-CpSV6hmX.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-BsvPeswr.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-CqARVhym.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-CplaDmp_.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-BJBsF2Fd.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-qi-CMJTB.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-CMKupk0H.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-CyILVn4l.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-BOSvbuPl.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-CdkMI3V1.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-ChHlxAgx.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-C8GJhfa0.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-yUCT6e8C.js")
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
