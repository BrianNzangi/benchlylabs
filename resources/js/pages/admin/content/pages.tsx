import {Link} from '@inertiajs/react';
import {Button} from '@/components/ui/button';
import {AdminLayout} from '@/layouts/admin-layout';

export default function Pages({admin, pages}: any) {
    return <AdminLayout admin={admin} title="Pages">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold">Pages</h1>
                <p className="mt-2 text-slate-600">Manage standalone informational pages and permanent website content.</p>
            </div>
            <Button asChild><Link href="/admin/content/pages/create">New Page</Link></Button>
        </div>
        <div className="mt-6 rounded-xl border bg-white">
            <div className="grid grid-cols-3 border-b px-4 py-3 text-xs font-semibold uppercase text-slate-500"><span>Title</span><span>Status</span><span>Updated</span></div>
            {pages.data.length === 0
                ? <div className="px-4 py-10 text-center text-sm text-slate-500">No pages yet. <Link className="text-brand-ink" href="/admin/content/pages/create">Create your first page.</Link></div>
                : pages.data.map((page: any) => <div className="grid grid-cols-3 border-b px-4 py-3" key={page.id}>
                    <Link href={`/admin/content/pages/${page.id}/edit`}>{page.title}</Link>
                    <span>{page.status}</span>
                    <span>{page.updated_at}</span>
                </div>)}
        </div>
    </AdminLayout>;
}
