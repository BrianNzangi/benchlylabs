import {Link, useForm, usePage} from '@inertiajs/react';
import type {FormEvent} from 'react';
import {CheckboxField} from '@/components/ui/checkbox-field';
import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type Placement = {id: string; label: string; min_height: number};
type Source = 'managed' | 'adsense' | 'none';

type AdSettings = {
    ads_enabled: boolean;
    provider: string;
    adsense_client: string | null;
    adsense_slots: Record<string, string>;
    adsense_test_mode: boolean;
    consent_required: boolean;
    ads_txt_publisher: string | null;
    updated_at: string | null;
};

type Props = {
    admin: AdminIdentity;
    settings: AdSettings;
    placements: Placement[];
    sources: Record<string, Source>;
};

const providers = [
    {value: 'adsense', label: 'Google AdSense'},
    {value: 'managed', label: 'Managed ads only'},
    {value: 'both', label: 'Both (managed ads take priority)'},
];

const sourceLabels: Record<Source, string> = {
    managed: 'Managed ad',
    adsense: 'AdSense',
    none: 'Nothing',
};

const sourceStyles: Record<Source, string> = {
    managed: 'bg-amber-50 text-amber-800',
    adsense: 'bg-emerald-50 text-emerald-800',
    none: 'bg-slate-100 text-slate-600',
};

