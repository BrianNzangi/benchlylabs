import {Form, Link, router} from '@inertiajs/react';
import {Archive, CheckCircle2, Clock3, ExternalLink, Eye, FilePenLine, FileText, Pencil, Plus, Search, Send} from '@/components/icons';
import {AdminButton, AdminEmptyState, AdminPageHeader, AdminPagination, RowActions, SectionCard, SummaryCard, SummaryStrip} from '@/components/admin/admin-ui';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';
import {Input} from '@/components/ui/input';
import {SelectField} from '@/components/ui/select-field';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type ArticleStatus = 'draft' | 'published' | 'scheduled' | 'archived';

type ArticleRow = {
    id: number;
    title: string;
    slug: string;
    status: ArticleStatus;
    status_label: string;
    category: {id: number; name: string; slug: string} | null;
    featured_image_url: string | null;
    published_at_human: string;
    updated_at_human: string;
    public_url: string;
};

type PaginationLink = {url: string | null; label: string; active: boolean};
type PaginatedArticles = {
    data: ArticleRow[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    per_page: number;
    links: PaginationLink[];
};
type Filters = {search: string; category: string; status: string; sort: string; perPage: number};
type Summary = {total: number; published: number; draft: number; scheduled: number; archived: number};

const statusTones: Record<ArticleStatus, StatusTone> = {
    published: 'green',
    draft: 'slate',
    scheduled: 'amber',
    archived: 'rose',
};

export default function Articles({admin, articles, categories, filters, statuses, summary}: {
    admin: AdminIdentity;
    articles: PaginatedArticles;
    categories: {id: number; name: string}[];
    filters: Filters;
    statuses: {value: string; label: string}[];
    summary: Summary;
}) {
    const filtered = filters.search !== '' || filters.category !== 'all' || filters.status !== 'all' || filters.sort !== 'updated' || filters.perPage !== 20;

    return <AdminLayout admin={admin} title="Articles">
        <AdminPageHeader
            title="Articles"
            description="Create and manage guides, tutorials, and educational content."
            actions={<AdminButton asChild><Link href="/admin/content/articles/create"><Plus aria-hidden="true" size={15}/>New article</Link></AdminButton>}
        />

        <SectionCard
            className="mt-4"
            headingId="articles-table-heading"
            title="All articles"
            description={`${articles.total} ${articles.total === 1 ? 'article' : 'articles'} matching the current view`}
            actions={articles.total > 0 && <span className="text-[11px] text-[var(--admin-text-muted)]">Showing {articles.from}–{articles.to}</span>}
        >
            <div className="p-3 sm:p-4">
                <SummaryStrip>
                    <SummaryCard label="Total articles" value={summary.total.toLocaleString()} note={`${summary.archived.toLocaleString()} archived`} icon={FileText} tone="blue"/>
                    <SummaryCard label="Published" value={summary.published.toLocaleString()} note="Live on the public blog" icon={CheckCircle2} tone="green"/>
                    <SummaryCard label="Drafts" value={summary.draft.toLocaleString()} note="Private until published" icon={FilePenLine} tone="amber"/>
                    <SummaryCard label="Scheduled" value={summary.scheduled.toLocaleString()} note="Queued for future release" icon={Clock3} tone="violet"/>
                </SummaryStrip>
            </div>

            <Form action="/admin/content/articles" method="get" className="flex flex-wrap items-center gap-2 border-y border-[var(--admin-border)] bg-[var(--admin-panel-muted)] px-3 py-2.5 sm:px-4">
                <div className="relative min-w-0 flex-1 basis-52 sm:max-w-64">
                    <label htmlFor="article-search" className="sr-only">Search articles</label>
                    <Search aria-hidden="true" size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)]"/>
                    <Input id="article-search" name="search" type="search" maxLength={100} defaultValue={filters.search} placeholder="Title or slug" className="h-9 min-h-0 py-1.5 pl-8 text-[13px]"/>
                </div>
                <SelectField ariaLabel="Category" name="category" defaultValue={filters.category} triggerClassName="h-9 min-h-0 py-1.5 text-[13px]" className="w-[9.5rem] shrink-0" options={[
                    {value: 'all', label: 'All categories'},
                    ...categories.map(category => ({value: String(category.id), label: category.name})),
                ]}/>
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
                    {filtered && <AdminButton asChild variant="ghost"><Link href="/admin/content/articles">Reset</Link></AdminButton>}
                </div>
            </Form>

            {articles.data.length === 0
                ? <AdminEmptyState
                    icon={FileText}
                    title={filtered ? 'No articles match your filters.' : 'No articles yet.'}
                    action={filtered
                        ? <Link href="/admin/content/articles" className="text-xs font-medium text-[var(--admin-accent)] hover:underline">Reset filters</Link>
                        : <Link href="/admin/content/articles/create" className="text-xs font-medium text-[var(--admin-accent)] hover:underline">Create your first article</Link>}
                />
                : <div className="admin-table-scroll">
                    <table className="admin-table min-w-[64rem] text-left">
                        <thead>
                            <tr>
                                <th>Article</th>
                                <th>Category</th>
                                <th>Status</th>
                                <th>Published</th>
                                <th>Updated</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>{articles.data.map(article => <tr key={article.id}>
                            <th scope="row" className="max-w-80">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    {article.featured_image_url
                                        ? <img src={article.featured_image_url} alt="" loading="lazy" className="h-8 w-12 shrink-0 rounded-md border border-[var(--admin-border)] object-cover"/>
                                        : <span data-tone="blue" className="admin-icon-tile"><FileText aria-hidden="true" size={14}/></span>}
                                    <div className="min-w-0">
                                        <Link href={`/admin/content/articles/${article.id}/edit`} className="block truncate text-[13px] font-medium text-[var(--admin-text)] transition hover:text-[var(--admin-accent)]" title={article.title}>{article.title}</Link>
                                        <span className="mt-0.5 block truncate font-mono text-[10px] text-[var(--admin-text-muted)]" title={article.slug}>{article.slug}</span>
                                    </div>
                                </div>
                            </th>
                            <td>{article.category ? <StatusBadge tone="blue">{article.category.name}</StatusBadge> : <StatusBadge tone="slate">Uncategorized</StatusBadge>}</td>
                            <td><StatusBadge tone={statusTones[article.status]} dot>{article.status_label}</StatusBadge></td>
                            <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{article.published_at_human}</td>
                            <td className="whitespace-nowrap text-xs text-[var(--admin-text-muted)]">{article.updated_at_human}</td>
                            <td className="text-right">
                                <RowActions
                                    label={`Actions for ${article.title}`}
                                    actions={[
                                        {label: 'Edit article', icon: Pencil, href: `/admin/content/articles/${article.id}/edit`},
                                        {label: 'Preview', icon: Eye, href: `/admin/content/articles/${article.id}/preview`},
                                        ...(article.status === 'published' ? [{label: 'View live', icon: ExternalLink, href: article.public_url, external: true}] : []),
                                        ...(article.status !== 'published' ? [{label: 'Publish now', icon: Send, onClick: () => router.post(`/admin/content/articles/${article.id}/publish`, {}, {preserveScroll: true})}] : []),
                                        ...(article.status === 'published' || article.status === 'scheduled' ? [{label: 'Move to draft', icon: FilePenLine, onClick: () => router.post(`/admin/content/articles/${article.id}/draft`, {}, {preserveScroll: true})}] : []),
                                        ...(article.status !== 'archived' ? [{label: 'Archive', icon: Archive, tone: 'danger' as const, onClick: () => {
                                            if (window.confirm('Archive this article?')) {
                                                router.post(`/admin/content/articles/${article.id}/archive`, {}, {preserveScroll: true});
                                            }
                                        }}] : []),
                                    ]}
                                />
                            </td>
                        </tr>)}</tbody>
                    </table>
                </div>}

            <AdminPagination label="Article pagination" links={articles.links} summary={articles.total === 0 ? 'No articles' : `Showing ${articles.from ?? 0}–${articles.to ?? 0} of ${articles.total}`}/>
        </SectionCard>
    </AdminLayout>;
}
