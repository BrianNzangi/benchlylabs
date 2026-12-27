import {Link, router, useForm, usePage} from '@inertiajs/react';
import {Bot, ChartNoAxesCombined, Globe, Trash2} from '@/components/icons';
import type {FormEvent} from 'react';
import {AdminButton, AdminEmptyState, AdminMeter, AdminNotice, AdminPageHeader, IdentityCell, RowActions, SectionCard, SummaryCard, SummaryStrip} from '@/components/admin/admin-ui';
import {StatusBadge} from '@/components/admin/status-badge';
import {CheckboxField} from '@/components/ui/checkbox-field';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {Textarea} from '@/components/ui/textarea';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type Referral = {source: string; hits: number};
type PathRow = {path: string; hits: number};
type Check = {
    id: number;
    engine: string;
    prompt: string;
    checked_on: string;
    brand_cited: boolean;
    cited_domains: string[] | null;
    notes: string | null;
    user: {name: string} | null;
};
type Paginator = {data: Check[]; prev_page_url: string | null; next_page_url: string | null};

type Props = {
    admin: AdminIdentity;
    days: number;
    summary: {referrals: number; checks: number; brand_cited_rate: number | null};
    referrals: Referral[];
    topPaths: PathRow[];
    checks: Paginator;
    engines: string[];
    today: string;
};

const number = new Intl.NumberFormat('en');

