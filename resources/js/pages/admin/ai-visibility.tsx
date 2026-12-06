import {Link, router, useForm, usePage} from '@inertiajs/react';
import {Bot, ChartNoAxesCombined, Globe, Trash2} from '@/components/icons';
import type {FormEvent} from 'react';
import {AdminPageHeader} from '@/components/admin/admin-page-header';
import {MetricCard} from '@/components/admin/metric-card';
import {Button} from '@/components/ui/button';
import {CheckboxField} from '@/components/ui/checkbox-field';
import {Field} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {Textarea} from '@/components/ui/textarea';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type Referral = {source: string; hits: number};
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
    topPaths: Referral[];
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

    return <AdminLayout admin={admin} title="AI visibility">
        <AdminPageHeader title="AI visibility">See visits referred by AI assistants, then log the prompts you check each week and who was cited.</AdminPageHeader>

        {status && <p className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-900">{status}</p>}

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <MetricCard label="AI-referred visits" value={number.format(summary.referrals)} note={`Clicks from assistants in the last ${days} days.`} icon={Bot}/>
            <MetricCard label="Checks logged" value={number.format(summary.checks)} note="Prompts you recorded in this period." icon={Globe}/>
            <MetricCard label="Benchly cited" value={summary.brand_cited_rate === null ? 'No data' : `${summary.brand_cited_rate}%`} note="Share of logged checks where Benchly was named." icon={ChartNoAxesCombined}/>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <section className="rounded-xl border bg-white p-5">
                <h2 className="text-lg font-bold text-brand-heading">Referrals by assistant</h2>
                {referrals.length === 0
                    ? <p className="mt-3 text-sm leading-6 text-slate-600">No AI referrals recorded yet. Most citations do not produce a click, so use the checks log below to track visibility directly.</p>
                    : <dl className="mt-4 space-y-3">{referrals.map(row => <div key={row.source} className="flex items-center justify-between gap-4 text-sm">
                        <dt className="font-medium text-slate-700">{row.source}</dt>
                        <dd className="font-semibold text-brand-strong">{number.format(row.hits)}</dd>
                    </div>)}</dl>}
            </section>

            <section className="rounded-xl border bg-white p-5">
                <h2 className="text-lg font-bold text-brand-heading">Most-referred pages</h2>
                {topPaths.length === 0
                    ? <p className="mt-3 text-sm leading-6 text-slate-600">Visit paths will appear here once an assistant sends traffic.</p>
                    : <dl className="mt-4 space-y-3">{topPaths.map(row => <div key={row.path} className="flex items-center justify-between gap-4 text-sm">
                        <dt className="min-w-0 truncate font-mono text-slate-700">{row.path}</dt>
                        <dd className="shrink-0 font-semibold text-brand-strong">{number.format(row.hits)}</dd>
                    </div>)}</dl>}
            </section>
        </div>

        <section className="mt-6 rounded-xl border bg-white p-5">
            <h2 className="text-lg font-bold text-brand-heading">Log a check</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">Ask a category question in an assistant, record whether Benchly was named, and list the sources it cited. A weekly check is enough to spot a pattern.</p>
            <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
                <SelectField id="ai-engine" label="Assistant" value={form.data.engine} onValueChange={value => form.setData('engine', value)} options={engines.map(engine => ({value: engine, label: engine}))} error={form.errors.engine}/>
                <Field label="Date checked" htmlFor="ai-checked-on" error={form.errors.checked_on}>
                    <Input id="ai-checked-on" type="date" value={form.data.checked_on} onChange={event => form.setData('checked_on', event.target.value)}/>
                </Field>
                <Field label="Prompt or question" htmlFor="ai-prompt" error={form.errors.prompt} className="sm:col-span-2">
                    <Textarea id="ai-prompt" rows={3} value={form.data.prompt} onChange={event => form.setData('prompt', event.target.value)} placeholder="What is the best free PDF tool for merging files?" maxLength={500}/>
                </Field>
                <Field label="Sources cited" htmlFor="ai-domains" error={form.errors.cited_domains} hint="One domain per line, or separated by commas." className="sm:col-span-2">
                    <Textarea id="ai-domains" rows={2} value={form.data.cited_domains} onChange={event => form.setData('cited_domains', event.target.value)} placeholder="smallpdf.com, ilovepdf.com"/>
                </Field>
                <Field label="Notes" htmlFor="ai-notes" error={form.errors.notes} className="sm:col-span-2">
                    <Textarea id="ai-notes" rows={2} value={form.data.notes} onChange={event => form.setData('notes', event.target.value)} placeholder="What the assistant recommended, and how it described each source." maxLength={2000}/>
                </Field>
                <CheckboxField id="ai-brand-cited" label="Benchly Labs was named" hint="Tick this when the assistant mentioned or linked to Benchly Labs." checked={form.data.brand_cited} onChange={checked => form.setData('brand_cited', checked)}/>
                <div className="flex items-end justify-end"><Button type="submit" disabled={form.processing}>{form.processing ? 'Saving.' : 'Save check'}</Button></div>
            </form>
        </section>

        <section className="mt-6 overflow-hidden rounded-xl border bg-white">
            <div className="flex items-center justify-between gap-4 border-b p-5">
                <h2 className="text-lg font-bold text-brand-heading">Recent checks</h2>
                <span className="text-sm text-slate-500">{checks.data.length} shown</span>
            </div>
            {checks.data.length === 0
                ? <p className="p-5 text-sm leading-6 text-slate-600">No checks logged in this period. Record the first one above.</p>
                : <ul className="divide-y">{checks.data.map(check => <li key={check.id} className="flex items-start gap-4 p-5">
                    <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-brand-strong">
                            <span>{check.engine}</span>
                            <time dateTime={check.checked_on} className="font-normal text-slate-500">{check.checked_on}</time>
                            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${check.brand_cited ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>{check.brand_cited ? 'Benchly cited' : 'Not cited'}</span>
                        </p>
                        <p className="mt-1 text-sm leading-6 text-slate-700">{check.prompt}</p>
                        {check.cited_domains?.length ? <p className="mt-1 text-xs text-slate-500">Cited: {check.cited_domains.join(', ')}</p> : null}
                        {check.notes && <p className="mt-1 text-sm leading-6 text-slate-600">{check.notes}</p>}
                        <p className="mt-1 text-xs text-slate-400">Logged by {check.user?.name ?? 'an admin'}</p>
                    </div>
                    <button type="button" onClick={() => remove(check)} aria-label={`Delete check for ${check.engine} on ${check.checked_on}`} className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"><Trash2 aria-hidden="true" size={16}/></button>
                </li>)}</ul>}
            {(checks.prev_page_url || checks.next_page_url) && <nav aria-label="Visibility check pages" className="flex justify-between gap-4 border-t p-5 text-sm font-semibold">
                {checks.prev_page_url ? <Link href={checks.prev_page_url} preserveScroll className="text-brand-secondary">Newer checks</Link> : <span/>}
                {checks.next_page_url && <Link href={checks.next_page_url} preserveScroll className="text-brand-secondary">Older checks</Link>}
            </nav>}
        </section>
    </AdminLayout>;
}
