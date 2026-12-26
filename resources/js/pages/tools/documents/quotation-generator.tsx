import {DocumentWorkspace, type DocumentToolProps} from '@/components/documents/document-workspace';

export default function QuotationGenerator(props: DocumentToolProps) {
    return <DocumentWorkspace {...props} type="quotation"/>;
}
