import {Form, Link, router} from '@inertiajs/react';
import {Archive, ExternalLink, Eye, FilePenLine, FileText, Pencil, Search, Send} from '@/components/icons';
import {ActionIcon} from '@/components/admin/action-icon';
import {AdminPageHeader} from '@/components/admin/admin-page-header';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';
import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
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

const statusTones: Record<PageStatus, StatusTone> = {
    published: 'green',
    draft: 'slate',
    scheduled: 'amber',
    archived: 'rose',
};

const paginationLabel = (label: string) => label.replace('&laquo;', '‹').replace('&raquo;', '›');

function EmptyState({filtered}: {filtered: boolean}) {
    return <div className="grid justify-items-center gap-3 px-5 py-14 text-center">
        <FileText aria-hidden="true" size={36} className="text-slate-300"/>
        <p className="font-semibold text-slate-800">{filtered ? 'No pages match your filters.' : 'No pages yet.'}</p>
        {filtered
            ? <Link href="/admin/content/pages" className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline">Reset filters</Link>
            : <Link href="/admin/content/pages/create" className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline">Create your first page</Link>}
    </div>;
}

export default function Pages({admin, pages, filters, statuses}: {
    admin: AdminIdentity;
    pages: PaginatedPages;
    filters: Filters;
    statuses: {value: string; label: string}[];
}) {
    const filtered = filters.search !== '' || filters.status !== 'all' || filters.sort !== 'updated' || filters.perPage !== 20;

    return <AdminLayout admin={admin} title="Pages">
        <div className="flex flex-wrap items-start justify-between gap-4">
            <AdminPageHeader title="Pages">Manage standalone informational pages and permanent website content.</AdminPageHeader>
            <Button asChild><Link href="/admin/content/pages/create">New page</Link></Button>
        </div>

        <Form action="/admin/content/pages" method="get" className="mt-6 grid gap-4 rounded-xl border bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_11rem_11rem_8rem_auto] xl:items-end">
            <Field label="Search pages" htmlFor="page-search">
                <span className="relative">
                    <Search aria-hidden="true" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                    <Input id="page-search" name="search" type="search" maxLength={100} defaultValue={filters.search} placeholder="Title or slug" className="pl-10"/>
                </span>
            </Field>
            <SelectField label="Status" name="status" defaultValue={filters.status} options={[
                {value: 'all', label: 'All statuses'},
                ...statuses,
            ]}/>
            <SelectField label="Sort" name="sort" defaultValue={filters.sort} options={[
                {value: 'updated', label: 'Recently updated'},
                {value: 'oldest', label: 'Oldest updated'},
                {value: 'title', label: 'Title A–Z'},
            ]}/>
            <SelectField label="Per page" name="per_page" defaultValue={String(filters.perPage)} options={[10, 20, 50].map(value => ({value: String(value), label: String(value)}))}/>
            <div className="flex flex-wrap gap-2">
                <Button type="submit">Apply</Button>
                {filtered && <Button asChild variant="outline"><Link href="/admin/content/pages">Reset</Link></Button>}
            </div>
        </Form>

        <section aria-labelledby="pages-table-heading" className="mt-6 overflow-hidden rounded-xl border bg-white">
            {pages.data.length === 0 ? <EmptyState filtered={filtered}/> : <div className="overflow-x-auto">
                <table className="w-full min-w-4xl text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                            <th className="px-5 py-3">Title</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Published</th>
                            <th className="px-4 py-3">Updated</th>
                            <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">{pages.data.map(page => <tr key={page.id} className="align-middle">
                        <th scope="row" className="max-w-96 px-5 py-3">
                            <Link href={`/admin/content/pages/${page.id}/edit`} className="block truncate font-semibold text-brand-strong hover:text-brand-ink" title={page.title}>{page.title}</Link>
                            <span className="mt-0.5 block truncate font-mono text-xs text-slate-400" title={page.slug}>{page.slug}</span>
                        </th>
                        <td className="px-4 py-3"><StatusBadge tone={statusTones[page.status]}>{page.status_label}</StatusBadge></td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">{page.published_at_human}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">{page.updated_at_human}</td>
                        <td className="px-5 py-3">
                            <div className="flex flex-wrap justify-end gap-1">
                                <ActionIcon label="Edit page" icon={Pencil} href={`/admin/content/pages/${page.id}/edit`}/>
                                <ActionIcon label="Preview page" icon={Eye} href={`/admin/content/pages/${page.id}/preview`}/>
                                {page.status === 'published' && <ActionIcon label="View live page" icon={ExternalLink} href={page.public_url} external/>}
                                {page.status !== 'published' && <ActionIcon label="Publish now" icon={Send} onClick={() => router.post(`/admin/content/pages/${page.id}/publish`, {}, {preserveScroll: true})}/>}
                                {(page.status === 'published' || page.status === 'scheduled') && <ActionIcon label="Move to draft" icon={FilePenLine} onClick={() => router.post(`/admin/content/pages/${page.id}/draft`, {}, {preserveScroll: true})}/>}
                                {page.status !== 'archived' && <ActionIcon label="Archive page" icon={Archive} tone="danger" onClick={() => {
                                    if (window.confirm('Archive this page?')) {
                                        router.post(`/admin/content/pages/${page.id}/archive`, {}, {preserveScroll: true});
                                    }
                                }}/>}
                            </div>
                        </td>
                    </tr>)}</tbody>
                </table>
            </div>}

            {pages.last_page > 1 && <nav aria-label="Page pagination" className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
                <p className="text-sm text-slate-600">Page {pages.current_page} of {pages.last_page}</p>
                <div className="flex flex-wrap gap-2">{pages.links.map((link, index) => link.url
                    ? <Link key={`${link.label}-${index}`} href={link.url} preserveScroll aria-current={link.active ? 'page' : undefined} className={`grid min-h-10 min-w-10 place-items-center rounded-lg border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${link.active ? 'border-brand-secondary bg-brand-secondary text-white' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}>{paginationLabel(link.label)}</Link>
                    : <span key={`${link.label}-${index}`} aria-disabled="true" className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-slate-200 px-3 text-sm text-slate-400">{paginationLabel(link.label)}</span>)}</div>
            </nav>}
        </section>
    </AdminLayout>;
}
