import {Form} from '@inertiajs/react';
import {CalendarDays, CircleAlert, Download, Gauge, ShieldCheck} from '@/components/icons';
import {useEffect, useState, type ComponentProps} from 'react';
import {AdminPageHeader} from '@/components/admin/admin-page-header';
import {MetricCard} from '@/components/admin/metric-card';
import {Button} from '@/components/ui/button';
import {Calendar} from '@/components/ui/calendar';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type ToolRow = {key: string; name: string; category: string; starts: number; successes: number; failures: number; success_rate: number | null; downloads: number};
type Report = {
    kpis: {successful_operations: number; failed_operations: number; downloads: number; success_rate: number | null};
    trend: {date: string; succeeded: number; failed: number}[];
    categories: {key: string; name: string; operations: number}[];
    tools: ToolRow[];
    outcomes: {succeeded: number; failed: number; processing: number};
    operational_health: {average_duration_ms: number | null; stale_processing: number; cleanup_status: null};
    availability: Record<string, string>;
};

const number = new Intl.NumberFormat('en');
const displayDate = new Intl.DateTimeFormat('en-US', {year: 'numeric', month: '2-digit', day: '2-digit'});

const isoToDate = (value: string): Date => {
    const [year, month, day] = value.split('-').map(Number);

    return new Date(year, month - 1, day);
};

const dateToIso = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function DateField({label, name, value, disabled, onChange}: {label: string; name: string; value: Date; disabled: ComponentProps<typeof Calendar>['disabled']; onChange: (date: Date) => void}) {
    const [open, setOpen] = useState(false);

    return <div className="grid gap-1.5 text-sm font-medium text-slate-700">
        <span>{label}</span>
        <input type="hidden" name={name} value={dateToIso(value)}/>
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button type="button" variant="outline" aria-label={`${label}: ${displayDate.format(value)}`} className="justify-start font-normal">
                    <CalendarDays aria-hidden="true" size={17} className="text-slate-500"/>
                    {displayDate.format(value)}
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
                <Calendar mode="single" required selected={value} defaultMonth={value} disabled={disabled} onSelect={date => {
                    if (date) {
                        onChange(date);
                        setOpen(false);
                    }
                }}/>
            </PopoverContent>
        </Popover>
    </div>;
}

