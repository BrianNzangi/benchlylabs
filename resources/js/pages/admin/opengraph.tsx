import {Link, router, useForm, usePage} from '@inertiajs/react';
import {useEffect, useState, type FormEvent} from 'react';
import {Button} from '@/components/ui/button';
import {CheckboxField} from '@/components/ui/checkbox-field';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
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

type ToolOption = {
    id: string;
    name: string;
    route: string;
    override: Override | null;
};

type Props = {
    admin: AdminIdentity;
    homepage: Override;
    tools: ToolOption[];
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

function useObjectUrl(file: File | null): string | null {
    const [url, setUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!file) {
            setUrl(null);

            return;
        }

        const next = URL.createObjectURL(file);
        setUrl(next);

        return () => URL.revokeObjectURL(next);
    }, [file]);

    return url;
}

export default function OpenGraphPage({admin, homepage, tools, fallback_image, disk}: Props) {
    const {status} = usePage<{status?: string}>().props;
    const [selectedToolId, setSelectedToolId] = useState(tools[0]?.id ?? '');
    const selectedTool = tools.find(tool => tool.id === selectedToolId) ?? null;
    const homepageForm = useForm<OverrideForm>(toForm(homepage));
    const toolForm = useForm<OverrideForm>(toForm(selectedTool?.override ?? null));
    const homepageFileUrl = useObjectUrl(homepageForm.data.image);
    const toolFileUrl = useObjectUrl(toolForm.data.image);
    const homepagePreview = homepageFileUrl ?? homepage.image ?? fallback_image;
    const toolPreview = toolFileUrl ?? selectedTool?.override?.image ?? fallback_image;
    const overrides = tools.filter(tool => tool.override !== null);

    const selectTool = (id: string) => {
        const next = tools.find(tool => tool.id === id) ?? null;

        setSelectedToolId(id);
        toolForm.setData(toForm(next?.override ?? null));
        toolForm.clearErrors();
    };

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
            onSuccess: () => homepageForm.setData({...toForm(homepage), ...homepageForm.data, image: null, remove_image: false}),
            onFinish: () => homepageForm.transform(data => data),
        });
    };

    const saveTool = (event: FormEvent) => {
        event.preventDefault();

        if (!selectedTool) {
            return;
        }

        toolForm.transform(data => ({
            ...data,
            title: data.title.trim() === '' ? null : data.title.trim(),
            description: data.description.trim() === '' ? null : data.description.trim(),
            image_alt: data.image_alt.trim() === '' ? null : data.image_alt.trim(),
        }));
        toolForm.put(`/admin/opengraph/tools/${selectedTool.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => toolForm.setData({...toolForm.data, image: null, remove_image: false}),
            onFinish: () => toolForm.transform(data => data),
        });
    };

    const removeToolOverride = (tool: ToolOption) => {
        if (!confirm(`Remove the Open Graph override for “${tool.name}”? The page will use the homepage default image and its normal title and description.`)) {
            return;
        }

        router.delete(`/admin/opengraph/tools/${tool.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (tool.id === selectedToolId) {
                    toolForm.setData(toForm(null));
                }
            },
        });
    };

    return <AdminLayout admin={admin} title="Open graph">
        <div className="mx-auto w-full max-w-4xl">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><span>Settings</span> <span aria-hidden="true">/</span> <span aria-current="page">Open graph</span></nav>

            <div className="mt-3">
                <h1 className="text-2xl font-bold text-brand-heading">Open graph</h1>
                <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">Control the title, description and image used when links are shared. The homepage image is the default for every page without its own image; tool overrides replace the title, description and image for that tool.</p>
                <p className="mt-2 text-xs text-slate-500">Images are stored on the <code className="rounded bg-slate-100 px-1 py-0.5">{disk}</code> disk. Use 1200 × 630 JPG, PNG or WebP under 4 MB.</p>
            </div>

            {status && <p role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{status}</p>}

            <section aria-labelledby="homepage-og-heading" className="mt-6 rounded-xl border bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 id="homepage-og-heading" className="text-lg font-bold text-brand-heading">Homepage default</h2>
                        <p className="mt-1 text-sm text-slate-600">Used on the homepage and as the fallback image for pages without a specific Open Graph image.</p>
                    </div>
                    {homepage.updatedAt && <p className="text-xs text-slate-500">Last updated {new Date(homepage.updatedAt).toLocaleString()}</p>}
                </div>

                <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <form onSubmit={saveHomepage} className="grid gap-4">
                        <Field label="Title" htmlFor="homepage-title" hint="Leave empty to use the page title." error={homepageForm.errors.title}>
                            <Input id="homepage-title" value={homepageForm.data.title} onChange={event => homepageForm.setData('title', event.target.value)} placeholder="Free PDF Tools | Benchly Labs"/>
                        </Field>
                        <Field label="Description" htmlFor="homepage-description" hint="Leave empty to use the page description." error={homepageForm.errors.description}>
                            <Textarea id="homepage-description" value={homepageForm.data.description} onChange={event => homepageForm.setData('description', event.target.value)} placeholder="Merge, split, compress, convert and edit PDF files privately in your browser."/>
                        </Field>
                        <Field label="Image" htmlFor="homepage-image" hint="1200 × 630 recommended. JPG, PNG or WebP, up to 4 MB." error={homepageForm.errors.image}>
                            <input id="homepage-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => homepageForm.setData('image', event.target.files?.[0] ?? null)} className="block w-full rounded-lg border bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-ink"/>
                        </Field>
                        <Field label="Image alt text" htmlFor="homepage-image-alt" hint="Describes the image for accessibility and some previews." error={homepageForm.errors.image_alt}>
                            <Input id="homepage-image-alt" value={homepageForm.data.image_alt} onChange={event => homepageForm.setData('image_alt', event.target.value)} placeholder="Benchly Labs PDF tools"/>
                        </Field>
                        {homepage.image && <CheckboxField id="homepage-remove-image" label="Remove the custom image" hint="Falls back to the bundled brand image." checked={homepageForm.data.remove_image} onChange={value => homepageForm.setData('remove_image', value)}/>}
                        <div><Button type="submit" disabled={homepageForm.processing}>{homepageForm.processing ? 'Saving…' : 'Save homepage settings'}</Button></div>
                    </form>

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Preview</p>
                        <div className="mt-2 overflow-hidden rounded-lg border bg-slate-100">
                            <img src={homepagePreview} alt="Homepage Open Graph preview" className="aspect-[1200/630] w-full object-cover"/>
                        </div>
                    </div>
                </div>
            </section>

            <section aria-labelledby="tool-og-heading" className="mt-6 rounded-xl border bg-white p-5 sm:p-6">
                <h2 id="tool-og-heading" className="text-lg font-bold text-brand-heading">Tool overrides</h2>
                <p className="mt-1 text-sm text-slate-600">Override the shared title, description and image for an individual tool page.</p>

                <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <form onSubmit={saveTool} className="grid gap-4">
                        <SelectField id="tool-select" label="Tool" value={selectedToolId} onValueChange={selectTool} options={tools.map(tool => ({value: tool.id, label: tool.override ? `${tool.name} (custom)` : tool.name}))} placeholder="Choose a tool"/>
                        {selectedTool && <p className="text-xs text-slate-500">Editing <Link href={selectedTool.route} target="_blank" className="font-semibold text-[var(--link)] underline underline-offset-2">{selectedTool.route}</Link></p>}
                        <Field label="Title" htmlFor="tool-title" hint="Leave empty to use the tool page title." error={toolForm.errors.title}>
                            <Input id="tool-title" value={toolForm.data.title} onChange={event => toolForm.setData('title', event.target.value)} placeholder={selectedTool ? `${selectedTool.name} | Benchly Labs` : ''}/>
                        </Field>
                        <Field label="Description" htmlFor="tool-description" hint="Leave empty to use the tool page description." error={toolForm.errors.description}>
                            <Textarea id="tool-description" value={toolForm.data.description} onChange={event => toolForm.setData('description', event.target.value)}/>
                        </Field>
                        <Field label="Image" htmlFor="tool-image" hint="1200 × 630 recommended. JPG, PNG or WebP, up to 4 MB." error={toolForm.errors.image}>
                            <input id="tool-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => toolForm.setData('image', event.target.files?.[0] ?? null)} className="block w-full rounded-lg border bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-ink"/>
                        </Field>
                        <Field label="Image alt text" htmlFor="tool-image-alt" hint="Describes the image for accessibility and some previews." error={toolForm.errors.image_alt}>
                            <Input id="tool-image-alt" value={toolForm.data.image_alt} onChange={event => toolForm.setData('image_alt', event.target.value)} placeholder={selectedTool ? `${selectedTool.name} on Benchly Labs` : ''}/>
                        </Field>
                        {selectedTool?.override?.image && <CheckboxField id="tool-remove-image" label="Remove the custom image" hint="Falls back to the homepage default image." checked={toolForm.data.remove_image} onChange={value => toolForm.setData('remove_image', value)}/>}
                        <div className="flex flex-wrap gap-2">
                            <Button type="submit" disabled={!selectedTool || toolForm.processing}>{toolForm.processing ? 'Saving…' : 'Save tool settings'}</Button>
                            {selectedTool?.override && <Button type="button" variant="outline" onClick={() => removeToolOverride(selectedTool)}>Remove override</Button>}
                        </div>
                    </form>

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Preview</p>
                        <div className="mt-2 overflow-hidden rounded-lg border bg-slate-100">
                            <img src={toolPreview} alt="Tool Open Graph preview" className="aspect-[1200/630] w-full object-cover"/>
                        </div>
                    </div>
                </div>

                <div className="mt-6 border-t pt-5">
                    <h3 className="text-sm font-bold text-slate-700">Existing overrides</h3>
                    {overrides.length === 0 ? <p className="mt-2 text-sm text-slate-500">No tool overrides yet. Choose a tool above to create the first one.</p> : <ul className="mt-3 divide-y rounded-lg border">
                        {overrides.map(tool => <li key={tool.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-800">{tool.name}</p>
                                <p className="truncate text-xs text-slate-500">{tool.override?.title ?? 'Uses page title'} · {tool.override?.updatedAt ? new Date(tool.override.updatedAt).toLocaleString() : 'No update time'}</p>
                            </div>
                            <div className="flex shrink-0 gap-2">
                                <Button type="button" variant="outline" size="sm" onClick={() => selectTool(tool.id)}>Edit</Button>
                                <Button type="button" variant="outline" size="sm" onClick={() => removeToolOverride(tool)}>Remove</Button>
                            </div>
                        </li>)}
                    </ul>}
                </div>
            </section>
        </div>
    </AdminLayout>;
}
