import {Link} from '@inertiajs/react';
import {CircleAlert, FileText, FolderTree, Plus} from '@/components/icons';
import {AdminButton, AdminEmptyState, AdminMeter, AdminPageHeader, IdentityCell, SectionCard, SummaryCard, SummaryStrip} from '@/components/admin/admin-ui';
import {AdminLayout} from '@/layouts/admin-layout';
import type {AdminIdentity} from '@/types';

type Category = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    articles_count: number;
};

export default function Categories({admin, categories}: {admin: AdminIdentity; categories: Category[]}) {
    const totalArticles = categories.reduce((sum, category) => sum + category.articles_count, 0);
    const emptyCategories = categories.filter(category => category.articles_count === 0).length;
    const maxArticles = Math.max(1, ...categories.map(category => category.articles_count));

    return <AdminLayout admin={admin} title="Categories">
        <AdminPageHeader
            title="Categories"
            description="Organize articles into topics so visitors can discover related guides."
            actions={<AdminButton asChild><Link href="/admin/content/categories/create"><Plus aria-hidden="true" size={15}/>New category</Link></AdminButton>}
        />

        <SectionCard className="mt-4" headingId="categories-table-heading" title="Article categories" description={`${categories.length} ${categories.length === 1 ? 'category' : 'categories'} organizing the public blog`}>
            <div className="p-3 sm:p-4">
                <SummaryStrip columns={3}>
                    <SummaryCard label="Categories" value={categories.length.toLocaleString()} note="Topics on the public blog" icon={FolderTree} tone="blue"/>
                    <SummaryCard label="Assigned articles" value={totalArticles.toLocaleString()} note="Across every category" icon={FileText} tone="green"/>
                    <SummaryCard label="Empty categories" value={emptyCategories.toLocaleString()} note={emptyCategories > 0 ? 'Have no published or draft articles yet' : 'Every category has at least one article'} icon={CircleAlert} tone={emptyCategories > 0 ? 'amber' : 'neutral'}/>
                </SummaryStrip>
            </div>

            {categories.length === 0
                ? <AdminEmptyState icon={FolderTree} title="No article categories yet." description="Create a topic so related guides can be grouped together." action={<Link href="/admin/content/categories/create" className="text-xs font-medium text-[var(--admin-accent)] hover:underline">Create a category</Link>}/>
                : <div className="admin-table-scroll border-t border-[var(--admin-border)]">
                    <table className="admin-table min-w-[44rem] text-left">
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Slug</th>
                                <th className="text-right">Articles</th>
                                <th className="text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>{categories.map(category => <tr key={category.id}>
                            <th scope="row" className="max-w-96">
                                <IdentityCell name={category.name} meta={category.description || 'No description'} href={`/admin/content/categories/${category.id}/edit`} icon={FolderTree} tone="blue"/>
                            </th>
                            <td><span className="font-mono text-[11px] text-[var(--admin-text-muted)]">{category.slug}</span></td>
                            <td>
                                <div className="flex items-center justify-end gap-2">
                                    <AdminMeter value={category.articles_count} max={maxArticles} tone={category.articles_count > 0 ? 'green' : 'neutral'} className="hidden w-16 sm:block"/>
                                    <span className="w-8 text-right text-xs font-medium tabular-nums text-[var(--admin-text-secondary)]">{category.articles_count.toLocaleString()}</span>
                                </div>
                            </td>
                            <td className="text-right">
                                <Link href={`/admin/content/categories/${category.id}/edit`} className="inline-flex h-8 items-center rounded-lg px-2 text-xs font-medium text-[var(--admin-accent)] transition hover:bg-[var(--admin-accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-focus)]">Edit</Link>
                            </td>
                        </tr>)}</tbody>
                    </table>
                </div>}
        </SectionCard>
    </AdminLayout>;
}
