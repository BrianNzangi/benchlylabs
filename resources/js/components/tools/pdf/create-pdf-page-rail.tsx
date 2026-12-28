import {ChevronDown, ChevronUp, Copy, Plus, Trash2} from '@/components/icons';
import {CreatePdfElementView} from '@/components/tools/pdf/create-pdf-element';
import {CreatePdfHeaderFooter} from '@/components/tools/pdf/create-pdf-header-footer';
import type {PdfDocument, PdfImageAsset} from '@/lib/pdf-editor-model';

type Props = {
    document: PdfDocument;
    pageWidth: number;
    pageHeight: number;
    images: PdfImageAsset[];
    activePage: number;
    maxPages: number;
    onSelectPage: (index: number) => void;
    onAddPage: () => void;
    onDuplicatePage: (index: number) => void;
    onDeletePage: (index: number) => void;
    onMovePage: (from: number, to: number) => void;
};

export function CreatePdfPageRail({document, pageWidth, pageHeight, images, activePage, maxPages, onSelectPage, onAddPage, onDuplicatePage, onDeletePage, onMovePage}: Props) {
    const scale = 96 / pageWidth;
    const canAdd = document.pages.length < maxPages;

    return <div className="flex gap-3 overflow-x-auto pb-2 xl:flex-col xl:overflow-visible xl:pb-0">
        {document.pages.map((page, index) => <div key={page.id} className="w-[104px] shrink-0">
            <button type="button" onClick={() => onSelectPage(index)} aria-current={activePage === index ? 'page' : undefined} className={`paper-surface group relative block w-full overflow-hidden rounded-md border-2 bg-white transition-colors ${activePage === index ? 'border-brand-secondary' : 'border-slate-200 hover:border-brand-secondary/60'}`} style={{aspectRatio: `${pageWidth} / ${pageHeight}`}} aria-label={`Page ${index + 1}`}>
                <div className="pointer-events-none absolute left-1 top-1" style={{width: pageWidth, height: pageHeight, transform: `scale(${scale})`, transformOrigin: 'top left'}}>
                    <CreatePdfHeaderFooter document={document} pageIndex={index} images={images} readOnly/>
                    <div className="pdf-flow-surface select-none" aria-hidden="true" dangerouslySetInnerHTML={{__html: page.body ?? ''}}/>
                    {page.elements.map(element => <CreatePdfElementView key={element.id} element={element} scale={1} imageUrl={element.type === 'image' ? images[element.imageIndex ?? -1]?.url : undefined}/>)}
                </div>
                {activePage === index && <span className="absolute inset-0 ring-2 ring-inset ring-brand-secondary"/>}
            </button>
            <div className="mt-1">
                <span className={`block text-xs font-semibold ${activePage === index ? 'text-brand-ink' : 'text-slate-500'}`}>Page {index + 1}</span>
                <div className="mt-0.5 flex items-center gap-0.5">
                    <button type="button" aria-label={`Move page ${index + 1} up`} title="Move up" disabled={index === 0} onClick={() => onMovePage(index, index - 1)} className="grid size-5 place-items-center rounded text-slate-500 hover:text-brand-secondary disabled:opacity-30"><ChevronUp size={13}/></button>
                    <button type="button" aria-label={`Move page ${index + 1} down`} title="Move down" disabled={index === document.pages.length - 1} onClick={() => onMovePage(index, index + 1)} className="grid size-5 place-items-center rounded text-slate-500 hover:text-brand-secondary disabled:opacity-30"><ChevronDown size={13}/></button>
                    <button type="button" aria-label={`Duplicate page ${index + 1}`} title="Duplicate" disabled={!canAdd} onClick={() => onDuplicatePage(index)} className="grid size-5 place-items-center rounded text-slate-500 hover:text-brand-secondary disabled:opacity-30"><Copy size={12}/></button>
                    <button type="button" aria-label={`Delete page ${index + 1}`} title="Delete" onClick={() => onDeletePage(index)} className="grid size-5 place-items-center rounded text-slate-500 hover:text-red-600"><Trash2 size={12}/></button>
                </div>
            </div>
        </div>)}

        <button type="button" onClick={onAddPage} disabled={!canAdd} className="grid h-[104px] w-[104px] shrink-0 place-items-center rounded-md border-2 border-dashed border-slate-300 bg-(--surface)/60 text-slate-500 transition-colors hover:border-brand-secondary hover:text-brand-secondary disabled:cursor-not-allowed disabled:opacity-40" aria-label="Add page">
            <span className="text-center text-xs font-semibold"><Plus className="mx-auto" size={20}/>Add page</span>
        </button>
    </div>;
}
