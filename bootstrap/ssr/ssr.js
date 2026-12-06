import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import { renderToString } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
// resources/js/ssr.tsx
var pages = /* #__PURE__ */ Object.assign({
	"./pages/admin/ads/form.tsx": () => import("./assets/form-QQg8QlNU.js"),
	"./pages/admin/ads/index.tsx": () => import("./assets/ads-DQSRmw2Q.js"),
	"./pages/admin/ads/settings.tsx": () => import("./assets/settings-CLZHQeA2.js"),
	"./pages/admin/ai-visibility.tsx": () => import("./assets/ai-visibility-CC9B1Qyt.js"),
	"./pages/admin/analytics.tsx": () => import("./assets/analytics-Dw1gAPrI.js"),
	"./pages/admin/content/article-form.tsx": () => import("./assets/article-form-D9qAaEsR.js"),
	"./pages/admin/content/articles.tsx": () => import("./assets/articles-5unK-z3J.js"),
	"./pages/admin/content/categories.tsx": () => import("./assets/categories-DAAOmAg8.js"),
	"./pages/admin/content/category-form.tsx": () => import("./assets/category-form-Cnso5ZSx.js"),
	"./pages/admin/content/page-form.tsx": () => import("./assets/page-form-DRVeopPe.js"),
	"./pages/admin/content/pages.tsx": () => import("./assets/pages-Ckfpy-oU.js"),
	"./pages/admin/feedback/index.tsx": () => import("./assets/feedback-Sm7u9MRq.js"),
	"./pages/admin/login.tsx": () => import("./assets/login-Cig8MemD.js"),
	"./pages/admin/messages/index.tsx": () => import("./assets/messages-Q6Udst3m.js"),
	"./pages/admin/messages/show.tsx": () => import("./assets/show-DEmTvUCV.js"),
	"./pages/admin/overview.tsx": () => import("./assets/overview-D6eSaog5.js"),
	"./pages/admin/users/index.tsx": () => import("./assets/users-Dq4TNmiV.js"),
	"./pages/admin/users/show.tsx": () => import("./assets/show-oVXGGrM0.js"),
	"./pages/contact.tsx": () => import("./assets/contact-BvVuhmfr.js"),
	"./pages/content/article.tsx": () => import("./assets/article-B0ppPZXk.js"),
	"./pages/content/blog.tsx": () => import("./assets/blog-CraZPDx3.js"),
	"./pages/content/category.tsx": () => import("./assets/category-D_1ZvjiH.js"),
	"./pages/content/page.tsx": () => import("./assets/page-nEIZ1GZS.js"),
	"./pages/error.tsx": () => import("./assets/error-hQ2Z5iOW.js"),
	"./pages/home.tsx": () => import("./assets/home-CDK_XXsR.js"),
	"./pages/tools/category.tsx": () => import("./assets/category-CycuEEOm.js"),
	"./pages/tools/pdf/compress.tsx": () => import("./assets/compress-BzBUI48k.js"),
	"./pages/tools/pdf/create.tsx": () => import("./assets/create-CKum0UIV.js"),
	"./pages/tools/pdf/delete-pages.tsx": () => import("./assets/delete-pages-CFNlj-gN.js"),
	"./pages/tools/pdf/extract-pages.tsx": () => import("./assets/extract-pages-BF3KS-40.js"),
	"./pages/tools/pdf/from-jpg.tsx": () => import("./assets/from-jpg-DKPR4xVs.js"),
	"./pages/tools/pdf/from-word.tsx": () => import("./assets/from-word-BaCqZln5.js"),
	"./pages/tools/pdf/merge.tsx": () => import("./assets/merge-CSi8x5Pm.js"),
	"./pages/tools/pdf/ocr.tsx": () => import("./assets/ocr-BzoEiFw-.js"),
	"./pages/tools/pdf/page-numbers.tsx": () => import("./assets/page-numbers-BPshCY3M.js"),
	"./pages/tools/pdf/protect.tsx": () => import("./assets/protect-CGX-mx4_.js"),
	"./pages/tools/pdf/rotate.tsx": () => import("./assets/rotate-BZ49mQoF.js"),
	"./pages/tools/pdf/split.tsx": () => import("./assets/split-BX_uZkTg.js"),
	"./pages/tools/pdf/to-jpg.tsx": () => import("./assets/to-jpg-DqL6_eyH.js"),
	"./pages/tools/pdf/to-word.tsx": () => import("./assets/to-word-BEwnXoLa.js"),
	"./pages/tools/pdf/unlock.tsx": () => import("./assets/unlock-DogHmEAI.js"),
	"./pages/tools/pdf/watermark.tsx": () => import("./assets/watermark-B54O8sfl.js"),
	"./pages/tools/show.tsx": () => import("./assets/show-Cyfp_Tqs.js")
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
