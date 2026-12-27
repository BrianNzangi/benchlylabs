import {Link, useForm, usePage} from '@inertiajs/react';
import type {FormEvent} from 'react';
import {FolderTree} from '@/components/icons';
import {AdminButton, AdminNotice, AdminPageHeader, SectionCard} from '@/components/admin/admin-ui';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type Category = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
};

export default function CategoryForm({admin, category, mode}: {
    admin: AdminIdentity;
    category: Category | null;
    mode: 'create' | 'edit';
}) {
    const {status} = usePage<{status?: string}>().props;
    const edit = mode === 'edit';
    const form = useForm({
        name: category?.name ?? '',
        slug: category?.slug ?? '',
        description: category?.description ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (edit && category) {
            form.put(`/admin/content/categories/${category.id}`, {preserveScroll: true});
        } else {
            form.post('/admin/content/categories', {preserveScroll: true});
        }
    };

    return <AdminLayout admin={admin} title={edit ? 'Edit article category' : 'Create article category'}>
        <div className="mx-auto w-full max-w-4xl">
        <AdminPageHeader
            title={edit ? 'Edit article category' : 'Create article category'}
            description="Organize related guides and tutorials on the public blog."
            actions={<>
                <AdminButton asChild variant="outline"><Link href="/admin/content/categories">Cancel</Link></AdminButton>
                <AdminButton type="submit" form="category-form" disabled={form.processing}>{form.processing ? 'Saving…' : edit ? 'Save changes' : 'Create category'}</AdminButton>
            </>}
        />

        <AdminNotice status={status} error={Object.keys(form.errors).length > 0 ? 'Please fix the highlighted fields and try again.' : null} className="mt-4"/>

        <form id="category-form" onSubmit={submit} className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <SectionCard title="Category details" description="The name and slug are used in navigation, article listings, and URLs." bodyClassName="p-4 sm:p-5">
                <div className="grid gap-4">
                    <Field label="Name" htmlFor="category-name" error={form.errors.name}>
                        <Input id="category-name" value={form.data.name} onChange={event => form.setData('name', event.target.value)} required maxLength={120} placeholder="e.g. PDF guides"/>
                    </Field>
                    <Field label="Slug" htmlFor="category-slug" error={form.errors.slug} hint={`Public URL: /blog/categories/${form.data.slug || 'your-slug'}`}>
                        <Input id="category-slug" value={form.data.slug} onChange={event => form.setData('slug', event.target.value)} required maxLength={120} placeholder="your-slug"/>
                    </Field>
                    <Field label="Description" htmlFor="category-description" error={form.errors.description} hint="Optional. Shown on the category landing page and used in listings.">
                        <Textarea id="category-description" value={form.data.description} onChange={event => form.setData('description', event.target.value)} rows={4} placeholder="What readers will find in this category" className="min-h-0 text-[13px]"/>
                    </Field>
                </div>
            </SectionCard>

            <aside className="space-y-3 xl:sticky xl:top-[4.25rem] xl:self-start">
                <SectionCard title="Preview" bodyClassName="p-4">
                    <div className="rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-3">
                        <span data-tone="blue" className="admin-icon-tile"><FolderTree aria-hidden="true" size={15}/></span>
                        <p className="mt-2.5 break-words text-[13px] font-semibold text-[var(--admin-text)]">{form.data.name || 'Category name'}</p>
                        <p className="mt-0.5 break-words text-[11px] leading-4 text-[var(--admin-text-muted)]">{form.data.description || 'Add a short description to help visitors understand this topic.'}</p>
                        <p className="mt-2 truncate font-mono text-[10px] text-[var(--admin-text-faint)]">/blog/categories/{form.data.slug || 'your-slug'}</p>
                    </div>
                </SectionCard>
                <p className="px-1 text-[11px] leading-4 text-[var(--admin-text-muted)]">Categories appear on the public blog and in the admin navigation for assigning articles.</p>
            </aside>
        </form>
        </div>
    </AdminLayout>;
}
