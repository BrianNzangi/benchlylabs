import {Link} from '@inertiajs/react';
import {Button} from '@/components/ui/button';
import {AdminLayout} from '@/layouts/admin-layout';

export default function Categories({admin, categories}: any) {
    return <AdminLayout admin={admin} title="Categories">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold">Article Categories</h1>
                <p className="mt-2 text-slate-600">Organize articles into topics so visitors can discover related guides.</p>
            </div>
            <Button asChild><Link href="/admin/content/categories/create">New Category</Link></Button>
        </div>
        <div className="mt-6 rounded-xl border bg-white">
            <div className="grid grid-cols-3 border-b px-4 py-3 text-xs font-semibold uppercase text-slate-500"><span>Name</span><span>Slug</span><span>Articles</span></div>
            {categories.length === 0
                ? <div className="px-4 py-10 text-center text-sm text-slate-500">No article categories yet. <Link className="text-brand-ink" href="/admin/content/categories/create">Create a category.</Link></div>
                : categories.map((category: any) => <div className="grid grid-cols-3 border-b px-4 py-3" key={category.id}>
                    <Link href={`/admin/content/categories/${category.id}/edit`}>{category.name}</Link>
                    <span>{category.slug}</span>
                    <span>{category.articles_count}</span>
                </div>)}
        </div>
    </AdminLayout>;
}
