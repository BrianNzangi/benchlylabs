import {Link, useForm, usePage} from '@inertiajs/react';
import type {FormEvent} from 'react';
import {AdminButton, AdminNotice, AdminPageHeader, SectionCard} from '@/components/admin/admin-ui';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';
import {CheckboxField} from '@/components/ui/checkbox-field';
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

const sourceTones: Record<Source, StatusTone> = {
    managed: 'amber',
    adsense: 'green',
    none: 'slate',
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
    const hasErrors = Object.keys(form.errors).length > 0;

    return <AdminLayout admin={admin} title="Ad settings">
        <div className="mx-auto w-full max-w-5xl">
        <AdminPageHeader
            title="Ad settings"
            description="Choose how ads are delivered, configure AdSense, and review what visitors currently see in each placement."
            actions={<>
                <AdminButton asChild variant="outline"><Link href="/admin/ads">Manage ads</Link></AdminButton>
                <AdminButton type="submit" form="ad-settings-form" disabled={form.processing}>{form.processing ? 'Saving…' : 'Save settings'}</AdminButton>
            </>}
        />

        <AdminNotice status={status} error={hasErrors ? 'Please fix the highlighted fields and try again.' : null} className="mt-4"/>

        <form id="ad-settings-form" onSubmit={submit} className="mt-4 space-y-3">
            <SectionCard headingId="delivery-heading" title="Delivery" description="Choose whether ads run, which provider powers each placement, and how consent is handled." bodyClassName="p-4 sm:p-5">
                <div className="grid gap-4">
                    <CheckboxField id="ads-enabled" label="Ads enabled" hint="The master switch for every placement." checked={form.data.ads_enabled} onChange={value => form.setData('ads_enabled', value)}/>
                    <SelectField id="ads-provider" label="Provider" value={form.data.provider} onValueChange={value => form.setData('provider', value)} options={providers} error={form.errors.provider} triggerClassName="h-10 min-h-0 py-1.5 text-[13px]"/>
                    <CheckboxField id="consent-required" label="Consent required" hint="Blocks ads and shows the consent banner until a visitor chooses." checked={form.data.consent_required} onChange={value => form.setData('consent_required', value)}/>
                    {adsenseEnabled && form.data.ads_enabled && !form.data.adsense_client.trim() && <p data-tone="amber" className="rounded-lg border border-[var(--admin-tone-border)] bg-[var(--admin-tone-bg)] p-3 text-xs leading-5 text-[var(--admin-tone-text)]">AdSense is selected but no client ID is set, so AdSense placements will stay empty.</p>}
                    {settings.updated_at && <p className="text-[11px] text-[var(--admin-text-muted)]">Last updated {new Date(settings.updated_at).toLocaleString()}</p>}
                </div>
            </SectionCard>

            <SectionCard headingId="adsense-heading" title="AdSense" description={adsenseEnabled ? 'Configure the Google AdSense client, one slot per placement, test mode, and the ads.txt seller record.' : 'Managed ads only.'} bodyClassName="p-4 sm:p-5">
                {adsenseEnabled ? <>
                    <div className="grid gap-4">
                        <Field label="AdSense client ID" htmlFor="adsense-client" error={form.errors.adsense_client} hint="Format: ca-pub- followed by 16 digits.">
                            <Input id="adsense-client" value={form.data.adsense_client} onChange={event => form.setData('adsense_client', event.target.value)} placeholder="ca-pub-1234567890123456" inputMode="text"/>
                        </Field>
                        <div>
                            <p className="text-[13px] font-semibold text-[var(--admin-text)]">Slot ID per placement</p>
                            <p className="mt-0.5 text-[11px] leading-4 text-[var(--admin-text-muted)]">Leave blank to skip AdSense in that placement. Slot IDs are numeric.</p>
                            {form.errors.adsense_slots && <p role="alert" className="mt-1 text-xs font-medium text-[var(--admin-tone-text)]" data-tone="red">{form.errors.adsense_slots}</p>}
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
                        <p className="text-[11px] text-[var(--admin-text-muted)]">ads.txt is served at <a href="/ads.txt" className="font-medium text-[var(--admin-accent)] underline underline-offset-2">/ads.txt</a> when ads and AdSense are enabled.</p>
                    </div>
                </> : <p className="rounded-lg border border-dashed border-[var(--admin-border)] bg-[var(--admin-panel-muted)] p-4 text-xs leading-5 text-[var(--admin-text-muted)]">Managed ads only. Switch the provider to “Google AdSense” or “Both” to configure the client ID, slots, test mode, and ads.txt record. Your existing AdSense values are kept for when you switch back.</p>}
            </SectionCard>

            <SectionCard headingId="placements-heading" title="Resolved placements" description="What visitors see right now. Managed ads win ties, then AdSense, otherwise nothing.">
                <div className="admin-table-scroll">
                    <table className="admin-table min-w-[36rem] text-left">
                        <thead>
                            <tr><th>Placement</th><th>Reserved height</th><th>Resolved source</th>{adsenseEnabled && <th>AdSense slot</th>}</tr>
                        </thead>
                        <tbody>
                            {placements.map(placement => {
                                const source = sources[placement.id] ?? 'none';

                                return <tr key={placement.id}>
                                    <th scope="row" className="font-medium">{placement.label}</th>
                                    <td className="tabular-nums">{placement.min_height}px</td>
                                    <td><StatusBadge tone={sourceTones[source]} dot>{sourceLabels[source]}</StatusBadge></td>
                                    {adsenseEnabled && <td className="font-mono text-[11px] text-[var(--admin-text-muted)]">{form.data.adsense_slots[placement.id] || '—'}</td>}
                                </tr>;
                            })}
                        </tbody>
                    </table>
                </div>
            </SectionCard>

            <div className="flex justify-end gap-2 pt-1">
                <AdminButton type="submit" disabled={form.processing}>{form.processing ? 'Saving…' : 'Save settings'}</AdminButton>
            </div>
        </form>
        </div>
    </AdminLayout>;
}
