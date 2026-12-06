import {FileDropZone} from '@/components/tools/file-drop-zone';
import {FileWorkflowSelectedFile} from '@/components/tools/file-workflow-selected-file';

type Props = {
    file: File | null;
    onFiles: (files: File[]) => void;
    onRemove: () => void;
    disabled?: boolean;
};

export function FileWorkflowPdfIntake({file, onFiles, onRemove, disabled = false}: Props) {
    if (file) {
        return <FileWorkflowSelectedFile file={file} format="pdf" accept="application/pdf,.pdf" onReplace={replacement => onFiles([replacement])} onRemove={onRemove} disabled={disabled}/>;
    }

    return <div className="rounded-xl border bg-white p-6 sm:p-8"><FileDropZone variant="hero" onFiles={onFiles} disabled={disabled} accept="application/pdf,.pdf" aria-label="Upload a PDF"/></div>;
}
