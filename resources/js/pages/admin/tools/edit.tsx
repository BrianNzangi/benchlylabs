import {Link, useForm, usePage} from '@inertiajs/react';
import {CheckCircle2, ExternalLink, Image as ImageIcon} from '@/components/icons';
import {useEffect, useRef, useState, type FormEvent, type ReactNode} from 'react';
import {AdminButton, AdminNotice, AdminPageHeader, SectionCard} from '@/components/admin/admin-ui';
import {StatusBadge} from '@/components/admin/status-badge';
import {CheckboxField} from '@/components/ui/checkbox-field';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {ToolIconTile, contrastColor} from '@/components/tools/tool-icon';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type ToolDetails = {
    id: string;
    name: string;
    category: string;
    route: string;
    description: string;
    shortDescription: string;
    icon: string;
    enabled: boolean;
    featured: boolean;
    processing: string;
    functionGroup: string | null;
};

type Assets = {
    iconUrl: string | null;
    iconBackground: string;
    iconIsCustom: boolean;
    artworkUrl: string | null;
    fallbackArtworkUrl: string | null;
    artworkIsCustom: boolean;
    artworkAlt: string | null;
};

type OpenGraph = {
    title: string | null;
    description: string | null;
    image: string | null;
    imageAlt: string | null;
    updatedAt: string | null;
};

type Props = {
    admin: AdminIdentity;
    tool: ToolDetails;
    assets: Assets;
    openGraph: OpenGraph;
    fallbackOpenGraphImage: string;
    limits: {iconMaxKilobytes: number; artworkMaxKilobytes: number; openGraphMaxKilobytes: number};
};

type RegistryForm = {
    icon: File | null;
    icon_background: string;
    remove_icon: boolean;
    artwork: File | null;
    artwork_alt: string;
    remove_artwork: boolean;
    og_title: string;
    og_description: string;
    og_image: File | null;
    og_image_alt: string;
    remove_og_image: boolean;
};

const fileInputClass = 'block w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] px-3 py-2 text-xs text-[var(--admin-text-muted)] file:mr-3 file:rounded-md file:border-0 file:bg-[var(--admin-accent-soft)] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--admin-accent)]';
const backgroundPresets = ['#3B82F6', '#18181B', '#7C3AED', '#059669', '#D97706', '#E11D48', '#F4F4F5'];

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

