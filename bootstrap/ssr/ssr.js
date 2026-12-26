import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-CwMuYYvO.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-DPOm5nQ5.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-Bzye5l3F.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-Dbax0a3O.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-DMWNXBcz.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-BI7XlK50.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-bvPpyEdM.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-Wyzb97In.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-CD9lWgPU.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-CEdvoNT0.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-CcTlGyLW.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-CdVEXRbh.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-Udq-jwJV.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-C7vYtQmQ.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-CbsnU2wh.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-DecA1kwP.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-du_VMpfY.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-Dpn8ub3_.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-CuJ0canp.js"),
	"./pages/contact.tsx": () => import("./assets/contact-DZUEFPny.js"),
	"./pages/content/article.tsx": () => import("./assets/article-DFT1kboY.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-DlmT8bbe.js"),
	"./pages/content/category.tsx": () => import("./assets/category-BMR9GJhw.js"),
	"./pages/content/page.tsx": () => import("./assets/page-EEFOINcl.js"),
	"./pages/error.tsx": () => import("./assets/error-BV2M-aoW.js"),
	"./pages/home.tsx": () => import("./assets/home-BElIpW69.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-BVFCqEY4.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-CedE_47t.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-XcOjwK0J.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-mTnEKvW4.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-DdWUUEAq.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-BwVn9930.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages--3V8aALd.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-JLP6tCxj.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-BgBRyO-p.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-evbzUNUf.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-3Ptu9rfI.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-B7XcSCO4.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-DG1EftIC.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-C8eVbmzE.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-tTQyVVw1.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-DKYCdqwt.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-gq2CLnnw.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-BwVZMsqD.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-D1jV9nDo.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-DAAGh3xj.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-BPSrto_F.js")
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
