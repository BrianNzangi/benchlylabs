import {Link} from '@inertiajs/react';
import {ArticleCard, type ArticleCardData} from '@/components/content/article-card';
import {SiteContainer} from '@/components/layout/site-container';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import type {Seo} from '@/types';

type CategoryData = {name: string; slug: string; description: string | null};
type Paginator = {data: ArticleCardData[]; prev_page_url: string | null; next_page_url: string | null};

export default function Category({category, articles, seo}: {category: CategoryData; articles: Paginator; seo: Seo}) {
    return <AppLayout>
        <SeoHead seo={seo}/>
        <SiteContainer className="py-12">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><Link href="/blog" className="hover:text-brand-secondary">Blog</Link> <span aria-hidden="true">/</span> <span aria-current="page">{category.name}</span></nav>
            <h1 className="mt-4 text-4xl font-bold tracking-tight">{category.name}</h1>
            {category.description && <p className="mt-3 max-w-2xl text-lg text-slate-600">{category.description}</p>}
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {articles.data.map(article => <ArticleCard key={article.id} article={article} subtitle={category.name}/>)}
            </div>
            {(articles.prev_page_url || articles.next_page_url) && <nav aria-label="Category pages" className="mt-10 flex justify-between gap-4 text-sm font-semibold">
                {articles.prev_page_url ? <Link href={articles.prev_page_url} className="text-brand-secondary">Newer guides</Link> : <span/>}
                {articles.next_page_url && <Link href={articles.next_page_url} className="text-brand-secondary">Older guides</Link>}
            </nav>}
        </SiteContainer>
    </AppLayout>;
}
