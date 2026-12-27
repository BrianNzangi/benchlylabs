import {Link, router, useForm, usePage} from '@inertiajs/react';
import type {FormEvent} from 'react';
import {useEffect, useMemo, useState} from 'react';
import {AdminButton, AdminNotice, AdminPageHeader, SectionCard} from '@/components/admin/admin-ui';
import {StatusBadge} from '@/components/admin/status-badge';
import {CheckboxField} from '@/components/ui/checkbox-field';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {Textarea} from '@/components/ui/textarea';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type AdRecord = {
    id: number;
    name: string;
    provider: string;
    placement: string;
    format: 'image' | 'link' | 'html';
    image_url: string | null;
    image_path: string | null;
    target_url: string | null;
    alt_text: string | null;
    creative_html: string | null;
    is_active: boolean;
    starts_at: string | null;
    ends_at: string | null;
    priority: number;
    clicks: number;
};

type Placement = {id: string; label: string; min_height: number};

type Props = {
    admin: AdminIdentity;
    ad: AdRecord | null;
    mode: 'create' | 'edit';
    placements: Placement[];
    providers: string[];
    formats: string[];
};

type FormData = {
    name: string;
    provider: string;
    placement: string;
    format: 'image' | 'link' | 'html';
    target_url: string;
    image_url: string;
    alt_text: string;
    creative_html: string;
    image: File | null;
    is_active: boolean;
    starts_at: string;
    ends_at: string;
    priority: string;
};

type ParsedCreative = {href: string; src: string; alt: string};

const providerLabels: Record<string, string> = {awin: 'AWIN', custom: 'Custom'};
const formatLabels: Record<string, string> = {image: 'Image', link: 'Text link', html: 'AWIN HTML snippet'};

