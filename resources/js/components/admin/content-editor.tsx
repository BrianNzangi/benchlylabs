import {Link, useForm, usePage} from '@inertiajs/react';
import {ExternalLink} from '@/components/icons';
import {useEffect, useMemo, useRef, useState} from 'react';
import {MarkdownEditor} from '@/components/admin/markdown-editor';
import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {Textarea} from '@/components/ui/textarea';
import {AdminLayout} from '@/layouts/admin-layout';
import {slugify} from '@/lib/slugify';
import type {AdminIdentity} from '@/types';

export type ContentKind = 'article' | 'page';

export type ContentRecord = {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    body: string;
    seo_title: string | null;
    seo_description: string | null;
    canonical_url: string | null;
    status: string;
    published_at: string | null;
    scheduled_at: string | null;
    updated_at: string | null;
    category_id?: number | null;
    featured?: boolean;
    featured_image?: string | null;
    featured_image_url?: string | null;
};

type ContentStatusValue = 'draft' | 'published' | 'scheduled' | 'archived';

type ContentFormData = {
    title: string;
    slug: string;
    excerpt: string;
    body: string;
    seo_title: string;
    seo_description: string;
    canonical_url: string;
    category_id: string;
    status: ContentStatusValue;
    scheduled_at: string;
    featured: boolean;
    featured_image: File | null;
    remove_featured_image: boolean;
};

type Props = {
    admin: AdminIdentity;
    mode: 'create' | 'edit';
    kind: ContentKind;
    record: ContentRecord | null;
    categories?: {id: number; name: string}[];
};

const statuses: {value: ContentStatusValue; label: string}[] = [
    {value: 'draft', label: 'Draft'},
    {value: 'published', label: 'Published'},
    {value: 'scheduled', label: 'Scheduled'},
    {value: 'archived', label: 'Archived'},
];

const dateTime = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeStyle: 'short'});
const formatDate = (value: string | null | undefined) => value ? dateTime.format(new Date(value)) : null;

