import {Link, router, useForm, usePage} from '@inertiajs/react';
import {Pencil, Trash2} from '@/components/icons';
import {useEffect, useState, type FormEvent} from 'react';
import {AdminButton, AdminEmptyState, AdminNotice, AdminPageHeader, IdentityCell, RowActions, SectionCard} from '@/components/admin/admin-ui';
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

const fileInputClass = 'block w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] px-3 py-2 text-xs text-[var(--admin-text-muted)] file:mr-3 file:rounded-md file:border-0 file:bg-[var(--admin-accent-soft)] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--admin-accent)]';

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
        <div className="mx-auto w-full max-w-5xl">
        <AdminPageHeader
            title="Open graph"
            description={<>Control the title, description and image used when links are shared. The homepage image is the default for every page without its own image; tool overrides replace the title, description and image for that tool. Images are stored on the <code className="rounded bg-[var(--admin-panel-muted)] px-1 py-0.5 text-[11px] text-[var(--admin-text-secondary)]">{disk}</code> disk.</>}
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
                        <input id="homepage-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => homepageForm.setData('image', event.target.files?.[0] ?? null)} className={fileInputClass}/>
                    </Field>
                    <Field label="Image alt text" htmlFor="homepage-image-alt" hint="Describes the image for accessibility and some previews." error={homepageForm.errors.image_alt}>
                        <Input id="homepage-image-alt" value={homepageForm.data.image_alt} onChange={event => homepageForm.setData('image_alt', event.target.value)} placeholder="Benchly Labs PDF tools"/>
                    </Field>
                    {homepage.image && <CheckboxField id="homepage-remove-image" label="Remove the custom image" hint="Falls back to the bundled brand image." checked={homepageForm.data.remove_image} onChange={value => homepageForm.setData('remove_image', value)}/>}
                    <div><AdminButton type="submit" disabled={homepageForm.processing}>{homepageForm.processing ? 'Saving…' : 'Save homepage settings'}</AdminButton></div>
                </form>

                <div>
                    <p className="text-[11px] font-medium text-[var(--admin-text-muted)]">Preview</p>
                    <div className="mt-2 overflow-hidden rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)]">
                        <img src={homepagePreview} alt="Homepage Open Graph preview" className="aspect-[1200/630] w-full object-cover"/>
                    </div>
                </div>
            </div>
        </SectionCard>

        <SectionCard
            className="mt-3"
            headingId="tool-og-heading"
            title="Tool overrides"
            description="Override the shared title, description and image for an individual tool page."
            bodyClassName="p-4 sm:p-5"
        >
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <form onSubmit={saveTool} className="grid gap-4">
                    <SelectField id="tool-select" label="Tool" value={selectedToolId} onValueChange={selectTool} options={tools.map(tool => ({value: tool.id, label: tool.override ? `${tool.name} (custom)` : tool.name}))} placeholder="Choose a tool" triggerClassName="h-10 min-h-0 py-1.5 text-[13px]"/>
                    {selectedTool && <p className="-mt-2 text-[11px] text-[var(--admin-text-muted)]">Editing <Link href={selectedTool.route} target="_blank" className="font-medium text-[var(--admin-accent)] underline underline-offset-2">{selectedTool.route}</Link></p>}
                    <Field label="Title" htmlFor="tool-title" hint="Leave empty to use the tool page title." error={toolForm.errors.title}>
                        <Input id="tool-title" value={toolForm.data.title} onChange={event => toolForm.setData('title', event.target.value)} placeholder={selectedTool ? `${selectedTool.name} | Benchly Labs` : ''}/>
                    </Field>
                    <Field label="Description" htmlFor="tool-description" hint="Leave empty to use the tool page description." error={toolForm.errors.description}>
                        <Textarea id="tool-description" value={toolForm.data.description} onChange={event => toolForm.setData('description', event.target.value)} className="min-h-0 text-[13px]"/>
                    </Field>
                    <Field label="Image" htmlFor="tool-image" hint="1200 × 630 recommended. JPG, PNG or WebP, up to 4 MB." error={toolForm.errors.image}>
                        <input id="tool-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => toolForm.setData('image', event.target.files?.[0] ?? null)} className={fileInputClass}/>
                    </Field>
                    <Field label="Image alt text" htmlFor="tool-image-alt" hint="Describes the image for accessibility and some previews." error={toolForm.errors.image_alt}>
                        <Input id="tool-image-alt" value={toolForm.data.image_alt} onChange={event => toolForm.setData('image_alt', event.target.value)} placeholder={selectedTool ? `${selectedTool.name} on Benchly Labs` : ''}/>
                    </Field>
                    {selectedTool?.override?.image && <CheckboxField id="tool-remove-image" label="Remove the custom image" hint="Falls back to the homepage default image." checked={toolForm.data.remove_image} onChange={value => toolForm.setData('remove_image', value)}/>}
                    <div className="flex flex-wrap gap-2">
                        <AdminButton type="submit" disabled={!selectedTool || toolForm.processing}>{toolForm.processing ? 'Saving…' : 'Save tool settings'}</AdminButton>
                        {selectedTool?.override && <AdminButton type="button" variant="outline" onClick={() => removeToolOverride(selectedTool)}>Remove override</AdminButton>}
                    </div>
                </form>

                <div>
                    <p className="text-[11px] font-medium text-[var(--admin-text-muted)]">Preview</p>
                    <div className="mt-2 overflow-hidden rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)]">
                        <img src={toolPreview} alt="Tool Open Graph preview" className="aspect-[1200/630] w-full object-cover"/>
                    </div>
                </div>
            </div>

            <div className="mt-6 border-t border-[var(--admin-border)] pt-4">
                <h3 className="text-[13px] font-semibold text-[var(--admin-text)]">Existing overrides</h3>
                {overrides.length === 0
                    ? <AdminEmptyState icon={Pencil} title="No tool overrides yet" description="Choose a tool above to create the first one." className="py-8"/>
                    : <div className="admin-table-scroll mt-3 rounded-lg border border-[var(--admin-border)]">
                        <table className="admin-table min-w-[44rem] text-left">
                            <thead><tr><th>Tool</th><th>Custom title</th><th>Last updated</th><th className="text-right">Actions</th></tr></thead>
                            <tbody>{overrides.map(tool => <tr key={tool.id}>
                                <th scope="row"><IdentityCell name={tool.name} meta={tool.route} icon={Pencil} tone="violet"/></th>
                                <td><span className="block max-w-72 truncate text-xs text-[var(--admin-text-secondary)]">{tool.override?.title ?? 'Uses page title'}</span></td>
                                <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{tool.override?.updatedAt ? new Date(tool.override.updatedAt).toLocaleString() : 'No update time'}</td>
                                <td className="text-right">
                                    <RowActions label={`Actions for ${tool.name}`} actions={[
                                        {label: 'Edit override', icon: Pencil, onClick: () => selectTool(tool.id)},
                                        {label: 'Remove override', icon: Trash2, tone: 'danger', onClick: () => removeToolOverride(tool)},
                                    ]}/>
                                </td>
                            </tr>)}</tbody>
                        </table>
                    </div>}
            </div>
        </SectionCard>
        </div>
    </AdminLayout>;
}
