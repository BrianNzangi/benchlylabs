import {Head, Link} from '@inertiajs/react';
import {AppLayout} from '@/layouts/app-layout';

export default function Page({page, preview = false}: any) {
    return <AppLayout>
        <Head title={page.seo_title ?? page.title}>{preview && <meta name="robots" content="noindex, nofollow, noarchive"/>}</Head>
        <main className="mx-auto max-w-3xl px-6 py-12">
            {preview && <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                <p className="font-semibold">Preview — Not Publicly Published</p>
                <Link className="mt-2 inline-block font-medium underline" href={`/admin/content/pages/${page.id}/edit`}>Return to editor</Link>
            </div>}
            <article className="prose max-w-none">
                <h1>{page.title}</h1>
                <div dangerouslySetInnerHTML={{__html: page.body_html}}/>
            </article>
        </main>
    </AppLayout>;
}