function toLocalInput(value: string | null): string {
    if (!value) {
        return '';
    }

    const date = new Date(value);
    const pad = (part: number) => String(part).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ContentEditor({admin, mode, kind, record, categories = []}: Props) {
    const {status} = usePage<{status?: string}>().props;
    const [slugTouched, setSlugTouched] = useState(mode === 'edit');
    const form = useForm<ContentFormData>({
        title: record?.title ?? '',
        slug: record?.slug ?? '',
        excerpt: record?.excerpt ?? '',
        body: record?.body ?? '',
        seo_title: record?.seo_title ?? '',
        seo_description: record?.seo_description ?? '',
        canonical_url: record?.canonical_url ?? '',
        category_id: record?.category_id != null ? String(record.category_id) : 'none',
        status: (record?.status as ContentStatusValue | undefined) ?? 'draft',
        scheduled_at: toLocalInput(record?.scheduled_at ?? null),
        featured: record?.featured ?? false,
        featured_image: null,
        remove_featured_image: false,
    });

    const imageInput = useRef<HTMLInputElement>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    useEffect(() => () => {
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }
    }, [imagePreview]);

    const config = useMemo(() => kind === 'article'
        ? {label: 'Article', plural: 'Articles', base: '/admin/content/articles', publicPath: '/blog'}
        : {label: 'Page', plural: 'Pages', base: '/admin/content/pages', publicPath: '/pages'}, [kind]);

    useEffect(() => {
        if (!form.isDirty) {
            return;
        }

        const warn = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', warn);

        return () => window.removeEventListener('beforeunload', warn);
    }, [form.isDirty]);

    const updateTitle = (value: string) => {
        form.setData({
            ...form.data,
            title: value,
            slug: slugTouched ? form.data.slug : slugify(value),
        });
    };

    const updateImage = (file: File | null) => {
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }

        setImagePreview(file ? URL.createObjectURL(file) : null);
        form.setData({...form.data, featured_image: file, remove_featured_image: false});
    };

    const toggleRemoveImage = (checked: boolean) => {
        if (checked && imagePreview) {
            URL.revokeObjectURL(imagePreview);
            setImagePreview(null);
        }

        if (checked && imageInput.current) {
            imageInput.current.value = '';
        }

        form.setData({
            ...form.data,
            remove_featured_image: checked,
            featured_image: checked ? null : form.data.featured_image,
        });
    };

    const submit = (statusOverride?: ContentStatusValue) => {
        const nextStatus = statusOverride ?? form.data.status;
        form.transform(data => ({
            ...data,
            status: nextStatus,
            scheduled_at: nextStatus === 'scheduled' && data.scheduled_at ? new Date(data.scheduled_at).toISOString() : null,
            canonical_url: data.canonical_url === '' ? null : data.canonical_url,
            excerpt: data.excerpt === '' ? null : data.excerpt,
            seo_title: data.seo_title === '' ? null : data.seo_title,
            seo_description: data.seo_description === '' ? null : data.seo_description,
            category_id: data.category_id === 'none' ? null : data.category_id,
        }));

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('featured_image', 'remove_featured_image');
                setImagePreview(null);
                if (imageInput.current) {
                    imageInput.current.value = '';
                }
            },
            onFinish: () => form.transform(data => data),
        };

        if (mode === 'create') {
            form.post(config.base, options);
        } else {
            form.put(`${config.base}/${record?.id}`, options);
        }
    };

    const host = typeof window === 'undefined' ? 'benchlylabs.test' : window.location.host;
    const hasErrors = Object.keys(form.errors).length > 0;
    const publishing = form.data.status === 'scheduled';
    const publishedAt = formatDate(record?.published_at);
    const updatedAt = formatDate(record?.updated_at);
    const currentImage = imagePreview ?? (!form.data.remove_featured_image ? record?.featured_image_url : null);
    const saveLabel = mode === 'create' ? 'Save' : 'Save changes';

    return <AdminLayout admin={admin} title={`${mode === 'create' ? 'Create' : 'Edit'} ${config.label}`}>
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><Link href={config.base} className="hover:text-slate-800">{config.plural}</Link> <span aria-hidden="true">/</span> <span aria-current="page">{mode === 'create' ? 'Create' : 'Edit'}</span></nav>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold text-brand-heading">{mode === 'create' ? `Create ${config.label.toLowerCase()}` : `Edit ${config.label.toLowerCase()}`}</h1>
                <p className="mt-1 text-sm text-slate-600">{mode === 'create' ? `Write a new ${config.label.toLowerCase()}, then save it as a draft or publish it.` : `Update content, search metadata, and publishing settings.`}</p>
            </div>
            <div className="flex flex-wrap gap-2">
                {mode === 'edit' && record && <Button asChild variant="outline"><Link href={`${config.base}/${record.id}/preview`}><ExternalLink aria-hidden="true" size={16}/>Preview</Link></Button>}
                <Button asChild variant="outline"><Link href={config.base}>Cancel</Link></Button>
                <Button type="submit" form="content-form" disabled={form.processing}>{form.processing ? 'Saving…' : saveLabel}</Button>
            </div>
        </div>

        {status && <p role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{status}</p>}
        {hasErrors && <p role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">Please fix the highlighted fields and try again.</p>}

        <form id="content-form" onSubmit={event => { event.preventDefault(); submit(); }} className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="space-y-6">
                <section aria-labelledby="content-heading" className="rounded-xl border bg-white p-5 sm:p-6">
                    <h2 id="content-heading" className="text-lg font-bold text-brand-heading">Content</h2>
                    <div className="mt-4 grid gap-5">
                        <Field label="Title" htmlFor="content-title" error={form.errors.title}><Input id="content-title" value={form.data.title} onChange={event => updateTitle(event.target.value)} required maxLength={180} placeholder="A clear, descriptive title"/></Field>
                        <Field label="Slug" htmlFor="content-slug" error={form.errors.slug} hint={`Public URL: ${config.publicPath}/${form.data.slug || 'your-slug'}`}><Input id="content-slug" value={form.data.slug} onChange={event => { setSlugTouched(true); form.setData('slug', event.target.value); }} required maxLength={180} placeholder="your-slug"/></Field>
                        <Field label="Excerpt" htmlFor="content-excerpt" error={form.errors.excerpt} hint={`${form.data.excerpt.length}/300 · Used in listings and as a fallback description.`}><Textarea id="content-excerpt" value={form.data.excerpt} onChange={event => form.setData('excerpt', event.target.value)} rows={3} maxLength={300} placeholder="A short summary of this content"/></Field>
                        <MarkdownEditor id="content-body" value={form.data.body} onChange={value => form.setData('body', value)} error={form.errors.body}/>
                    </div>
                </section>

                <section aria-labelledby="seo-heading" className="rounded-xl border bg-white p-5 sm:p-6">
                    <h2 id="seo-heading" className="text-lg font-bold text-brand-heading">Search appearance</h2>
                    <div className="mt-4 grid gap-5">
                        <Field label="SEO title" htmlFor="content-seo-title" error={form.errors.seo_title} hint={`${form.data.seo_title.length}/180 · Falls back to the title.`}><Input id="content-seo-title" value={form.data.seo_title} onChange={event => form.setData('seo_title', event.target.value)} maxLength={180} placeholder="Title shown in search results"/></Field>
                        <Field label="SEO description" htmlFor="content-seo-description" error={form.errors.seo_description} hint={`${form.data.seo_description.length}/320 · Falls back to the excerpt.`}><Textarea id="content-seo-description" value={form.data.seo_description} onChange={event => form.setData('seo_description', event.target.value)} rows={3} maxLength={320} placeholder="Description shown in search results"/></Field>
                        <div className="rounded-lg border bg-slate-50 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Search preview</p>
                            <p className="mt-3 truncate text-xs text-emerald-800">{host}{config.publicPath}/{form.data.slug || 'your-slug'}</p>
                            <p className="mt-1 truncate text-lg font-medium text-[#1a0dab]">{form.data.seo_title || form.data.title || 'Title'}</p>
                            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{form.data.seo_description || form.data.excerpt || 'Add an excerpt or SEO description to control how this page appears in search results.'}</p>
                        </div>
                    </div>
                </section>
            </div>

            <aside className="space-y-6 xl:sticky xl:top-20 xl:self-start">
                <section aria-labelledby="publishing-heading" className="rounded-xl border bg-white p-5">
                    <h2 id="publishing-heading" className="text-lg font-bold text-brand-heading">Publishing</h2>
                    <div className="mt-4 grid gap-4">
                        <SelectField id="content-status" label="Status" value={form.data.status} onValueChange={value => form.setData('status', value as ContentStatusValue)} options={statuses} error={form.errors.status}/>
                        {kind === 'article' && <label className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <input type="checkbox" checked={form.data.featured} onChange={event => form.setData('featured', event.target.checked)} className="mt-0.5 size-4 rounded border-slate-300 accent-brand-secondary"/>
                            <span className="text-sm">
                                <span className="block font-semibold text-slate-700">Feature on blog</span>
                                <span className="block text-xs leading-5 text-slate-500">Featured articles appear in the Featured guides row at the top of /blog.</span>
                            </span>
                        </label>}
                        {publishing && <Field label="Publish at" htmlFor="content-scheduled-at" error={form.errors.scheduled_at} hint="Uses your local time."><Input id="content-scheduled-at" type="datetime-local" value={form.data.scheduled_at} onChange={event => form.setData('scheduled_at', event.target.value)} required/></Field>}
                        <p className="text-xs text-slate-500">{publishedAt ? `Published ${publishedAt}` : publishing ? 'Scheduled content stays private until the publish time.' : 'Drafts are only visible to administrators.'}</p>
                        {updatedAt && <p className="text-xs text-slate-500">Last updated {updatedAt}</p>}
                        <div className="flex flex-wrap gap-2 border-t pt-4">
                            <Button variant="outline" onClick={() => submit('published')} disabled={form.processing}>Publish now</Button>
                            <Button variant="outline" onClick={() => submit('draft')} disabled={form.processing}>Save as draft</Button>
                        </div>
                    </div>
                </section>

                <section aria-labelledby="details-heading" className="rounded-xl border bg-white p-5">
                    <h2 id="details-heading" className="text-lg font-bold text-brand-heading">Details</h2>
                    <div className="mt-4 grid gap-4">
                        {kind === 'article' && <SelectField id="content-category" label="Category" value={form.data.category_id} onValueChange={value => form.setData('category_id', value)} options={[{value: 'none', label: 'No category'}, ...categories.map(category => ({value: String(category.id), label: category.name}))]} error={form.errors.category_id}/>}
                        {kind === 'article' && <div className="grid gap-3 border-t pt-4">
                            <p className="text-sm font-semibold text-slate-700">Featured image</p>
                            {currentImage ? <img src={currentImage} alt="" className="aspect-video w-full rounded-lg border object-cover"/> : <div className="grid aspect-video place-items-center rounded-lg border border-dashed bg-slate-50 px-3 text-center text-xs text-slate-500">No image yet</div>}
                            <input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={event => updateImage(event.target.files?.[0] ?? null)} className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-soft file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-ink hover:file:bg-brand-secondary/10"/>
                            <p className="text-xs leading-5 text-slate-500">JPEG, PNG or WebP. Recommended 1200 × 675. Max 4 MB.</p>
                            {form.errors.featured_image && <p role="alert" className="text-sm font-medium text-rose-700">{form.errors.featured_image}</p>}
                            {record?.featured_image_url && <label className="flex items-center gap-2 text-xs font-medium text-slate-600"><input type="checkbox" checked={form.data.remove_featured_image} onChange={event => toggleRemoveImage(event.target.checked)} className="size-4 rounded border-slate-300 accent-brand-secondary"/> Remove current image</label>}
                        </div>}
                        <Field label="Canonical URL" htmlFor="content-canonical-url" error={form.errors.canonical_url} hint="Optional. Leave blank to use the default URL."><Input id="content-canonical-url" type="url" value={form.data.canonical_url} onChange={event => form.setData('canonical_url', event.target.value)} maxLength={2048} placeholder="https://example.com/original"/></Field>
                    </div>
                </section>
            </aside>
        </form>
    </AdminLayout>;
}
