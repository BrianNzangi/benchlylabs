import {Form, Link, router} from '@inertiajs/react';
import {Archive, ExternalLink, Eye, FilePenLine, FileText, Image as ImageIcon, Pencil, Search, Send} from '@/components/icons';
import {ActionIcon} from '@/components/admin/action-icon';
import {AdminPageHeader} from '@/components/admin/admin-page-header';
import {StatusBadge, type StatusTone} from '@/components/admin/status-badge';
import {Button} from '@/components/ui/button';
import {Field} from '@/components/ui/field';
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

const statusTones: Record<ArticleStatus, StatusTone> = {
    published: 'green',
    draft: 'slate',
    scheduled: 'amber',
    archived: 'rose',
};

const paginationLabel = (label: string) => label.replace('&laquo;', '‹').replace('&raquo;', '›');

function EmptyState({filtered}: {filtered: boolean}) {
    return <div className="grid justify-items-center gap-3 px-5 py-14 text-center">
        <FileText aria-hidden="true" size={36} className="text-slate-300"/>
        <p className="font-semibold text-slate-800">{filtered ? 'No articles match your filters.' : 'No articles yet.'}</p>
        {filtered
            ? <Link href="/admin/content/articles" className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline">Reset filters</Link>
            : <Link href="/admin/content/articles/create" className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline">Create your first article</Link>}
    </div>;
}

export default function Articles({admin, articles, categories, filters, statuses}: {
    admin: AdminIdentity;
    articles: PaginatedArticles;
    categories: {id: number; name: string}[];
    filters: Filters;
    statuses: {value: string; label: string}[];
}) {
    const filtered = filters.search !== '' || filters.category !== 'all' || filters.status !== 'all' || filters.sort !== 'updated' || filters.perPage !== 20;

    return <AdminLayout admin={admin} title="Articles">
        <div className="flex flex-wrap items-start justify-between gap-4">
            <AdminPageHeader title="Articles">Create and manage guides, tutorials, and educational content.</AdminPageHeader>
            <Button asChild><Link href="/admin/content/articles/create">New article</Link></Button>
        </div>

        <Form action="/admin/content/articles" method="get" className="mt-6 grid gap-4 rounded-xl border bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_12rem_11rem_11rem_8rem_auto] xl:items-end">
            <Field label="Search articles" htmlFor="article-search">
                <span className="relative">
                    <Search aria-hidden="true" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                    <Input id="article-search" name="search" type="search" maxLength={100} defaultValue={filters.search} placeholder="Title or slug" className="pl-10"/>
                </span>
            </Field>
            <SelectField label="Category" name="category" defaultValue={filters.category} options={[
                {value: 'all', label: 'All categories'},
                ...categories.map(category => ({value: String(category.id), label: category.name})),
            ]}/>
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
                {filtered && <Button asChild variant="outline"><Link href="/admin/content/articles">Reset</Link></Button>}
            </div>
        </Form>

        <section aria-labelledby="articles-table-heading" className="mt-6 overflow-hidden rounded-xl border bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
                <div>
                    <h2 id="articles-table-heading" className="font-semibold text-brand-heading">All articles</h2>
                    <p className="mt-1 text-sm text-slate-500">{articles.total} {articles.total === 1 ? 'article' : 'articles'}</p>
                </div>
                {articles.total > 0 && <p className="text-sm text-slate-500">Showing {articles.from}–{articles.to}</p>}
            </div>

            {articles.data.length === 0 ? <EmptyState filtered={filtered}/> : <div className="overflow-x-auto">
                <table className="w-full min-w-[70rem] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                            <th className="px-5 py-3">Image</th>
                            <th className="px-4 py-3">Title</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Published</th>
                            <th className="px-4 py-3">Updated</th>
                            <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">{articles.data.map(article => <tr key={article.id} className="align-middle">
                        <td className="px-5 py-3">
                            {article.featured_image_url
                                ? <img src={article.featured_image_url} alt="" loading="lazy" className="h-12 w-20 rounded-md border object-cover"/>
                                : <span className="grid h-12 w-20 place-items-center rounded-md border border-dashed bg-slate-50 text-slate-400"><ImageIcon aria-hidden="true" size={18}/></span>}
                        </td>
                        <th scope="row" className="max-w-72 px-4 py-3">
                            <Link href={`/admin/content/articles/${article.id}/edit`} className="block truncate font-semibold text-brand-strong hover:text-brand-ink" title={article.title}>{article.title}</Link>
                            <span className="mt-0.5 block truncate font-mono text-xs text-slate-400" title={article.slug}>{article.slug}</span>
                        </th>
                        <td className="px-4 py-3">
                            {article.category ? <StatusBadge tone="blue">{article.category.name}</StatusBadge> : <StatusBadge tone="slate">Uncategorized</StatusBadge>}
                        </td>
                        <td className="px-4 py-3"><StatusBadge tone={statusTones[article.status]}>{article.status_label}</StatusBadge></td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">{article.published_at_human}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">{article.updated_at_human}</td>
                        <td className="px-5 py-3">
                            <div className="flex flex-wrap justify-end gap-1">
                                <ActionIcon label="Edit article" icon={Pencil} href={`/admin/content/articles/${article.id}/edit`}/>
                                <ActionIcon label="Preview article" icon={Eye} href={`/admin/content/articles/${article.id}/preview`}/>
                                {article.status === 'published' && <ActionIcon label="View live article" icon={ExternalLink} href={article.public_url} external/>}
                                {article.status !== 'published' && <ActionIcon label="Publish now" icon={Send} onClick={() => router.post(`/admin/content/articles/${article.id}/publish`, {}, {preserveScroll: true})}/>}
                                {(article.status === 'published' || article.status === 'scheduled') && <ActionIcon label="Move to draft" icon={FilePenLine} onClick={() => router.post(`/admin/content/articles/${article.id}/draft`, {}, {preserveScroll: true})}/>}
                                {article.status !== 'archived' && <ActionIcon label="Archive article" icon={Archive} tone="danger" onClick={() => {
                                    if (window.confirm('Archive this article?')) {
                                        router.post(`/admin/content/articles/${article.id}/archive`, {}, {preserveScroll: true});
                                    }
                                }}/>}
                            </div>
                        </td>
                    </tr>)}</tbody>
                </table>
            </div>}

            {articles.last_page > 1 && <nav aria-label="Article pagination" className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
                <p className="text-sm text-slate-600">Page {articles.current_page} of {articles.last_page}</p>
                <div className="flex flex-wrap gap-2">{articles.links.map((link, index) => link.url
                    ? <Link key={`${link.label}-${index}`} href={link.url} preserveScroll aria-current={link.active ? 'page' : undefined} className={`grid min-h-10 min-w-10 place-items-center rounded-lg border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${link.active ? 'border-brand-secondary bg-brand-secondary text-white' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}>{paginationLabel(link.label)}</Link>
                    : <span key={`${link.label}-${index}`} aria-disabled="true" className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-slate-200 px-3 text-sm text-slate-400">{paginationLabel(link.label)}</span>)}</div>
            </nav>}
        </section>
    </AdminLayout>;
}
