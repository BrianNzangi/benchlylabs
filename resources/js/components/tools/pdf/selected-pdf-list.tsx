import {SelectedFiles} from '@/components/tools/selected-files';

/** @deprecated Unused after the workbench rollout. Kept for reference and safe deletion. */
export function SelectedPdfList({files, disabled, onMove, onRemove}: {files: File[]; disabled: boolean; onMove: (from: number, to: number) => void; onRemove: (index: number) => void}) {
    return <SelectedFiles ariaLabel="Selected PDFs in merge order" disabled={disabled} onMove={onMove} onRemove={onRemove} items={files.map(file => ({id: `${file.name}-${file.size}-${file.lastModified}`, name: file.name, size: file.size}))}/>;
}
