import type {PDFDocumentProxy} from 'pdfjs-dist';
import {useEffect, useReducer, useRef} from 'react';
import {MergePageThumbnail} from '@/components/tools/pdf/merge-page-thumbnail';
import {usePdfPreview} from '@/components/tools/pdf/pdf-preview-provider';

type Entry = {pdf: PDFDocumentProxy; pageCount: number} | 'loading' | 'error';

const fileKey = (file: File, index: number) => `${file.name}-${file.size}-${file.lastModified}-${index}`;

export function MergePagesView({files}: {files: File[]}) {
    const {getDocument} = usePdfPreview();
    const entries = useRef(new Map<File, Entry>());
    const mounted = useRef(true);
    const [, bump] = useReducer((value: number) => value + 1, 0);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
        };
    }, []);

    useEffect(() => {
        const pending = files.filter(file => !entries.current.has(file));

        if (pending.length === 0) {
            return;
        }

        pending.forEach(file => entries.current.set(file, 'loading'));
        bump();

        pending.forEach(file => {
            getDocument(file)
                .then(document => {
                    if (!mounted.current) {
                        return;
                    }

                    entries.current.set(file, {pdf: document.pdf, pageCount: document.pdf.numPages});
                    bump();
                })
                .catch(() => {
                    if (!mounted.current) {
                        return;
                    }

                    entries.current.set(file, 'error');
                    bump();
                });
        });
    }, [files, getDocument]);

    if (files.length === 0) {
        return null;
    }

    return <div className="mx-auto max-w-5xl">
        <p className="text-center text-sm text-slate-600">Every page from every selected file, in merge order. Change the file order in the Files view.</p>
        <div className="mt-6 space-y-8">
            {files.map((file, index) => {
                const entry = entries.current.get(file);
                const headingId = `merge-pages-${index}`;

                return <section key={fileKey(file, index)} aria-labelledby={headingId}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <h2 id={headingId} className="min-w-0 truncate text-sm font-semibold text-brand-heading"><span className="text-slate-400">{index + 1}.</span> {file.name}</h2>
                        <p className="text-xs text-slate-500">{entry === 'error' ? 'Preview unavailable' : entry === undefined || entry === 'loading' ? 'Loading pages…' : `${entry.pageCount} ${entry.pageCount === 1 ? 'page' : 'pages'}`}</p>
                    </div>
                    {entry === 'error'
                        ? <p className="mt-2 rounded-lg border bg-white p-4 text-sm text-slate-500">This PDF could not be previewed. It may be password protected; unlock it before merging.</p>
                        : entry === undefined || entry === 'loading'
                            ? <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">{Array.from({length: 5}).map((_, placeholder) => <div key={placeholder} className="aspect-[3/4] animate-pulse rounded-lg border bg-white"/>)}</div>
                            : <ol className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">{Array.from({length: entry.pageCount}, (_, page) => <MergePageThumbnail key={page + 1} pdf={entry.pdf} pageNumber={page + 1} fileName={file.name}/>)}</ol>}
                </section>;
            })}
        </div>
    </div>;
}
