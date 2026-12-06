import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { jsx } from "react/jsx-runtime";
// resources/js/lib/pdf-preview.ts
var pdfjsLoader = null;
var renderQueue = Promise.resolve();
var THUMBNAIL_WIDTH = 160;
async function loadPdfjs() {
	pdfjsLoader ??= Promise.all([import("pdfjs-dist"), import("./pdf.worker.min-CS5bl3lo.js")]).then(([pdfjs, worker]) => {
		pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
		return pdfjs;
	});
	return pdfjsLoader;
}
async function openPdfDocument(file) {
	const pdfjs = await loadPdfjs();
	const data = new Uint8Array(await file.arrayBuffer());
	const loadingTask = pdfjs.getDocument({ data });
	return {
		pdf: await loadingTask.promise,
		destroy: () => loadingTask.destroy()
	};
}
async function renderPage(pdf, pageNumber, width) {
	const page = await pdf.getPage(pageNumber);
	try {
		const unscaled = page.getViewport({ scale: 1 });
		const viewport = page.getViewport({ scale: width / unscaled.width });
		const outputScale = Math.min(window.devicePixelRatio || 1, 2);
		const canvas = window.document.createElement("canvas");
		canvas.width = Math.max(1, Math.floor(viewport.width * outputScale));
		canvas.height = Math.max(1, Math.floor(viewport.height * outputScale));
		await page.render({
			canvas,
			viewport,
			transform: outputScale === 1 ? void 0 : [
				outputScale,
				0,
				0,
				outputScale,
				0,
				0
			]
		}).promise;
		const thumbnail = canvas.toDataURL("image/jpeg", .72);
		canvas.width = 0;
		canvas.height = 0;
		return thumbnail;
	} finally {
		page.cleanup();
	}
}
function renderPdfPage(pdf, pageNumber, width = THUMBNAIL_WIDTH) {
	const task = renderQueue.then(() => renderPage(pdf, pageNumber, width));
	renderQueue = task.then(() => void 0, () => void 0);
	return task;
}
// resources/js/components/tools/pdf/pdf-preview-provider.tsx
var PdfPreviewContext = createContext(null);
function PdfPreviewProvider({ children }) {
	const cache = useRef(/* @__PURE__ */ new Map());
	useEffect(() => {
		const documents = cache.current;
		return () => {
			documents.forEach((promise) => {
				promise.then((document) => document.destroy()).catch(() => {});
			});
			documents.clear();
		};
	}, []);
	const getDocument = useCallback((file) => {
		const cached = cache.current.get(file);
		if (cached) return cached;
		const promise = openPdfDocument(file).catch((error) => {
			cache.current.delete(file);
			throw error;
		});
		cache.current.set(file, promise);
		return promise;
	}, []);
	const value = useMemo(() => ({ getDocument }), [getDocument]);
	return /* @__PURE__ */ jsx(PdfPreviewContext.Provider, {
		value,
		children
	});
}
/** Optional access for components that can fall back to a local document. */
function useOptionalPdfPreview() {
	return useContext(PdfPreviewContext);
}
function usePdfPreview() {
	const context = useContext(PdfPreviewContext);
	if (!context) throw new Error("usePdfPreview must be used within a PdfPreviewProvider");
	return context;
}
export { renderPdfPage as a, openPdfDocument as i, useOptionalPdfPreview as n, usePdfPreview as r, PdfPreviewProvider as t };
