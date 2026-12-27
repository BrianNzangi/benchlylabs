import {Form} from '@inertiajs/react';
import {CalendarDays, CircleAlert, Download, Gauge, ShieldCheck} from '@/components/icons';
import {useEffect, useState, type ComponentProps} from 'react';
import {AdminButton, AdminEmptyState, AdminMeter, AdminPageHeader, MiniBars, SectionCard, SummaryStrip, type AdminTone} from '@/components/admin/admin-ui';
import {MetricCard} from '@/components/admin/metric-card';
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

    return <div className="grid gap-1">
        <span className="text-[11px] font-medium text-[var(--admin-text-muted)]">{label}</span>
        <input type="hidden" name={name} value={dateToIso(value)}/>
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <AdminButton type="button" variant="outline" aria-label={`${label}: ${displayDate.format(value)}`} className="justify-start font-normal">
                    <CalendarDays aria-hidden="true" size={15} className="text-[var(--admin-text-muted)]"/>
                    {displayDate.format(value)}
                </AdminButton>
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
    const maxCategory = Math.max(1, ...report.categories.map(category => category.operations));
    const hasActivity = report.kpis.successful_operations + report.kpis.failed_operations + report.outcomes.processing > 0;
    const [preset, setPreset] = useState(filters.preset);
    const [start, setStart] = useState(() => isoToDate(filters.start));
    const [end, setEnd] = useState(() => isoToDate(filters.end));

    useEffect(() => {
        setPreset(filters.preset);
        setStart(isoToDate(filters.start));
        setEnd(isoToDate(filters.end));
    }, [filters.preset, filters.start, filters.end]);

    const successRateTone: AdminTone = report.kpis.success_rate === null ? 'neutral' : report.kpis.success_rate >= 95 ? 'green' : report.kpis.success_rate >= 85 ? 'amber' : 'red';

    return <AdminLayout admin={admin} title="Analytics">
        <AdminPageHeader title="Analytics" description={`Server-verified operational evidence. Reporting uses ${reportingTimezone} day boundaries and began on ${measurementStartedAt}.`}/>

        <Form action="/admin/analytics" method="get" className="admin-panel mt-4 flex flex-wrap items-end gap-3 p-3 sm:p-4">
            <div className="grid gap-1">
                <span className="text-[11px] font-medium text-[var(--admin-text-muted)]">Period</span>
                <input type="hidden" name="preset" value={preset}/>
                <Select value={preset} onValueChange={setPreset}>
                    <SelectTrigger aria-label="Period" className="h-9 min-h-0 w-40 py-1.5 text-[13px]"><SelectValue/></SelectTrigger>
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
            <AdminButton type="submit">Apply</AdminButton>
        </Form>

        <SummaryStrip className="mt-3">
            <MetricCard label="Successful operations" value={number.format(report.kpis.successful_operations)} note="Verified server completions" icon={ShieldCheck} tone="green" visual={<MiniBars values={report.trend.map(day => day.succeeded)} tone="green"/>}/>
            <MetricCard label="Failed operations" value={number.format(report.kpis.failed_operations)} note="Verified server processing failures" icon={CircleAlert} tone="red" visual={<MiniBars values={report.trend.map(day => day.failed)} tone="red"/>}/>
            <MetricCard label="Measured downloads" value={number.format(report.kpis.downloads)} note="First authorized response delivery" icon={Download} tone="blue"/>
            <MetricCard label="Success rate" value={report.kpis.success_rate === null ? 'Unavailable' : `${report.kpis.success_rate}%`} note="Successes ÷ completed outcomes" icon={Gauge} tone={successRateTone}/>
        </SummaryStrip>

        {!hasActivity && <div className="admin-panel mt-3"><AdminEmptyState icon={Gauge} title="No server operation activity in this period" description="This is different from metrics whose measurement is not configured."/></div>}

        <div className="mt-3 grid gap-3 xl:grid-cols-2">
            <SectionCard headingId="trend-heading" title="Operation trend" description="Daily verified successes and failures." bodyClassName="p-4 sm:p-5">
                {report.trend.length === 0
                    ? <p className="text-xs text-[var(--admin-text-muted)]">No daily activity in this period.</p>
                    : <div className="max-h-80 space-y-2 overflow-y-auto pr-1" role="img" aria-label="Daily operation outcomes; exact values are listed beside each bar">
                        {report.trend.map(day => {
                            const total = day.succeeded + day.failed;
                            const width = (total / maxTrend) * 100;

                            return <div key={day.date} className="grid grid-cols-[5.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-[11px]">
                                <span className="truncate tabular-nums text-[var(--admin-text-muted)]">{day.date}</span>
                                <div className="h-2 overflow-hidden rounded-full bg-[var(--admin-border)]">
                                    <div className="flex h-full overflow-hidden rounded-full" style={{width: `${width}%`}}>
                                        {day.succeeded > 0 && <span style={{flexGrow: day.succeeded, backgroundColor: 'var(--admin-chart-success)'}}/>}
                                        {day.failed > 0 && <span style={{flexGrow: day.failed, backgroundColor: 'var(--admin-chart-danger)'}}/>}
                                    </div>
                                </div>
                                <span className="text-right tabular-nums text-[var(--admin-text-secondary)]">{number.format(day.succeeded)} / {number.format(day.failed)}</span>
                            </div>;
                        })}
                    </div>}
            </SectionCard>

            <SectionCard headingId="category-heading" title="Category breakdown" description="Canonical ToolRegistry categories with measured operations." bodyClassName="p-4 sm:p-5">
                {report.categories.length
                    ? <div className="space-y-3">{report.categories.map(category => <div key={category.key} className="grid gap-1.5">
                        <div className="flex items-center justify-between gap-3">
                            <span className="truncate text-xs font-medium text-[var(--admin-text-secondary)]">{category.name}</span>
                            <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--admin-text)]">{number.format(category.operations)}</span>
                        </div>
                        <AdminMeter value={category.operations} max={maxCategory} tone="blue"/>
                    </div>)}</div>
                    : <p className="text-xs text-[var(--admin-text-muted)]">No measured category activity.</p>}
            </SectionCard>
        </div>

        <SectionCard className="mt-3" headingId="tools-heading" title="Tool performance" description="Ordered by measured server operations; ties use tool name.">
            <div className="admin-table-scroll">
                <table className="admin-table min-w-[50rem] text-left">
                    <thead>
                        <tr>
                            <th>Tool</th>
                            <th>Category</th>
                            <th className="text-right">Starts</th>
                            <th className="text-right">Succeeded</th>
                            <th className="text-right">Failed</th>
                            <th className="text-right">Success rate</th>
                            <th className="text-right">Downloads</th>
                        </tr>
                    </thead>
                    <tbody>{report.tools.map(tool => {
                        const tone: AdminTone = tool.success_rate === null ? 'neutral' : tool.success_rate >= 95 ? 'green' : tool.success_rate >= 85 ? 'amber' : 'red';

                        return <tr key={tool.key}>
                            <th scope="row" className="font-medium">{tool.name}</th>
                            <td><span className="text-xs text-[var(--admin-text-muted)]">{tool.category}</span></td>
                            <td className="text-right tabular-nums">{number.format(tool.starts)}</td>
                            <td className="text-right tabular-nums">{number.format(tool.successes)}</td>
                            <td className="text-right tabular-nums">{number.format(tool.failures)}</td>
                            <td>
                                <div className="flex items-center justify-end gap-2">
                                    <AdminMeter value={tool.success_rate ?? 0} tone={tone} className="hidden w-12 sm:block"/>
                                    <span className="w-10 text-right tabular-nums text-[var(--admin-text-secondary)]">{tool.success_rate === null ? '—' : `${tool.success_rate}%`}</span>
                                </div>
                            </td>
                            <td className="text-right tabular-nums">{number.format(tool.downloads)}</td>
                        </tr>;
                    })}</tbody>
                </table>
            </div>
        </SectionCard>

        <div className="mt-3 grid gap-3 xl:grid-cols-2">
            <SectionCard title="Operational health" bodyClassName="p-4 sm:p-5">
                <dl className="grid gap-0 text-xs">
                    <div className="flex items-center justify-between gap-4 border-b border-[var(--admin-border)] py-2.5 first:pt-0"><dt className="text-[var(--admin-text-muted)]">Average processing duration</dt><dd className="font-medium tabular-nums text-[var(--admin-text)]">{report.operational_health.average_duration_ms === null ? 'No measured duration' : `${number.format(report.operational_health.average_duration_ms)} ms`}</dd></div>
                    <div className="flex items-center justify-between gap-4 border-b border-[var(--admin-border)] py-2.5"><dt className="text-[var(--admin-text-muted)]">Processing over 15 minutes</dt><dd className="font-medium tabular-nums text-[var(--admin-text)]">{report.operational_health.stale_processing}</dd></div>
                    <div className="flex items-center justify-between gap-4 py-2.5 last:pb-0"><dt className="text-[var(--admin-text-muted)]">Cleanup</dt><dd data-tone="amber" className="font-medium text-[var(--admin-tone-text)]">Unavailable</dd></div>
                </dl>
            </SectionCard>
            <SectionCard title="Unavailable measurements" bodyClassName="p-4 sm:p-5">
                <ul className="space-y-2 text-xs leading-5 text-[var(--admin-text-muted)]">{Object.entries(report.availability).map(([key, value]) => <li key={key} className="flex gap-2">
                    <CircleAlert aria-hidden="true" size={15} className="mt-0.5 shrink-0 text-[var(--admin-chart-warning)]"/>
                    <span><span className="font-medium text-[var(--admin-text-secondary)]">{key.replaceAll('_', ' ')}</span> — {value}</span>
                </li>)}</ul>
            </SectionCard>
        </div>
    </AdminLayout>;
}