export default function ToolEdit({admin, tool, assets, openGraph, fallbackOpenGraphImage, limits}: Props) {
    const {status} = usePage<{status?: string}>().props;
    const iconInput = useRef<HTMLInputElement>(null);
    const artworkInput = useRef<HTMLInputElement>(null);
    const ogImageInput = useRef<HTMLInputElement>(null);
    const form = useForm<RegistryForm>({
        icon: null,
        icon_background: assets.iconBackground,
        remove_icon: false,
        artwork: null,
        artwork_alt: assets.artworkAlt ?? '',
        remove_artwork: false,
        og_title: openGraph.title ?? '',
        og_description: openGraph.description ?? '',
        og_image: null,
        og_image_alt: openGraph.imageAlt ?? '',
        remove_og_image: false,
    });

    const iconPreview = useObjectUrl(form.data.icon);
    const artworkPreview = useObjectUrl(form.data.artwork);
    const ogPreview = useObjectUrl(form.data.og_image);
    const currentIconUrl = iconPreview ?? (form.data.remove_icon ? null : assets.iconUrl);
    const currentArtworkUrl = artworkPreview ?? (form.data.remove_artwork ? assets.fallbackArtworkUrl : assets.artworkUrl);
    const currentOgImage = ogPreview ?? (form.data.remove_og_image ? fallbackOpenGraphImage : (openGraph.image ?? fallbackOpenGraphImage));
    const host = typeof window === 'undefined' ? 'benchlylabs.test' : window.location.host;
    const hasErrors = Object.keys(form.errors).length > 0;
    const iconBackground = /^#[0-9A-F]{6}$/i.test(form.data.icon_background) ? form.data.icon_background : '#3B82F6';

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform(data => ({
            ...data,
            artwork_alt: data.artwork_alt.trim() === '' ? null : data.artwork_alt.trim(),
            og_title: data.og_title.trim() === '' ? null : data.og_title.trim(),
            og_description: data.og_description.trim() === '' ? null : data.og_description.trim(),
            og_image_alt: data.og_image_alt.trim() === '' ? null : data.og_image_alt.trim(),
        }));
        form.put(`/admin/tools/${tool.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.setData(data => ({...data, icon: null, artwork: null, og_image: null, remove_icon: false, remove_artwork: false, remove_og_image: false}));

                for (const input of [iconInput.current, artworkInput.current, ogImageInput.current]) {
                    if (input) {
                        input.value = '';
                    }
                }
            },
            onFinish: () => form.transform(data => data),
        });
    };

    return <AdminLayout admin={admin} title={`${tool.name} · Tool registry`}>
        <div className="mx-auto w-full max-w-6xl">
            <AdminPageHeader
                title={tool.name}
                description={<>Tool registry · <span className="font-mono text-[12px]">{tool.id}</span> · <Link href={tool.route} target="_blank" className="font-medium text-[var(--admin-accent)] hover:underline">{tool.route}</Link></>}
                actions={<>
                    <AdminButton asChild variant="outline"><Link href="/admin/tools">Back to tools</Link></AdminButton>
                    <AdminButton type="submit" form="tool-registry-form" disabled={form.processing}>{form.processing ? 'Saving…' : 'Save changes'}</AdminButton>
                </>}
            />

            <AdminNotice status={status} error={hasErrors ? 'Please fix the highlighted fields and try again.' : null} className="mt-4"/>

            <form id="tool-registry-form" onSubmit={submit} className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_21rem]">
                <div className="grid gap-3">
                    <SectionCard headingId="icon-heading" title="Icon" description="The uploaded SVG, PNG, or WebP is rendered as-is. Choose the tile background behind it." bodyClassName="p-4 sm:p-5">
                        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_11rem]">
                            <div className="grid gap-4">
                                <Field label="Icon file" htmlFor="tool-icon" error={form.errors.icon} hint={`SVG, PNG, or WebP up to ${limits.iconMaxKilobytes / 1024} MB. Transparent backgrounds work best. SVG files are sanitized. Raster icons must be 16–512 px.`}>
                                    <input ref={iconInput} id="tool-icon" type="file" accept="image/svg+xml,image/png,image/webp,.svg,.png,.webp" onChange={event => {
                                        const file = event.target.files?.[0] ?? null;
                                        form.setData(data => ({...data, icon: file, remove_icon: file ? false : data.remove_icon}));
                                    }} className={fileInputClass}/>
                                </Field>
                                <Field label="Icon background" htmlFor="tool-icon-background" error={form.errors.icon_background} hint="Used wherever this icon appears in a tile, in both light and dark mode.">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <input type="color" aria-label="Pick icon background color" value={iconBackground} onChange={event => form.setData('icon_background', event.target.value.toUpperCase())} className="h-9 w-10 cursor-pointer rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] p-1"/>
                                        <Input id="tool-icon-background" value={form.data.icon_background} onChange={event => form.setData('icon_background', event.target.value.toUpperCase().slice(0, 7))} maxLength={7} placeholder="#3B82F6" className="h-9 min-h-0 w-28 py-1.5 font-mono text-[13px]"/>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {backgroundPresets.map(color => <button key={color} type="button" aria-label={`Use ${color} background`} title={color} onClick={() => form.setData('icon_background', color)} className="size-6 rounded-md border border-black/10 ring-offset-2 transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]" style={{backgroundColor: color}}/>)}
                                        </div>
                                    </div>
                                </Field>
                                {assets.iconIsCustom && <CheckboxField id="remove-icon" label="Remove custom icon" hint="Falls back to the built-in interface icon." checked={form.data.remove_icon} onChange={checked => {
                                    if (checked) {
                                        form.setData(data => ({...data, icon: null, remove_icon: true}));
                                        if (iconInput.current) iconInput.current.value = '';
                                    } else {
                                        form.setData('remove_icon', false);
                                    }
                                }}/>}
                            </div>

                            <div>
                                <p className="text-[11px] font-medium text-[var(--admin-text-muted)]">Preview</p>
                                <div className="mt-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-3">
                                    <div className="flex items-end justify-center gap-3">
                                        <ToolIconTile icon={tool.icon} iconUrl={currentIconUrl} background={form.data.icon_background} size={28} className="size-14" />
                                        <ToolIconTile icon={tool.icon} iconUrl={currentIconUrl} background={form.data.icon_background} size={20} className="size-10"/>
                                        <ToolIconTile icon={tool.icon} iconUrl={currentIconUrl} background={form.data.icon_background} size={16} className="size-8"/>
                                    </div>
                                    <div className="mt-3 rounded-lg border border-white/10 bg-[#17171b] p-3">
                                        <div className="flex items-end justify-center gap-3">
                                            <ToolIconTile icon={tool.icon} iconUrl={currentIconUrl} background={form.data.icon_background} size={28} className="size-14"/>
                                            <ToolIconTile icon={tool.icon} iconUrl={currentIconUrl} background={form.data.icon_background} size={20} className="size-10"/>
                                            <ToolIconTile icon={tool.icon} iconUrl={currentIconUrl} background={form.data.icon_background} size={16} className="size-8"/>
                                        </div>
                                        <p className="mt-3 text-center text-[10px] text-white/50">Dark background preview</p>
                                    </div>
                                    {! currentIconUrl && <p className="mt-3 text-center text-[10px] leading-4 text-[var(--admin-text-muted)]">Built-in fallback icon · foreground contrast {contrastColor(iconBackground)}</p>}
                                </div>
                            </div>
                        </div>
                    </SectionCard>

                    <SectionCard headingId="artwork-heading" title="App artwork" description="The 4:3 card image shown in the Apps workspace and anywhere a tool artwork is used." bodyClassName="p-4 sm:p-5">
                        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_13rem]">
                            <div className="grid gap-4">
                                <Field label="Artwork image" htmlFor="tool-artwork" error={form.errors.artwork} hint={`PNG, JPG, or WebP, 4:3, 400×300–2400×1800 px, up to ${limits.artworkMaxKilobytes / 1024} MB.`}>
                                    <input ref={artworkInput} id="tool-artwork" type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
                                        const file = event.target.files?.[0] ?? null;
                                        form.setData(data => ({...data, artwork: file, remove_artwork: file ? false : data.remove_artwork}));
                                    }} className={fileInputClass}/>
                                </Field>
                                <Field label="Artwork alt text" htmlFor="tool-artwork-alt" error={form.errors.artwork_alt} hint="Optional. Leave empty when the artwork is decorative beside the tool name.">
                                    <Input id="tool-artwork-alt" value={form.data.artwork_alt} onChange={event => form.setData('artwork_alt', event.target.value)} maxLength={200} placeholder="Describe the artwork for screen readers"/>
                                </Field>
                                {assets.artworkIsCustom && <CheckboxField id="remove-artwork" label="Remove custom artwork" hint={assets.fallbackArtworkUrl ? 'Falls back to the existing bundled artwork.' : 'The tool will have no app artwork until a new image is uploaded.'} checked={form.data.remove_artwork} onChange={checked => {
                                    if (checked) {
                                        form.setData(data => ({...data, artwork: null, remove_artwork: true}));
                                        if (artworkInput.current) artworkInput.current.value = '';
                                    } else {
                                        form.setData('remove_artwork', false);
                                    }
                                }}/>}
                            </div>

                            <div>
                                <p className="text-[11px] font-medium text-[var(--admin-text-muted)]">Apps card preview</p>
                                <div className="mt-2 overflow-hidden rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-2">
                                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[var(--admin-border)]">
                                        {currentArtworkUrl
                                            ? <img src={currentArtworkUrl} alt="" className="absolute inset-0 h-full w-full object-cover"/>
                                            : <span className="absolute inset-0 grid place-items-center text-[var(--admin-text-faint)]"><ImageIcon aria-hidden="true" size={26}/></span>}
                                        <ToolIconTile icon={tool.icon} iconUrl={currentIconUrl} background={form.data.icon_background} size={18} className="absolute bottom-2 left-2 size-9"/>
                                    </div>
                                    <p className="mt-2 truncate text-[12px] font-semibold text-[var(--admin-text)]">{tool.name}</p>
                                    <p className="line-clamp-2 text-[10px] leading-4 text-[var(--admin-text-muted)]">{tool.shortDescription}</p>
                                </div>
                            </div>
                        </div>
                    </SectionCard>

                    <SectionCard headingId="og-heading" title="Open Graph" description="The social share image and text for this tool page. Leave fields empty to use the tool title, description, and homepage image." bodyClassName="p-4 sm:p-5">
                        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_15rem]">
                            <div className="grid gap-4">
                                <Field label="Social title" htmlFor="tool-og-title" error={form.errors.og_title} hint="Optional. Overrides the default tool title in social previews.">
                                    <Input id="tool-og-title" value={form.data.og_title} onChange={event => form.setData('og_title', event.target.value)} maxLength={120} placeholder={`${tool.name} | Benchly Labs`}/>
                                </Field>
                                <Field label="Social description" htmlFor="tool-og-description" error={form.errors.og_description} hint="Optional. Overrides the default tool description in social previews.">
                                    <Textarea id="tool-og-description" value={form.data.og_description} onChange={event => form.setData('og_description', event.target.value)} rows={3} maxLength={300} placeholder="Describe what this tool helps visitors do." className="min-h-0 text-[13px]"/>
                                </Field>
                                <Field label="Open Graph image" htmlFor="tool-og-image" error={form.errors.og_image} hint={`Always a separate upload. PNG, JPG, or WebP, 1200×630 ratio, up to ${limits.openGraphMaxKilobytes / 1024} MB.`}>
                                    <input ref={ogImageInput} id="tool-og-image" type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
                                        const file = event.target.files?.[0] ?? null;
                                        form.setData(data => ({...data, og_image: file, remove_og_image: file ? false : data.remove_og_image}));
                                    }} className={fileInputClass}/>
                                </Field>
                                <Field label="Open Graph image alt text" htmlFor="tool-og-image-alt" error={form.errors.og_image_alt} hint="Describes the social image for accessibility and some previews.">
                                    <Input id="tool-og-image-alt" value={form.data.og_image_alt} onChange={event => form.setData('og_image_alt', event.target.value)} maxLength={200} placeholder={`${tool.name} social preview`}/>
                                </Field>
                                {(openGraph.image || form.data.og_image) && <CheckboxField id="remove-og-image" label="Remove custom Open Graph image" hint="Falls back to the homepage default image." checked={form.data.remove_og_image} onChange={checked => {
                                    if (checked) {
                                        form.setData(data => ({...data, og_image: null, remove_og_image: true}));
                                        if (ogImageInput.current) ogImageInput.current.value = '';
                                    } else {
                                        form.setData('remove_og_image', false);
                                    }
                                }}/>}
                            </div>

                            <div>
                                <p className="text-[11px] font-medium text-[var(--admin-text-muted)]">Social card preview</p>
                                <div className="mt-2 overflow-hidden rounded-lg border border-[var(--admin-border)] bg-white">
                                    <img src={currentOgImage} alt="" className="aspect-[1200/630] w-full object-cover"/>
                                    <div className="border-t border-[var(--admin-border)] bg-[var(--admin-panel)] p-3">
                                        <p className="truncate text-[9px] uppercase tracking-wide text-[var(--admin-text-muted)]">{host}{tool.route}</p>
                                        <p className="mt-1 line-clamp-1 text-[12px] font-semibold text-[var(--admin-text)]">{form.data.og_title || `${tool.name} | Benchly Labs`}</p>
                                        <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-[var(--admin-text-muted)]">{form.data.og_description || tool.description}</p>
                                    </div>
                                </div>
                                {openGraph.updatedAt && <p className="mt-2 text-[10px] text-[var(--admin-text-muted)]">Last updated {new Date(openGraph.updatedAt).toLocaleString()}</p>}
                            </div>
                        </div>
                    </SectionCard>

                    <div className="flex justify-end gap-2">
                        <AdminButton asChild variant="outline"><Link href="/admin/tools">Cancel</Link></AdminButton>
                        <AdminButton type="submit" disabled={form.processing}>{form.processing ? 'Saving…' : 'Save changes'}</AdminButton>
                    </div>
                </div>

                <aside className="grid gap-3 xl:sticky xl:top-[4.25rem] xl:self-start">
                    <SectionCard title="Registry details" description="Read-only values from ToolRegistry." bodyClassName="p-4">
                        <dl className="grid gap-3 text-xs">
                            <DetailRow label="Tool ID" value={<span className="font-mono text-[11px]">{tool.id}</span>}/>
                            <DetailRow label="Category" value={tool.category}/>
                            <DetailRow label="Function" value={tool.functionGroup ?? '—'}/>
                            <DetailRow label="Processing" value={tool.processing}/>
                            <DetailRow label="Status" value={<div className="flex flex-wrap justify-end gap-1"><StatusBadge tone={tool.enabled ? 'green' : 'slate'} dot>{tool.enabled ? 'Enabled' : 'Disabled'}</StatusBadge>{tool.featured && <StatusBadge tone="violet">Featured</StatusBadge>}</div>}/>
                        </dl>
                        <div className="mt-4 border-t border-[var(--admin-border)] pt-3">
                            <p className="text-[11px] text-[var(--admin-text-muted)]">{tool.description}</p>
                            <a href={tool.route} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--admin-accent)] hover:underline">
                                Open public tool <ExternalLink aria-hidden="true" size={13}/>
                            </a>
                        </div>
                    </SectionCard>

                    <div className="rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-3.5">
                        <p className="flex items-center gap-2 text-[12px] font-semibold text-[var(--admin-text)]"><CheckCircle2 aria-hidden="true" size={15} className="text-[var(--admin-chart-success)]"/> What happens on save</p>
                        <ul className="mt-2 space-y-1.5 text-[11px] leading-4 text-[var(--admin-text-muted)]">
                            <li>New files go to the configured asset disk and get a fresh hashed URL.</li>
                            <li>Replaced files are removed from storage after the record is saved.</li>
                            <li>Per-tool Open Graph values override the homepage defaults.</li>
                            <li>Tool IDs, routes, handlers, and visibility remain code-owned.</li>
                        </ul>
                    </div>
                </aside>
            </form>
        </div>
    </AdminLayout>;
}

function DetailRow({label, value}: {label: string; value: ReactNode}) {
    return <div className="flex items-start justify-between gap-3">
        <dt className="shrink-0 text-[var(--admin-text-muted)]">{label}</dt>
        <dd className="min-w-0 text-right font-medium text-[var(--admin-text)]">{value}</dd>
    </div>;
}