export default function Analytics({admin, filters, report, reportingTimezone, measurementStartedAt}: {admin: AdminIdentity; filters: {preset: string; start: string; end: string}; report: Report; reportingTimezone: string; measurementStartedAt: string}) {
    const maxTrend = Math.max(1, ...report.trend.map(day => day.succeeded + day.failed));
    const hasActivity = report.kpis.successful_operations + report.kpis.failed_operations + report.outcomes.processing > 0;
    const [preset, setPreset] = useState(filters.preset);
    const [start, setStart] = useState(() => isoToDate(filters.start));
    const [end, setEnd] = useState(() => isoToDate(filters.end));

    useEffect(() => {
        setPreset(filters.preset);
        setStart(isoToDate(filters.start));
        setEnd(isoToDate(filters.end));
    }, [filters.preset, filters.start, filters.end]);

    return <AdminLayout admin={admin} title="Analytics">
        <AdminPageHeader title="Analytics">Server-verified operational evidence. Reporting uses {reportingTimezone} day boundaries and began on {measurementStartedAt}.</AdminPageHeader>

        <Form action="/admin/analytics" method="get" className="mt-6 grid gap-4 rounded-xl border bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
            <div className="grid gap-1.5 text-sm font-medium text-slate-700">
                <span>Period</span>
                <input type="hidden" name="preset" value={preset}/>
                <Select value={preset} onValueChange={setPreset}>
                    <SelectTrigger aria-label="Period"><SelectValue/></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="7d">Last 7 days</SelectItem>
                        <SelectItem value="30d">Last 30 days</SelectItem>
                        <SelectItem value="90d">Last 90 days</SelectItem>
                        <SelectItem value="custom">Custom range</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <DateField label="Start date" name="start" value={start} disabled={{after: end}} onChange={date => {
                setStart(date);
                if (date > end) {
                    setEnd(date);
                }
                setPreset('custom');
            }}/>
            <DateField label="End date" name="end" value={end} disabled={{before: start}} onChange={date => {
                setEnd(date);
                if (date < start) {
                    setStart(date);
                }
                setPreset('custom');
            }}/>
            <Button type="submit">Apply</Button>
        </Form>

        <section aria-label="Key performance indicators" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Successful operations" value={number.format(report.kpis.successful_operations)} note="Verified server completions" icon={ShieldCheck}/>
            <MetricCard label="Failed operations" value={number.format(report.kpis.failed_operations)} note="Verified server processing failures" icon={CircleAlert}/>
            <MetricCard label="Measured downloads" value={number.format(report.kpis.downloads)} note="First authorized response delivery per operation" icon={Download}/>
            <MetricCard label="Success rate" value={report.kpis.success_rate === null ? 'Unavailable' : `${report.kpis.success_rate}%`} note="Successes ÷ completed successes and failures" icon={Gauge}/>
        </section>

        {!hasActivity && <div className="mt-6 rounded-xl border border-dashed bg-white p-8 text-center"><h2 className="font-semibold text-brand-heading">No server operation activity in this period</h2><p className="mt-2 text-sm text-slate-600">This is different from metrics whose measurement is not configured.</p></div>}

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <section aria-labelledby="trend-heading" className="rounded-xl border bg-white p-5"><h2 id="trend-heading" className="font-semibold text-brand-heading">Operation trend</h2><p className="mt-1 text-sm text-slate-600">Daily verified successes and failures.</p><div className="mt-5 max-h-80 space-y-2 overflow-y-auto" role="img" aria-label="Daily operation outcomes; exact values are listed beside each bar">{report.trend.map(day => <div key={day.date} className="grid grid-cols-[6.5rem_minmax(0,1fr)_4rem] items-center gap-3 text-xs"><span className="tabular-nums text-slate-600">{day.date}</span><div className="flex h-3 overflow-hidden rounded-full bg-slate-100"><span className="bg-emerald-600" style={{width: `${day.succeeded / maxTrend * 100}%`}}/><span className="bg-rose-600" style={{width: `${day.failed / maxTrend * 100}%`}}/></div><span className="text-right tabular-nums text-slate-600">{day.succeeded} / {day.failed}</span></div>)}</div></section>
            <section aria-labelledby="category-heading" className="rounded-xl border bg-white p-5"><h2 id="category-heading" className="font-semibold text-brand-heading">Category breakdown</h2><p className="mt-1 text-sm text-slate-600">Canonical ToolRegistry categories with measured operations.</p><div className="mt-5 space-y-3">{report.categories.length ? report.categories.map(category => <div key={category.key} className="flex items-center justify-between gap-4 border-b pb-3 last:border-0"><span className="text-sm font-medium text-slate-700">{category.name}</span><span className="tabular-nums text-sm font-semibold text-brand-strong">{number.format(category.operations)}</span></div>) : <p className="text-sm text-slate-500">No measured category activity.</p>}</div></section>
        </div>

        <section aria-labelledby="tools-heading" className="mt-6 overflow-hidden rounded-xl border bg-white"><div className="p-5"><h2 id="tools-heading" className="font-semibold text-brand-heading">Tool performance</h2><p className="mt-1 text-sm text-slate-600">Ordered by measured server operations; ties use tool name.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[46rem] text-left text-sm"><thead className="border-y bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Tool</th><th className="px-4 py-3">Category</th><th className="px-4 py-3 text-right">Starts</th><th className="px-4 py-3 text-right">Succeeded</th><th className="px-4 py-3 text-right">Failed</th><th className="px-4 py-3 text-right">Success rate</th><th className="px-5 py-3 text-right">Downloads</th></tr></thead><tbody className="divide-y">{report.tools.map(tool => <tr key={tool.key}><th scope="row" className="px-5 py-3 font-medium text-brand-strong">{tool.name}</th><td className="px-4 py-3 text-slate-600">{tool.category}</td><td className="px-4 py-3 text-right tabular-nums">{tool.starts}</td><td className="px-4 py-3 text-right tabular-nums">{tool.successes}</td><td className="px-4 py-3 text-right tabular-nums">{tool.failures}</td><td className="px-4 py-3 text-right tabular-nums">{tool.success_rate === null ? '—' : `${tool.success_rate}%`}</td><td className="px-5 py-3 text-right tabular-nums">{tool.downloads}</td></tr>)}</tbody></table></div></section>

        <div className="mt-6 grid gap-6 xl:grid-cols-2"><section className="rounded-xl border bg-white p-5"><h2 className="font-semibold text-brand-heading">Operational health</h2><dl className="mt-4 grid gap-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-600">Average processing duration</dt><dd className="font-semibold tabular-nums">{report.operational_health.average_duration_ms === null ? 'No measured duration' : `${number.format(report.operational_health.average_duration_ms)} ms`}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-600">Processing over 15 minutes</dt><dd className="font-semibold tabular-nums">{report.operational_health.stale_processing}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-600">Cleanup</dt><dd className="text-right font-medium text-amber-700">Unavailable</dd></div></dl></section><section className="rounded-xl border bg-white p-5"><h2 className="font-semibold text-brand-heading">Unavailable measurements</h2><ul className="mt-4 space-y-2 text-sm text-slate-600">{Object.entries(report.availability).map(([key, value]) => <li key={key} className="flex gap-2"><CircleAlert aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-amber-600"/><span><span className="font-medium text-slate-800">{key.replaceAll('_', ' ')}</span> — {value}</span></li>)}</ul></section></div>
    </AdminLayout>;
}
