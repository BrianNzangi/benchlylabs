import {DocumentWorkspace, type DocumentToolProps} from '@/components/documents/document-workspace';

export default function InvoiceGenerator(props: DocumentToolProps) {
    return <DocumentWorkspace {...props} type="invoice"/>;
}