function toLocalInput(value: string | null): string {
    if (!value) {
        return '';
    }

    const date = new Date(value);
    const pad = (part: number) => String(part).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseCreative(snippet: string): ParsedCreative | null {
    if (snippet.trim() === '' || typeof window === 'undefined') {
        return null;
    }

    const parsed = new DOMParser().parseFromString(snippet, 'text/html');
    const anchor = parsed.querySelector('a[href]');
    const image = anchor?.querySelector('img[src]') ?? parsed.querySelector('img[src]');
    const href = anchor?.getAttribute('href') ?? '';
    const src = image?.getAttribute('src') ?? '';

    if (! href.startsWith('https://') || ! src.startsWith('https://')) {
        return null;
    }

    return {href, src, alt: image?.getAttribute('alt') ?? ''};
}

export default function AdvertisementForm({admin, ad, mode, placements, providers, formats}: Props) {
    const {status} = usePage<{status?: string}>().props;
    const [fileUrl, setFileUrl] = useState<string | null>(null);
    const form = useForm<FormData>({
        name: ad?.name ?? '',
        provider: ad?.provider ?? 'awin',
        placement: ad?.placement ?? placements[0]?.id ?? 'homepage-inline',
        format: ad?.format ?? 'html',
        target_url: ad?.target_url ?? '',
        image_url: ad?.image_url ?? '',
        alt_text: ad?.alt_text ?? '',
        creative_html: ad?.creative_html ?? '',
        image: null,
        is_active: ad?.is_active ?? false,
        starts_at: toLocalInput(ad?.starts_at ?? null),
        ends_at: toLocalInput(ad?.ends_at ?? null),
        priority: String(ad?.priority ?? 0),
    });

    useEffect(() => {
        if (! form.data.image) {
            setFileUrl(null);

            return;
        }

        const url = URL.createObjectURL(form.data.image);
        setFileUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [form.data.image]);

    const creative = useMemo(() => parseCreative(form.data.creative_html), [form.data.creative_html]);
    const placement = placements.find(option => option.id === form.data.placement);
    const previewImage = fileUrl ?? form.data.image_url;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform(data => ({
            ...data,
            target_url: data.target_url.trim() === '' ? null : data.target_url.trim(),
            image_url: data.image_url.trim() === '' ? null : data.image_url.trim(),
            alt_text: data.alt_text.trim() === '' ? null : data.alt_text.trim(),
            creative_html: data.creative_html.trim() === '' ? null : data.creative_html.trim(),
            starts_at: data.starts_at === '' ? null : new Date(data.starts_at).toISOString(),
            ends_at: data.ends_at === '' ? null : new Date(data.ends_at).toISOString(),
            priority: Number(data.priority || 0),
        }));

        const options = {forceFormData: true, preserveScroll: true, onFinish: () => form.transform(data => data)};

        if (mode === 'create') {
            form.post('/admin/ads', options);
        } else {
            form.put(`/admin/ads/${ad?.id}`, options);
        }
    };

    const remove = () => {
        if (ad && confirm(`Delete “${ad.name}”? This cannot be undone.`)) {
            router.delete(`/admin/ads/${ad.id}`);
        }
    };

    const hasErrors = Object.keys(form.errors).length > 0;
    const scheduleLabel = ad?.ends_at && new Date(ad.ends_at).getTime() <= Date.now()
        ? {label: 'Expired', tone: 'rose' as const}
        : !form.data.is_active
            ? {label: 'Inactive', tone: 'slate' as const}
            : form.data.starts_at && new Date(form.data.starts_at).getTime() > Date.now()
                ? {label: 'Scheduled', tone: 'blue' as const}
                : {label: 'Active', tone: 'green' as const};

    return <AdminLayout admin={admin} title={mode === 'create' ? 'Create ad' : 'Edit ad'}>
        <div className="mx-auto w-full max-w-5xl">
        <AdminPageHeader
            title={mode === 'create' ? 'Create ad' : 'Edit ad'}
            description="Paste an AWIN creative or configure an image or text link. Managed ads render with a visible Sponsored label and are always reviewed before activation."
            actions={<>
                <AdminButton asChild variant="outline"><Link href="/admin/ads">Cancel</Link></AdminButton>
                <AdminButton type="submit" form="ad-form" disabled={form.processing}>{form.processing ? 'Saving…' : mode === 'create' ? 'Create ad' : 'Save changes'}</AdminButton>
            </>}
        />

        <AdminNotice status={status} error={hasErrors ? 'Please fix the highlighted fields and try again.' : null} className="mt-4"/>

        <form id="ad-form" onSubmit={submit} className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="grid gap-3">
                <SectionCard headingId="creative-heading" title="Creative" description="Choose the provider, placement, and content format." bodyClassName="p-4 sm:p-5">
                    <div className="grid gap-4">
                        <Field label="Internal name" htmlFor="ad-name" error={form.errors.name}>
                            <Input id="ad-name" value={form.data.name} onChange={event => form.setData('name', event.target.value)} required maxLength={120} placeholder="e.g. Piscifun autumn AWIN banner"/>
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <SelectField id="ad-provider" label="Provider" value={form.data.provider} onValueChange={value => form.setData('provider', value)} options={providers.map(provider => ({value: provider, label: providerLabels[provider] ?? provider}))} error={form.errors.provider} triggerClassName="h-10 min-h-0 py-1.5 text-[13px]"/>
                            <SelectField id="ad-placement" label="Placement" value={form.data.placement} onValueChange={value => form.setData('placement', value)} options={placements.map(option => ({value: option.id, label: option.label}))} error={form.errors.placement} triggerClassName="h-10 min-h-0 py-1.5 text-[13px]"/>
                        </div>
                        <SelectField id="ad-format" label="Format" value={form.data.format} onValueChange={value => form.setData('format', value as FormData['format'])} options={formats.map(format => ({value: format, label: formatLabels[format] ?? format}))} error={form.errors.format} triggerClassName="h-10 min-h-0 py-1.5 text-[13px]"/>

                        {form.data.format === 'html' && <Field label="AWIN snippet" htmlFor="ad-creative" error={form.errors.creative_html} hint="Paste the full AWIN code. Comments, scripts, iframes, event handlers, and unknown hosts are removed or rejected.">
                            <Textarea id="ad-creative" value={form.data.creative_html} onChange={event => form.setData('creative_html', event.target.value)} rows={8} maxLength={20480} spellCheck={false} className="min-h-0 font-mono text-xs" placeholder={'<a rel="sponsored" href="https://www.awin1.com/cread.php?..."><img src="https://www.awin1.com/cshow.php?..." border="0"></a>'}/>
                        </Field>}

                        {form.data.format !== 'html' && <>
                            <Field label="Destination URL" htmlFor="ad-target" error={form.errors.target_url} hint="Must be an absolute HTTPS URL.">
                                <Input id="ad-target" type="url" value={form.data.target_url} onChange={event => form.setData('target_url', event.target.value)} maxLength={2048} placeholder="https://advertiser.example/offer"/>
                            </Field>
                            {form.data.format === 'image' && <>
                                <Field label="Image" htmlFor="ad-image" error={form.errors.image} hint="JPG, PNG, or WebP up to 2 MB. Uploads are renamed randomly.">
                                    <input id="ad-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => form.setData('image', event.target.files?.[0] ?? null)} className="block w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-panel)] px-3 py-2 text-sm text-[var(--admin-text-secondary)] file:mr-3 file:rounded-md file:border-0 file:bg-[var(--admin-accent-soft)] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--admin-accent)]"/>
                                </Field>
                                <Field label="Image URL" htmlFor="ad-image-url" error={form.errors.image_url} hint="Optional alternative to an upload. HTTPS only.">
                                    <Input id="ad-image-url" type="url" value={form.data.image_url} onChange={event => form.setData('image_url', event.target.value)} maxLength={2048} placeholder="https://advertiser.example/banner.png"/>
                                </Field>
                                <Field label="Alt text" htmlFor="ad-alt" error={form.errors.alt_text} hint="Required for image ads and shown by screen readers.">
                                    <Input id="ad-alt" value={form.data.alt_text} onChange={event => form.setData('alt_text', event.target.value)} maxLength={200} placeholder="Describe the creative"/>
                                </Field>
                            </>}
                        </>}
                    </div>
                </SectionCard>

                <SectionCard headingId="schedule-heading" title="Schedule and priority" description="Control when the ad runs and how it competes with other creatives." bodyClassName="p-4 sm:p-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Starts at" htmlFor="ad-starts" error={form.errors.starts_at} hint="Optional. Uses your local time.">
                            <Input id="ad-starts" type="datetime-local" value={form.data.starts_at} onChange={event => form.setData('starts_at', event.target.value)} className="h-10 min-h-0 py-1.5 text-[13px]"/>
                        </Field>
                        <Field label="Ends at" htmlFor="ad-ends" error={form.errors.ends_at} hint="Optional. Ads stop rendering after this time.">
                            <Input id="ad-ends" type="datetime-local" value={form.data.ends_at} onChange={event => form.setData('ends_at', event.target.value)} className="h-10 min-h-0 py-1.5 text-[13px]"/>
                        </Field>
                        <Field label="Priority" htmlFor="ad-priority" error={form.errors.priority} hint="Higher numbers win when several ads target the same placement.">
                            <Input id="ad-priority" type="number" min={0} max={100000} value={form.data.priority} onChange={event => form.setData('priority', event.target.value)} className="h-10 min-h-0 py-1.5 text-[13px]"/>
                        </Field>
                    </div>
                </SectionCard>
            </div>

            <aside className="grid gap-3 xl:sticky xl:top-[4.25rem] xl:self-start">
                <SectionCard headingId="preview-heading" title="Preview" description={placement ? `${placement.label} · ${placement.min_height}px reserved` : 'Choose a placement'} bodyClassName="p-4">
                    <div className="flex min-h-28 flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border border-dashed border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-3" style={{minHeight: Math.min(placement?.min_height ?? 90, 240)}}>
                        <span className="text-[10px] font-semibold uppercase tracking-[.2em] text-[var(--admin-text-faint)]">Sponsored</span>
                        {form.data.format === 'html' && (creative
                            ? <a href={creative.href} rel="sponsored nofollow noopener" target="_blank" className="inline-block max-w-full"><img src={creative.src} alt={creative.alt} className="mx-auto h-auto max-w-full"/></a>
                            : <p className="text-center text-[11px] text-[var(--admin-text-muted)]">{form.data.creative_html.trim() === '' ? 'Paste a snippet to preview it.' : 'This snippet has no valid HTTPS link and image.'}</p>)}
                        {form.data.format === 'image' && (previewImage
                            ? <img src={previewImage} alt={form.data.alt_text || 'Ad preview'} className="mx-auto h-auto max-w-full"/>
                            : <p className="text-center text-[11px] text-[var(--admin-text-muted)]">Upload an image or paste an image URL.</p>)}
                        {form.data.format === 'link' && (form.data.target_url.trim() === ''
                            ? <p className="text-center text-[11px] text-[var(--admin-text-muted)]">Add a destination URL.</p>
                            : <a href={form.data.target_url} rel="sponsored nofollow noopener" target="_blank" className="text-[13px] font-semibold text-[var(--admin-accent)] underline underline-offset-2">{form.data.name || 'Text link ad'}</a>)}
                    </div>
                </SectionCard>

                <SectionCard headingId="status-heading" title="Status" actions={<StatusBadge tone={scheduleLabel.tone} dot>{scheduleLabel.label}</StatusBadge>} bodyClassName="p-4">
                    <div className="grid gap-4">
                        <CheckboxField id="ad-active" label="Active" hint="Inactive ads never render. Activation is immediate after saving." checked={form.data.is_active} onChange={value => form.setData('is_active', value)}/>
                        {ad && <p className="text-[11px] leading-4 text-[var(--admin-text-muted)]">{ad.clicks.toLocaleString()} recorded clicks. No visitor data is stored.</p>}
                        {ad && <AdminButton variant="danger" size="sm" onClick={remove} disabled={form.processing} className="justify-self-start">Delete ad</AdminButton>}
                    </div>
                </SectionCard>
            </aside>
        </form>
        </div>
    </AdminLayout>;
}
