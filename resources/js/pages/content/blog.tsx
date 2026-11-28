import {Link} from '@inertiajs/react';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import type {Seo} from '@/types';

type ArticleSummary = {id: number; title: string; slug: string; excerpt: string | null};
type Paginator = {data: ArticleSummary[]; prev_page_url: string | null; next_page_url: string | null};

export default function Blog({articles, seo}: {articles: Paginator; seo: Seo}) {
    return <AppLayout>
        <SeoHead seo={seo}/>
        <main className="mx-auto max-w-5xl px-6 py-12">
            <h1 className="text-4xl font-bold tracking-tight">PDF guides and tutorials</h1>
            <p className="mt-3 max-w-2xl text-lg text-slate-600">Practical explanations for common PDF tasks, from merging and compressing to converting and securing documents.</p>
            {articles.data.length === 0
                ? <p className="mt-10 rounded-xl border bg-white p-5 text-slate-600">New guides are being prepared. In the meantime, browse the <Link href="/pdf" className="font-semibold text-brand-secondary">PDF tools</Link>.</p>
                : <div className="mt-8 grid gap-6 md:grid-cols-2">
                    {articles.data.map(article => <article key={article.id} className="rounded-xl border bg-white p-6">
                        <h2 className="text-xl font-semibold"><Link href={`/blog/${article.slug}`} className="hover:text-brand-secondary">{article.title}</Link></h2>
                        {article.excerpt && <p className="mt-2 leading-6 text-slate-600">{article.excerpt}</p>}
                    </article>)}
                </div>}
            {(articles.prev_page_url || articles.next_page_url) && <nav aria-label="Blog pages" className="mt-10 flex justify-between gap-4 text-sm font-semibold">
                {articles.prev_page_url ? <Link href={articles.prev_page_url} className="text-brand-secondary">Newer guides</Link> : <span/>}
                {articles.next_page_url && <Link href={articles.next_page_url} className="text-brand-secondary">Older guides</Link>}
            </nav>}
        </main>
    </AppLayout>;
}