export default function AdSettingsPage({admin, settings, placements, sources}: Props) {
    const {status} = usePage<{status?: string}>().props;
    const form = useForm({
        ads_enabled: settings.ads_enabled,
        provider: settings.provider,
        adsense_client: settings.adsense_client ?? '',
        adsense_slots: placements.reduce<Record<string, string>>((slots, placement) => {
            slots[placement.id] = settings.adsense_slots[placement.id] ?? '';

            return slots;
        }, {}),
        adsense_test_mode: settings.adsense_test_mode,
        consent_required: settings.consent_required,
        ads_txt_publisher: settings.ads_txt_publisher ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform(data => ({
            ...data,
            adsense_client: data.adsense_client.trim() === '' ? null : data.adsense_client.trim(),
            ads_txt_publisher: data.ads_txt_publisher.trim() === '' ? null : data.ads_txt_publisher.trim(),
        }));
        form.put('/admin/ads/settings', {preserveScroll: true, onFinish: () => form.transform(data => data)});
    };

    const adsenseEnabled = form.data.provider === 'adsense' || form.data.provider === 'both';

    return <AdminLayout admin={admin} title="Ad settings">
        <div className="mx-auto w-full max-w-3xl">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><Link href="/admin/ads" className="hover:text-slate-800">Ads</Link> <span aria-hidden="true">/</span> <span aria-current="page">Settings</span></nav>

            <div className="mt-3 flex items-start justify-between gap-3 sm:gap-4">
                <div className="min-w-0 flex-1">
                    <h1 className="text-2xl font-bold text-brand-heading">Ad settings</h1>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <Button asChild variant="outline" size="sm"><Link href="/admin/ads">Manage ads</Link></Button>
                    <Button type="submit" form="ad-settings-form" size="sm" disabled={form.processing}>{form.processing ? 'Saving…' : 'Save settings'}</Button>
                </div>
            </div>

            {status && <p role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{status}</p>}
            {Object.keys(form.errors).length > 0 && <p role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">Please fix the highlighted fields and try again.</p>}

            <form id="ad-settings-form" onSubmit={submit} className="mt-6 max-w-3xl space-y-6">
                <section aria-labelledby="delivery-heading" className="rounded-xl border bg-white p-5 sm:p-6">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Step 1</p>
                    <h2 id="delivery-heading" className="mt-1 text-lg font-bold text-brand-heading">Delivery</h2>
                    <p className="mt-1 text-sm text-slate-600">Choose whether ads run, which provider powers each placement, and how consent is handled.</p>
                    <div className="mt-4 grid gap-4">
                        <CheckboxField id="ads-enabled" label="Ads enabled" hint="The master switch for every placement." checked={form.data.ads_enabled} onChange={value => form.setData('ads_enabled', value)}/>
                        <SelectField id="ads-provider" label="Provider" value={form.data.provider} onValueChange={value => form.setData('provider', value)} options={providers} error={form.errors.provider}/>
                        <CheckboxField id="consent-required" label="Consent required" hint="Blocks ads and shows the consent banner until a visitor chooses." checked={form.data.consent_required} onChange={value => form.setData('consent_required', value)}/>
                        {adsenseEnabled && form.data.ads_enabled && !form.data.adsense_client.trim() && <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">AdSense is selected but no client ID is set, so AdSense placements will stay empty.</p>}
                        {settings.updated_at && <p className="text-xs text-slate-500">Last updated {new Date(settings.updated_at).toLocaleString()}</p>}
                        <div className="border-t pt-4"><Button type="submit" disabled={form.processing}>{form.processing ? 'Saving…' : 'Save settings'}</Button></div>
                    </div>
                </section>

                <section aria-labelledby="adsense-heading" className="rounded-xl border bg-white p-5 sm:p-6">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Step 2</p>
                    <h2 id="adsense-heading" className="mt-1 text-lg font-bold text-brand-heading">AdSense</h2>
                    {adsenseEnabled ? <>
                        <p className="mt-1 text-sm text-slate-600">Configure the Google AdSense client, one slot per placement, test mode, and the ads.txt seller record.</p>
                        <div className="mt-4 grid gap-5">
                            <Field label="AdSense client ID" htmlFor="adsense-client" error={form.errors.adsense_client} hint="Format: ca-pub- followed by 16 digits.">
                                <Input id="adsense-client" value={form.data.adsense_client} onChange={event => form.setData('adsense_client', event.target.value)} placeholder="ca-pub-1234567890123456" inputMode="text"/>
                            </Field>
                            <div>
                                <p className="text-sm font-semibold text-slate-700">Slot ID per placement</p>
                                <p className="mt-1 text-xs text-slate-500">Leave blank to skip AdSense in that placement. Slot IDs are numeric.</p>
                                {form.errors.adsense_slots && <p role="alert" className="mt-1 text-sm font-medium text-rose-700">{form.errors.adsense_slots}</p>}
                                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                                    {placements.map(placement => <Field key={placement.id} label={placement.label} htmlFor={`slot-${placement.id}`} error={form.errors[`adsense_slots.${placement.id}`]} hint={`${placement.min_height}px reserved`}>
                                        <Input id={`slot-${placement.id}`} value={form.data.adsense_slots[placement.id] ?? ''} onChange={event => form.setData('adsense_slots', {...form.data.adsense_slots, [placement.id]: event.target.value})} inputMode="numeric" placeholder="e.g. 1234567890"/>
                                    </Field>)}
                                </div>
                            </div>
                            <CheckboxField id="adsense-test-mode" label="AdSense test mode" hint="Adds data-adtest=on to every unit. Turn this off for production." checked={form.data.adsense_test_mode} onChange={value => form.setData('adsense_test_mode', value)}/>
                            <Field label="ads.txt publisher ID" htmlFor="ads-txt-publisher" error={form.errors.ads_txt_publisher} hint="google.com seller record. Defaults to the AdSense client ID without the ca- prefix.">
                                <Input id="ads-txt-publisher" value={form.data.ads_txt_publisher} onChange={event => form.setData('ads_txt_publisher', event.target.value)} placeholder="pub-1234567890123456"/>
                            </Field>
                            <p className="text-xs text-slate-500">ads.txt is served at <a href="/ads.txt" className="font-semibold text-[var(--link)] underline underline-offset-2">/ads.txt</a> when ads and AdSense are enabled.</p>
                        </div>
                    </> : <p className="mt-3 rounded-lg border border-dashed bg-slate-50 p-4 text-sm leading-6 text-slate-600">Managed ads only. Switch the provider to “Google AdSense” or “Both” to configure the client ID, slots, test mode, and ads.txt record. Your existing AdSense values are kept for when you switch back.</p>}
                </section>

                <section aria-labelledby="placements-heading" className="rounded-xl border bg-white p-5 sm:p-6">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Step 3</p>
                    <h2 id="placements-heading" className="mt-1 text-lg font-bold text-brand-heading">Resolved placements</h2>
                    <p className="mt-1 text-xs text-slate-500">What visitors see right now. Managed ads win ties, then AdSense, otherwise nothing.</p>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b text-xs uppercase tracking-wide text-slate-500">
                                <tr><th className="py-2 pr-4">Placement</th><th className="py-2 pr-4">Reserved height</th><th className="py-2 pr-4">Resolved source</th>{adsenseEnabled && <th className="py-2">AdSense slot</th>}</tr>
                            </thead>
                            <tbody>
                                {placements.map(placement => {
                                    const source = sources[placement.id] ?? 'none';

                                    return <tr key={placement.id} className="border-b last:border-0">
                                        <td className="py-2 pr-4 font-medium text-slate-800">{placement.label}</td>
                                        <td className="py-2 pr-4 text-slate-600">{placement.min_height}px</td>
                                        <td className="py-2 pr-4"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${sourceStyles[source]}`}>{sourceLabels[source]}</span></td>
                                        {adsenseEnabled && <td className="py-2 text-slate-600">{form.data.adsense_slots[placement.id] || '—'}</td>}
                                    </tr>;
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            </form>
        </div>
    </AdminLayout>;
}
