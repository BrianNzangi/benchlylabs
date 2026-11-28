import {Link} from '@inertiajs/react';
import {SeoHead} from '@/components/seo-head';
import {AppLayout} from '@/layouts/app-layout';
import type {Seo} from '@/types';

type ArticleDetail = {
    id: number;
    title: string;
    excerpt: string | null;
    body_html: string;
    featured_image_url: string | null;
    author?: {name: string} | null;
    category?: {name: string; slug: string} | null;
};

export default function Article({article, seo, preview = false}: {article: ArticleDetail; seo: Seo; preview?: boolean}) {
    return <AppLayout>
        <SeoHead seo={seo}/>
        <main className="mx-auto max-w-3xl px-6 py-12">
            {preview && <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                <p className="font-semibold">Preview — not publicly published</p>
                <Link className="mt-2 inline-block font-medium underline" href={`/admin/content/articles/${article.id}/edit`}>Return to editor</Link>
            </div>}
            <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><Link href="/blog" className="hover:text-brand-secondary">Blog</Link>{article.category && <> <span aria-hidden="true">/</span> <Link href={`/blog/categories/${article.category.slug}`} className="hover:text-brand-secondary">{article.category.name}</Link></>}</nav>
            {article.featured_image_url && <img src={article.featured_image_url} alt="" className="mt-4 aspect-video w-full rounded-xl border object-cover"/>}
            <article className="prose mt-4 max-w-none">
                <h1>{article.title}</h1>
                {article.excerpt && <p className="lead">{article.excerpt}</p>}
                {article.author && <p className="text-sm text-slate-500">By {article.author.name}</p>}
                <div dangerouslySetInnerHTML={{__html: article.body_html}}/>
            </article>
        </main>
    </AppLayout>;
}
