import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-BKVg4Ys2.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-FlAHIOoM.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-EJaPc69K.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-CHZewoMl.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-FXxBPky7.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-BqLFvodg.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-DU_N2Etx.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-DMLTQzkm.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-BteIxqyi.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-BZusWOXz.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-DKortGQl.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-8SRPTp2s.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-CaFcWppt.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-Dw9R0-yD.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-k5w2s6BF.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-DYOkPaWK.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-Di-vwWVA.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-qXVV96wd.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-CO_S_CuW.js"),
	"./pages/contact.tsx": () => import("./assets/contact-BFr7ezvA.js"),
	"./pages/content/article.tsx": () => import("./assets/article-CiNixOft.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-BKQcQA-P.js"),
	"./pages/content/category.tsx": () => import("./assets/category-3Xykq4R_.js"),
	"./pages/content/page.tsx": () => import("./assets/page-Bj7jNCux.js"),
	"./pages/error.tsx": () => import("./assets/error-Diy4i72o.js"),
	"./pages/home.tsx": () => import("./assets/home-DeaJPtHd.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-nYMFXyzq.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-apBtTAhu.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-DZ5ycaNM.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-DT7dbbEp.js"),
	"./pages/tools/pdf/apps.tsx": () => import("./assets/apps-H-ZU5l3T.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-yFzWI-un.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-bwEuDK6s.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-BiFWiDrg.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-BQNTCcoS.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-DHC75rm-.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-DTIfnpnk.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-7o0QyAXa.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-DXWEWejX.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-BwD751Sa.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-C8C-6Mqy.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-CLd9_H5G.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-ZTocSSWm.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-YJhk9Fsy.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-Cm39SYa9.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-Bvbz23Ps.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-DvNKSFKe.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-BTMjRWdF.js")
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
