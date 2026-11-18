import {FileWorkflowSelectedFile} from '@/components/tools/file-workflow-selected-file';
import {PdfDropzone} from '@/components/tools/pdf/pdf-dropzone';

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

    return <div className="rounded-xl border bg-white p-6 shadow-sm sm:p-8"><PdfDropzone onFiles={onFiles} disabled={disabled} multiple={false}/></div>;
}
