import {ContentEditor, type ContentRecord} from '@/components/admin/content-editor';
import type {AdminIdentity} from '@/types';

type Props = {
    admin: AdminIdentity;
    article: ContentRecord | null;
    categories: {id: number; name: string}[];
    mode: 'create' | 'edit';
};

export default function ArticleForm({admin, article, categories, mode}: Props) {
    return <ContentEditor key={`${mode}-${article?.id ?? 'new'}-${article?.status ?? ''}-${article?.updated_at ?? ''}`} admin={admin} mode={mode} kind="article" record={article} categories={categories}/>;
}
