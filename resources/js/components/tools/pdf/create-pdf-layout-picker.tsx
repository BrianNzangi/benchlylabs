import {SelectField} from '@/components/ui/select-field';
import {PDF_LAYOUTS, type PdfLayoutId} from '@/lib/pdf-editor-model';

type Props = {
    value: PdfLayoutId;
    disabled?: boolean;
    onApply: (layout: PdfLayoutId) => void;
};

export function CreatePdfLayoutSelect({value, disabled = false, onApply}: Props) {
    const current = PDF_LAYOUTS.find(layout => layout.id === value) ?? PDF_LAYOUTS[0];

    return <SelectField
        ariaLabel="Page layout"
        value={current.id}
        disabled={disabled}
        onValueChange={next => onApply(next as PdfLayoutId)}
        options={PDF_LAYOUTS.map(layout => ({value: layout.id, label: layout.name}))}
    />;
}
