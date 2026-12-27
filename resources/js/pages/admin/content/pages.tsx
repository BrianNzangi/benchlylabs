import {Form, Link, router} from '@inertiajs/react';
import {Archive, CheckCircle2, Clock3, ExternalLink, Eye, FilePenLine, FileText, Pencil, Plus, Search, Send} from '@/components/icons';
import {AdminButton, AdminEmptyState, AdminPageHeader, AdminPagination, IdentityCell, RowActions, SectionCard, SummaryCard, SummaryStrip} from '@/components/admin/admin-ui';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type PageStatus = 'draft' | 'published' | 'scheduled' | 'archived';

type PageRow = {
    id: number;
    title: string;
    slug: string;
    status: PageStatus;
    status_label: string;
    published_at_human: string;
    updated_at_human: string;
    public_url: string;
};

type PaginationLink = {url: string | null; label: string; active: boolean};
type PaginatedPages = {
    data: PageRow[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    per_page: number;
    links: PaginationLink[];
};
type Filters = {search: string; status: string; sort: string; perPage: number};
type Summary = {total: number; published: number; draft: number; scheduled: number; archived: number};

const statusTones: Record<PageStatus, StatusTone> = {
    published: 'green',
    draft: 'slate',
    scheduled: 'amber',
    archived: 'rose',
};

export default function Pages({admin, pages, filters, statuses, summary}: {
    admin: AdminIdentity;
    pages: PaginatedPages;
    filters: Filters;
    statuses: {value: string; label: string}[];
    summary: Summary;
}) {
    const filtered = filters.search !== '' || filters.status !== 'all' || filters.sort !== 'updated' || filters.perPage !== 20;

    return <AdminLayout admin={admin} title="Pages">
        <AdminPageHeader
            title="Pages"
            description="Manage standalone informational pages and permanent website content."
            actions={<AdminButton asChild><Link href="/admin/content/pages/create"><Plus aria-hidden="true" size={15}/>New page</Link></AdminButton>}
        />

        <SectionCard
            className="mt-4"
            headingId="pages-table-heading"
            title="All pages"
            description={`${pages.total} ${pages.total === 1 ? 'page' : 'pages'} matching the current view`}
            actions={pages.total > 0 && <span className="text-[11px] text-[var(--admin-text-muted)]">Showing {pages.from}–{pages.to}</span>}
        >
            <div className="p-3 sm:p-4">
                <SummaryStrip>
                    <SummaryCard label="Total pages" value={summary.total.toLocaleString()} note={`${summary.archived.toLocaleString()} archived`} icon={FileText} tone="blue"/>
                    <SummaryCard label="Published" value={summary.published.toLocaleString()} note="Live on the public site" icon={CheckCircle2} tone="green"/>
                    <SummaryCard label="Drafts" value={summary.draft.toLocaleString()} note="Private until published" icon={FilePenLine} tone="amber"/>
                    <SummaryCard label="Scheduled" value={summary.scheduled.toLocaleString()} note="Queued for future release" icon={Clock3} tone="violet"/>
                </SummaryStrip>
            </div>

            <Form action="/admin/content/pages" method="get" className="flex flex-wrap items-center gap-2 border-y border-[var(--admin-border)] bg-[var(--admin-panel-muted)] px-3 py-2.5 sm:px-4">
                <div className="relative min-w-0 flex-1 basis-52 sm:max-w-64">
                    <label htmlFor="page-search" className="sr-only">Search pages</label>
                    <Search aria-hidden="true" size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)]"/>
                    <Input id="page-search" name="search" type="search" maxLength={100} defaultValue={filters.search} placeholder="Title or slug" className="h-9 min-h-0 py-1.5 pl-8 text-[13px]"/>
                </div>
                <SelectField ariaLabel="Status" name="status" defaultValue={filters.status} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[8.5rem] shrink-0" options={[
                    {value: 'all', label: 'All statuses'},
                    ...statuses,
                ]}/>
                <SelectField ariaLabel="Sort" name="sort" defaultValue={filters.sort} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[9.5rem] shrink-0" options={[
                    {value: 'updated', label: 'Recently updated'},
                    {value: 'oldest', label: 'Oldest updated'},
                    {value: 'title', label: 'Title A–Z'},
                ]}/>
                <SelectField ariaLabel="Rows per page" name="per_page" defaultValue={String(filters.perPage)} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[5.5rem] shrink-0" options={[10, 20, 50].map(value => ({value: String(value), label: `${value} / page`}))}/>
                <div className="ml-auto flex shrink-0 items-center gap-2">
                    <AdminButton type="submit">Apply</AdminButton>
                    {filtered && <AdminButton asChild variant="ghost"><Link href="/admin/content/pages">Reset</Link></AdminButton>}
                </div>
            </Form>

            {pages.data.length === 0
                ? <AdminEmptyState
                    icon={FileText}
                    title={filtered ? 'No pages match your filters.' : 'No pages yet.'}
                    action={filtered
                        ? <Link href="/admin/content/pages" className="text-xs font-medium text-[var(--admin-accent)] hover:underline">Reset filters</Link>
                        : <Link href="/admin/content/pages/create" className="text-xs font-medium text-[var(--admin-accent)] hover:underline">Create your first page</Link>}
                />
                : <div className="admin-table-scroll">
                    <table className="admin-table min-w-[52rem] text-left">
                        <thead>
                            <tr>
                                <th>Page</th>
                                <th>Status</th>
                                <th>Published</th>
                                <th>Updated</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>{pages.data.map(page => <tr key={page.id}>
                            <th scope="row" className="max-w-96">
                                <IdentityCell icon={FileText} tone="blue" name={page.title} meta={page.slug} href={`/admin/content/pages/${page.id}/edit`}/>
                            </th>
                            <td><StatusBadge tone={statusTones[page.status]} dot>{page.status_label}</StatusBadge></td>
                            <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{page.published_at_human}</td>
                            <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{page.updated_at_human}</td>
                            <td className="text-right">
                                <RowActions
                                    label={`Actions for ${page.title}`}
                                    actions={[
                                        {label: 'Edit page', icon: Pencil, href: `/admin/content/pages/${page.id}/edit`},
                                        {label: 'Preview', icon: Eye, href: `/admin/content/pages/${page.id}/preview`},
                                        ...(page.status === 'published' ? [{label: 'View live', icon: ExternalLink, href: page.public_url, external: true}] : []),
                                        ...(page.status !== 'published' ? [{label: 'Publish now', icon: Send, onClick: () => router.post(`/admin/content/pages/${page.id}/publish`, {}, {preserveScroll: true})}] : []),
                                        ...(page.status === 'published' || page.status === 'scheduled' ? [{label: 'Move to draft', icon: FilePenLine, onClick: () => router.post(`/admin/content/pages/${page.id}/draft`, {}, {preserveScroll: true})}] : []),
                                        ...(page.status !== 'archived' ? [{label: 'Archive', icon: Archive, tone: 'danger' as const, onClick: () => {
                                            if (window.confirm('Archive this page?')) {
                                                router.post(`/admin/content/pages/${page.id}/archive`, {}, {preserveScroll: true});
                                            }
                                        }}] : []),
                                    ]}
                                />
                            </td>
                        </tr>)}</tbody>
                    </table>
                </div>}

            <AdminPagination label="Page pagination" links={pages.links} summary={pages.total === 0 ? 'No pages' : `Showing ${pages.from ?? 0}–${pages.to ?? 0} of ${pages.total}`}/>
        </SectionCard>
    </AdminLayout>;
}
