import {SelectedFiles} from '@/components/tools/selected-files';

type Item = {id: string; name: string; fileSize: number; detail?: string};

/** @deprecated JPG to PDF now uses the image card grid. Kept for reference and safe deletion. */
export function SelectedJpgList({items, disabled, onMove, onRemove}: {items: Item[]; disabled: boolean; onMove: (from: number, to: number) => void; onRemove?: (index: number) => void}) {
    return <SelectedFiles ariaLabel="Selected JPGs in PDF page order" disabled={disabled} onMove={onMove} onRemove={onRemove} items={items.map(item => ({id: item.id, name: item.name, size: item.fileSize, detail: item.detail}))}/>;
}
