import {ContentEditor, type ContentRecord} from '@/components/admin/content-editor';
import type {AdminIdentity} from '@/types';

type Props = {admin: AdminIdentity; page: ContentRecord | null; mode: 'create' | 'edit'};

export default function PageForm({admin, page, mode}: Props) {
    return <ContentEditor key={`${mode}-${page?.id ?? 'new'}-${page?.status ?? ''}-${page?.updated_at ?? ''}`} admin={admin} mode={mode} kind="page" record={page}/>;
}
