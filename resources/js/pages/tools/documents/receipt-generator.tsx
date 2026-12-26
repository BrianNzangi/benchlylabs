import {DocumentWorkspace, type DocumentToolProps} from '@/components/documents/document-workspace';

export default function ReceiptGenerator(props: DocumentToolProps) {
    return <DocumentWorkspace {...props} type="receipt"/>;
}
