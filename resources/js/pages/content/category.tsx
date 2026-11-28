import {Link} from '@inertiajs/react';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import type {Seo} from '@/types';

type ArticleSummary = {id: number; title: string; slug: string; excerpt: string | null};
type CategoryData = {name: string; slug: string; description: string | null};
type Paginator = {data: ArticleSummary[]; prev_page_url: string | null; next_page_url: string | null};

export default function Category({category, articles, seo}: {category: CategoryData; articles: Paginator; seo: Seo}) {
    return <AppLayout>
        <SeoHead seo={seo}/>
        <main className="mx-auto max-w-5xl px-6 py-12">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><Link href="/blog" className="hover:text-brand-secondary">Blog</Link> <span aria-hidden="true">/</span> <span aria-current="page">{category.name}</span></nav>
            <h1 className="mt-4 text-4xl font-bold tracking-tight">{category.name}</h1>
            {category.description && <p className="mt-3 max-w-2xl text-lg text-slate-600">{category.description}</p>}
            <div className="mt-8 grid gap-6 md:grid-cols-2">
                {articles.data.map(article => <article key={article.id} className="rounded-xl border bg-white p-6">
                    <h2 className="text-xl font-semibold"><Link href={`/blog/${article.slug}`} className="hover:text-brand-secondary">{article.title}</Link></h2>
                    {article.excerpt && <p className="mt-2 leading-6 text-slate-600">{article.excerpt}</p>}
                </article>)}
            </div>
            {(articles.prev_page_url || articles.next_page_url) && <nav aria-label="Category pages" className="mt-10 flex justify-between gap-4 text-sm font-semibold">
                {articles.prev_page_url ? <Link href={articles.prev_page_url} className="text-brand-secondary">Newer guides</Link> : <span/>}
                {articles.next_page_url && <Link href={articles.next_page_url} className="text-brand-secondary">Older guides</Link>}
            </nav>}
        </main>
    </AppLayout>;
}
