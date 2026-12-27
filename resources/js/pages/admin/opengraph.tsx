import {Link, useForm, usePage} from '@inertiajs/react';
import {useEffect, useState, type FormEvent} from 'react';
import {AdminButton, AdminNotice, AdminPageHeader, SectionCard} from '@/components/admin/admin-ui';
import {CheckboxField} from '@/components/ui/checkbox-field';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type Override = {
    title: string | null;
    description: string | null;
    image: string | null;
    imageAlt: string | null;
    updatedAt: string | null;
};

type Props = {
    admin: AdminIdentity;
    homepage: Override;
    fallback_image: string;
    disk: string;
};

type OverrideForm = {
    title: string;
    description: string;
    image: File | null;
    image_alt: string;
    remove_image: boolean;
};

function toForm(override: Override | null): OverrideForm {
    return {
        title: override?.title ?? '',
        description: override?.description ?? '',
        image: null,
        image_alt: override?.imageAlt ?? '',
        remove_image: false,
    };
}

const fileInputClass = 'block w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] px-3 py-2 text-xs text-[var(--admin-text-muted)] file:mr-3 file:rounded-md file:border-0 file:bg-[var(--admin-accent-soft)] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--admin-accent)]';

function useObjectUrl(file: File | null): string | null {
    const [url, setUrl] = useState<string | null>(null);

    useEffect(() => {
        if (! file) {
            setUrl(null);

            return;
        }

        const next = URL.createObjectURL(file);
        setUrl(next);

        return () => URL.revokeObjectURL(next);
    }, [file]);

    return url;
}

export default function OpenGraphPage({admin, homepage, fallback_image, disk}: Props) {
    const {status} = usePage<{status?: string}>().props;
    const homepageForm = useForm<OverrideForm>(toForm(homepage));
    const imagePreview = useObjectUrl(homepageForm.data.image);
    const preview = imagePreview ?? (homepageForm.data.remove_image ? fallback_image : (homepage.image ?? fallback_image));

    const saveHomepage = (event: FormEvent) => {
        event.preventDefault();
        homepageForm.transform(data => ({
            ...data,
            title: data.title.trim() === '' ? null : data.title.trim(),
            description: data.description.trim() === '' ? null : data.description.trim(),
            image_alt: data.image_alt.trim() === '' ? null : data.image_alt.trim(),
        }));
        homepageForm.put('/admin/opengraph', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => homepageForm.setData(data => ({...data, image: null, remove_image: false})),
            onFinish: () => homepageForm.transform(data => data),
        });
    };

    return <AdminLayout admin={admin} title="Open graph">
        <div className="mx-auto w-full max-w-5xl">
            <AdminPageHeader
                title="Open graph"
                description={<>Set the default social share image and text for the homepage and any page without its own Open Graph override. Per-tool overrides live in the <Link href="/admin/tools" className="font-medium text-[var(--admin-accent)] hover:underline">Tools registry</Link>.</>}
            />

            <AdminNotice status={status} className="mt-4"/>

            <SectionCard
                className="mt-4"
                headingId="homepage-og-heading"
                title="Homepage default"
                description="Used on the homepage and as the fallback image for pages without a specific Open Graph image."
                actions={homepage.updatedAt && <span className="text-[11px] text-[var(--admin-text-muted)]">Last updated {new Date(homepage.updatedAt).toLocaleString()}</span>}
                bodyClassName="p-4 sm:p-5"
            >
                <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <form onSubmit={saveHomepage} className="grid gap-4">
                        <Field label="Title" htmlFor="homepage-title" hint="Leave empty to use the page title." error={homepageForm.errors.title}>
                            <Input id="homepage-title" value={homepageForm.data.title} onChange={event => homepageForm.setData('title', event.target.value)} placeholder="Free PDF Tools | Benchly Labs"/>
                        </Field>
                        <Field label="Description" htmlFor="homepage-description" hint="Leave empty to use the page description." error={homepageForm.errors.description}>
                            <Textarea id="homepage-description" value={homepageForm.data.description} onChange={event => homepageForm.setData('description', event.target.value)} placeholder="Merge, split, compress, convert and edit PDF files privately in your browser." className="min-h-0 text-[13px]"/>
                        </Field>
                        <Field label="Image" htmlFor="homepage-image" hint="1200 × 630 recommended. JPG, PNG or WebP, up to 4 MB." error={homepageForm.errors.image}>
                            <input id="homepage-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => homepageForm.setData(data => ({...data, image: event.target.files?.[0] ?? null, remove_image: event.target.files?.[0] ? false : data.remove_image}))} className={fileInputClass}/>
                        </Field>
                        <Field label="Image alt text" htmlFor="homepage-image-alt" hint="Describes the image for accessibility and some previews." error={homepageForm.errors.image_alt}>
                            <Input id="homepage-image-alt" value={homepageForm.data.image_alt} onChange={event => homepageForm.setData('image_alt', event.target.value)} placeholder="Benchly Labs PDF tools"/>
                        </Field>
                        {homepage.image && <CheckboxField id="homepage-remove-image" label="Remove the custom image" hint="Falls back to the bundled brand image." checked={homepageForm.data.remove_image} onChange={value => homepageForm.setData(data => ({...data, remove_image: value, image: value ? null : data.image}))}/>}
                        <div className="flex flex-wrap items-center gap-2">
                            <AdminButton type="submit" disabled={homepageForm.processing}>{homepageForm.processing ? 'Saving…' : 'Save homepage settings'}</AdminButton>
                            <AdminButton asChild variant="ghost"><Link href="/admin/tools">Manage tool overrides</Link></AdminButton>
                        </div>
                        <p className="text-[11px] text-[var(--admin-text-muted)]">Images are stored on the <code className="rounded bg-[var(--admin-panel-muted)] px-1 py-0.5 text-[var(--admin-text-secondary)]">{disk}</code> disk. Use 1200 × 630 JPG, PNG or WebP under 4 MB.</p>
                    </form>

                    <div>
                        <p className="text-[11px] font-medium text-[var(--admin-text-muted)]">Preview</p>
                        <div className="mt-2 overflow-hidden rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)]">
                            <img src={preview} alt="Homepage Open Graph preview" className="aspect-[1200/630] w-full object-cover"/>
                        </div>
                    </div>
                </div>
            </SectionCard>
        </div>
    </AdminLayout>;
}
