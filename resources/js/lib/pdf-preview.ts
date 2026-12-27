import type {PDFDocumentProxy} from 'pdfjs-dist';

let pdfjsLoader: Promise<typeof import('pdfjs-dist')> | null = null;
let renderQueue: Promise<unknown> = Promise.resolve();
const THUMBNAIL_WIDTH = 160;

async function loadPdfjs(): Promise<typeof import('pdfjs-dist')> {
    pdfjsLoader ??= Promise.all([
        import('pdfjs-dist'),
        import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([pdfjs, worker]) => {
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

        return pdfjs;
    });

    return pdfjsLoader;
}

export type OpenPdfDocument = {
    pdf: PDFDocumentProxy;
    destroy: () => Promise<void>;
};

export async function openPdfDocument(file: File): Promise<OpenPdfDocument> {
    const pdfjs = await loadPdfjs();
    const data = new Uint8Array(await file.arrayBuffer());
    const loadingTask = pdfjs.getDocument({data});
    const pdf = await loadingTask.promise;

    return {pdf, destroy: () => loadingTask.destroy()};
}

async function renderPage(pdf: PDFDocumentProxy, pageNumber: number, width: number, rotation = 0): Promise<string> {
    const page = await pdf.getPage(pageNumber);

    try {
        const currentRotation = Number.isFinite(page.rotate) ? page.rotate : 0;
        const totalRotation = ((Math.round(currentRotation + rotation) % 360) + 360) % 360;
        const unscaled = page.getViewport({scale: 1, rotation: totalRotation});
        const viewport = page.getViewport({scale: width / unscaled.width, rotation: totalRotation});
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);
        const canvas = window.document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width * outputScale));
        canvas.height = Math.max(1, Math.floor(viewport.height * outputScale));

        await page.render({
            canvas,
            viewport,
            transform: outputScale === 1 ? undefined : [outputScale, 0, 0, outputScale, 0, 0],
        }).promise;

        const thumbnail = canvas.toDataURL('image/jpeg', 0.72);
        canvas.width = 0;
        canvas.height = 0;

        return thumbnail;
    } finally {
        page.cleanup();
    }
}

export function renderPdfPage(pdf: PDFDocumentProxy, pageNumber: number, width = THUMBNAIL_WIDTH, rotation = 0): Promise<string> {
    const task = renderQueue.then(() => renderPage(pdf, pageNumber, width, rotation));
    renderQueue = task.then(() => undefined, () => undefined);

    return task;
}
