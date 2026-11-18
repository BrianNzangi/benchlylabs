import {Link} from '@inertiajs/react';
import {Button} from '@/components/ui/button';
import {AdminLayout} from '@/layouts/admin-layout';

export default function Articles({admin, articles}: any) {
    return <AdminLayout admin={admin} title="Articles">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold">Articles</h1>
                <p className="mt-2 text-slate-600">Create and manage guides, tutorials, and educational content.</p>
            </div>
            <Button asChild><Link href="/admin/content/articles/create">New Article</Link></Button>
        </div>
        <div className="mt-6 rounded-xl border bg-white">
            <div className="grid grid-cols-3 border-b px-4 py-3 text-xs font-semibold uppercase text-slate-500"><span>Title</span><span>Status</span><span>Published</span></div>
            {articles.data.length === 0
                ? <div className="px-4 py-10 text-center text-sm text-slate-500">No articles yet. <Link className="text-brand-ink" href="/admin/content/articles/create">Create your first article.</Link></div>
                : articles.data.map((article: any) => <div className="grid grid-cols-3 border-b px-4 py-3" key={article.id}>
                    <Link href={`/admin/content/articles/${article.id}/edit`}>{article.title}</Link>
                    <span>{article.status}</span>
                    <span>{article.published_at ?? '—'}</span>
                </div>)}
        </div>
    </AdminLayout>;
}
