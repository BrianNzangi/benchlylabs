import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-l-Q-fb11.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-CrxQ-gjI.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-CdxSrXte.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-D9Eku7tD.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-DV-h70aT.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-CjOzmiXz.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-EBi6hhN_.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-C1XWzcmy.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-DJh5RR7X.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-CDEAVZZf.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-dOkKsneK.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-D499KlXZ.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-CJWVV4P7.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-pkYWzP7w.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-DtW5KgGg.js"),
	"./pages/admin/opengraph.tsx": () => import("./assets/opengraph-BqbK2iPZ.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-2aQKHJfa.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-DVA3NYCZ.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-D0txgIHC.js"),
	"./pages/contact.tsx": () => import("./assets/contact-CUNiswXG.js"),
	"./pages/content/article.tsx": () => import("./assets/article-577V4VuZ.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-Bd3-cx8n.js"),
	"./pages/content/category.tsx": () => import("./assets/category-BpidyMom.js"),
	"./pages/content/page.tsx": () => import("./assets/page-CyONI0gH.js"),
	"./pages/error.tsx": () => import("./assets/error-ClE3ymH5.js"),
	"./pages/home.tsx": () => import("./assets/home-pd9Fe_Mb.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-6_tY0EGW.js"),
	"./pages/tools/documents/invoice-generator.tsx": () => import("./assets/invoice-generator-DlpCFGaQ.js"),
	"./pages/tools/documents/quotation-generator.tsx": () => import("./assets/quotation-generator-fOU2uCDi.js"),
	"./pages/tools/documents/receipt-generator.tsx": () => import("./assets/receipt-generator-CPDsdE1-.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-CTNPyNSI.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-DoyNOYff.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-BJNHXT-0.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-w0MrWADo.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-EL4zYoO5.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-BF0yDjzV.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-BPR7dcGz.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-CfjZ2EH3.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-CvYhymDK.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-N5Jpc8NY.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-CYCn2anJ.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-CqOMQhgQ.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-By7AIaMp.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-BBtPvLjD.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-Y-MWxdfK.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-DBt422Zv.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-CljVqgO3.js")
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