export default function AiVisibility({admin, days, summary, referrals, topPaths, checks, engines, today}: Props) {
    const {status} = usePage<{status?: string}>().props;
    const form = useForm({
        engine: engines[0] ?? 'ChatGPT',
        prompt: '',
        checked_on: today,
        brand_cited: false,
        cited_domains: '',
        notes: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/admin/ai-visibility', {
            preserveScroll: true,
            onSuccess: () => form.reset('prompt', 'cited_domains', 'notes', 'brand_cited'),
        });
    };

    const remove = (check: Check) => {
        if (window.confirm('Remove this visibility check?')) {
            router.delete(`/admin/ai-visibility/${check.id}`, {preserveScroll: true});
        }
    };

    const maxReferral = Math.max(1, ...referrals.map(row => row.hits));
    const maxPath = Math.max(1, ...topPaths.map(row => row.hits));

    return <AdminLayout admin={admin} title="AI visibility">
        <AdminPageHeader title="AI visibility" description="See visits referred by AI assistants, then log the prompts you check each week and who was cited."/>

        <AdminNotice status={status} className="mt-4"/>

        <SummaryStrip columns={3} className="mt-4">
            <SummaryCard label="AI-referred visits" value={number.format(summary.referrals)} note={`Clicks from assistants in the last ${days} days`} icon={Bot} tone="blue"/>
            <SummaryCard label="Checks logged" value={number.format(summary.checks)} note="Prompts recorded in this period" icon={Globe} tone="violet"/>
            <SummaryCard label="Benchly cited" value={summary.brand_cited_rate === null ? 'No data' : `${summary.brand_cited_rate}%`} note="Share of logged checks where Benchly was named" icon={ChartNoAxesCombined} tone={summary.brand_cited_rate === null ? 'neutral' : summary.brand_cited_rate >= 50 ? 'green' : 'amber'}/>
        </SummaryStrip>

        <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)]">
            <SectionCard headingId="log-check-heading" title="Log a check" description="Ask a category question in an assistant, record whether Benchly was named, and list the sources it cited." bodyClassName="p-4 sm:p-5">
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    <SelectField id="ai-engine" label="Assistant" value={form.data.engine} onValueChange={value => form.setData('engine', value)} options={engines.map(engine => ({value: engine, label: engine}))} error={form.errors.engine}/>
                    <Field label="Date checked" htmlFor="ai-checked-on" error={form.errors.checked_on}>
                        <Input id="ai-checked-on" type="date" value={form.data.checked_on} onChange={event => form.setData('checked_on', event.target.value)} className="h-10 min-h-0 py-1.5 text-[13px]"/>
                    </Field>
                    <Field label="Prompt or question" htmlFor="ai-prompt" error={form.errors.prompt} className="sm:col-span-2">
                        <Textarea id="ai-prompt" rows={3} value={form.data.prompt} onChange={event => form.setData('prompt', event.target.value)} placeholder="What is the best free PDF tool for merging files?" maxLength={500} className="min-h-0 text-[13px]"/>
                    </Field>
                    <Field label="Sources cited" htmlFor="ai-domains" error={form.errors.cited_domains} hint="One domain per line, or separated by commas." className="sm:col-span-2">
                        <Textarea id="ai-domains" rows={2} value={form.data.cited_domains} onChange={event => form.setData('cited_domains', event.target.value)} placeholder="smallpdf.com, ilovepdf.com" className="min-h-0 text-[13px]"/>
                    </Field>
                    <Field label="Notes" htmlFor="ai-notes" error={form.errors.notes} className="sm:col-span-2">
                        <Textarea id="ai-notes" rows={2} value={form.data.notes} onChange={event => form.setData('notes', event.target.value)} placeholder="What the assistant recommended, and how it described each source." maxLength={2000} className="min-h-0 text-[13px]"/>
                    </Field>
                    <CheckboxField id="ai-brand-cited" label="Benchly Labs was named" hint="Tick this when the assistant mentioned or linked to Benchly Labs." checked={form.data.brand_cited} onChange={checked => form.setData('brand_cited', checked)}/>
                    <div className="flex items-end justify-end"><AdminButton type="submit" disabled={form.processing}>{form.processing ? 'Saving…' : 'Save check'}</AdminButton></div>
                </form>
            </SectionCard>

            <div className="grid gap-3">
                <SectionCard title="Referrals by assistant" bodyClassName="p-4 sm:p-5">
                    {referrals.length === 0
                        ? <p className="text-xs leading-5 text-[var(--admin-text-muted)]">No AI referrals recorded yet. Most citations do not produce a click, so use the checks log to track visibility directly.</p>
                        : <dl className="space-y-3">{referrals.map(row => <div key={row.source} className="grid gap-1.5">
                            <div className="flex items-center justify-between gap-3 text-xs"><dt className="truncate font-medium text-[var(--admin-text-secondary)]">{row.source}</dt><dd className="shrink-0 font-semibold tabular-nums text-[var(--admin-text)]">{number.format(row.hits)}</dd></div>
                            <AdminMeter value={row.hits} max={maxReferral} tone="blue"/>
                        </div>)}</dl>}
                </SectionCard>

                <SectionCard title="Most-referred pages" bodyClassName="p-4 sm:p-5">
                    {topPaths.length === 0
                        ? <p className="text-xs leading-5 text-[var(--admin-text-muted)]">Visit paths will appear here once an assistant sends traffic.</p>
                        : <dl className="space-y-3">{topPaths.map(row => <div key={row.path} className="grid gap-1.5">
                            <div className="flex items-center justify-between gap-3 text-xs"><dt className="min-w-0 truncate font-mono text-[var(--admin-text-secondary)]">{row.path}</dt><dd className="shrink-0 font-semibold tabular-nums text-[var(--admin-text)]">{number.format(row.hits)}</dd></div>
                            <AdminMeter value={row.hits} max={maxPath} tone="violet"/>
                        </div>)}</dl>}
                </SectionCard>
            </div>
        </div>

        <SectionCard className="mt-3" headingId="recent-checks-heading" title="Recent checks" description="Logged prompts and whether Benchly was cited." actions={<span className="text-[11px] text-[var(--admin-text-muted)]">{checks.data.length} shown</span>}>
            {checks.data.length === 0
                ? <AdminEmptyState icon={Bot} title="No checks logged in this period" description="Record the first one above."/>
                : <div className="admin-table-scroll">
                    <table className="admin-table min-w-[64rem] text-left">
                        <thead>
                            <tr>
                                <th>Check</th>
                                <th>Prompt and notes</th>
                                <th>Cited domains</th>
                                <th>Outcome</th>
                                <th>Logged by</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>{checks.data.map(check => <tr key={check.id}>
                            <th scope="row" className="whitespace-nowrap">
                                <IdentityCell name={check.engine} meta={check.checked_on} icon={Bot} tone={check.brand_cited ? 'green' : 'neutral'}/>
                            </th>
                            <td className="max-w-md">
                                <p className="line-clamp-2 text-xs leading-5 text-[var(--admin-text-secondary)]">{check.prompt}</p>
                                {check.notes && <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--admin-text-muted)]">{check.notes}</p>}
                            </td>
                            <td className="max-w-48"><span className="block truncate text-xs text-[var(--admin-text-muted)]" title={check.cited_domains?.join(', ')}>{check.cited_domains?.length ? check.cited_domains.join(', ') : '—'}</span></td>
                            <td><StatusBadge tone={check.brand_cited ? 'green' : 'slate'} dot>{check.brand_cited ? 'Benchly cited' : 'Not cited'}</StatusBadge></td>
                            <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{check.user?.name ?? 'An admin'}</td>
                            <td className="text-right">
                                <RowActions label={`Actions for ${check.engine} check on ${check.checked_on}`} actions={[{label: 'Delete check', icon: Trash2, tone: 'danger', onClick: () => remove(check)}]}/>
                            </td>
                        </tr>)}</tbody>
                    </table>
                </div>}

            {(checks.prev_page_url || checks.next_page_url) && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--admin-border)] px-4 py-2.5 sm:px-5">
                <span className="text-xs text-[var(--admin-text-muted)]">Check history</span>
                <div className="flex items-center gap-2">
                    {checks.prev_page_url && <AdminButton asChild variant="outline" size="sm"><Link href={checks.prev_page_url} preserveScroll>Newer checks</Link></AdminButton>}
                    {checks.next_page_url && <AdminButton asChild variant="outline" size="sm"><Link href={checks.next_page_url} preserveScroll>Older checks</Link></AdminButton>}
                </div>
            </div>}
        </SectionCard>
    </AdminLayout>;
}
