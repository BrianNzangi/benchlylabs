<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\Page;
use App\Services\Content\ContentRenderer;
use App\Services\Seo\OpenGraphSettings;
use App\Support\Seo\CanonicalUrl;
use App\Support\Seo\SeoData;
use App\Support\Seo\StructuredData;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

final class PublicContentController extends Controller
{
    public function __construct(
        private readonly ContentRenderer $renderer,
        private readonly OpenGraphSettings $openGraph,
    ) {}

    public function blog(): Response
    {
        $featured = Article::with('category')->public()->where('featured', true)->latest('published_at')->limit(3)->get();
        $canonical = CanonicalUrl::to('/blog');
        $description = 'Practical guides for PDF and document tasks: merging, splitting, compressing, converting, editing, invoices, receipts and quotations.';

        $categories = ContentCategory::query()
            ->withCount(['articles as public_articles_count' => fn ($query) => $query->public()])
            ->with(['articles' => fn ($query) => $query->with('category')->public()->latest('published_at')->limit(3)])
            ->orderBy('id')
            ->get()
            ->filter(fn (ContentCategory $category): bool => $category->public_articles_count > 0)
            ->values()
            ->map(fn (ContentCategory $category): array => [
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'public_articles_count' => $category->public_articles_count,
                'articles' => $this->articleCards($category->articles),
            ]);

        return Inertia::render('content/blog', [
            'featured' => $this->articleCards($featured),
            'categories' => $categories,
            'seo' => $this->seo(
                title: 'PDF & Document Guides | Benchly Labs',
                description: $description,
                canonical: $canonical,
                jsonLd: [
                    StructuredData::collectionPage('PDF & Document Guides', $description, $canonical),
                    StructuredData::breadcrumbs([
                        ['name' => 'Home', 'url' => CanonicalUrl::to('/')],
                        ['name' => 'Blog', 'url' => CanonicalUrl::to('/blog')],
                    ]),
                ],
            ),
        ]);
    }

    public function article(string $slug): Response
    {
        $article = Article::with(['author:id,name', 'category'])->public()->where('slug', $slug)->firstOrFail();
        $article->body_html = $this->renderer->render($article->body);

        $canonical = $article->canonical_url ?: CanonicalUrl::to('/blog/'.$article->slug);
        $image = $article->featured_image_url;

        return Inertia::render('content/article', [
            'article' => $article,
            'seo' => $this->seo(
                title: $article->seo_title ?: $article->title.' | Benchly Labs',
                description: $this->description($article->seo_description ?: $article->excerpt, $article->title),
                canonical: $canonical,
                type: 'article',
                image: $image,
                publishedAt: $article->published_at?->toAtomString(),
                modifiedAt: $article->updated_at?->toAtomString(),
                jsonLd: [
                    StructuredData::article($article, $canonical, $image),
                    StructuredData::breadcrumbs([
                        ['name' => 'Home', 'url' => CanonicalUrl::to('/')],
                        ['name' => 'Blog', 'url' => CanonicalUrl::to('/blog')],
                        ['name' => $article->title, 'url' => $canonical],
                    ]),
                ],
            ),
        ]);
    }

    public function category(string $slug): Response
    {
        $category = ContentCategory::where('slug', $slug)->firstOrFail();
        $articles = Article::with(['author', 'category'])->public()->where('category_id', $category->id)->latest('published_at')->paginate(12);
        $canonical = CanonicalUrl::to('/blog/categories/'.$category->slug);
        $description = $category->description ?: 'Guides and tutorials about '.$category->name.'.';

        return Inertia::render('content/category', [
            'category' => $category,
            'articles' => $articles,
            'seo' => $this->seo(
                title: $category->name.' | Benchly Labs',
                description: $description,
                canonical: $canonical,
                jsonLd: [
                    StructuredData::collectionPage($category->name, $description, $canonical),
                    StructuredData::breadcrumbs([
                        ['name' => 'Home', 'url' => CanonicalUrl::to('/')],
                        ['name' => 'Blog', 'url' => CanonicalUrl::to('/blog')],
                        ['name' => $category->name, 'url' => $canonical],
                    ]),
                ],
            ),
        ]);
    }

    /**
     * @param  iterable<int, Article>  $articles
     * @return list<array<string, mixed>>
     */
    private function articleCards(iterable $articles): array
    {
        return collect($articles)
            ->map(fn (Article $article): array => [
                'id' => $article->getKey(),
                'title' => $article->title,
                'slug' => $article->slug,
                'excerpt' => $article->excerpt,
                'featured_image_url' => $article->featured_image_url,
                'category' => $article->category ? [
                    'name' => $article->category->name,
                    'slug' => $article->category->slug,
                ] : null,
            ])
            ->values()
            ->all();
    }

    public function page(string $slug): Response
    {
        $page = Page::public()->where('slug', $slug)->firstOrFail();

        return $this->renderPage($page, '/pages/'.$slug);
    }

    public function about(): Response
    {
        $page = Page::public()->where('slug', 'about')->firstOrFail();

        return $this->renderPage($page, '/about');
    }

    private function renderPage(Page $page, string $path): Response
    {
        $page->body_html = $this->renderer->render($page->body);

        $canonical = $page->canonical_url ?: CanonicalUrl::to($path);
        $schemaType = $path === '/about' ? 'AboutPage' : 'WebPage';

        return Inertia::render('content/page', [
            'page' => $page,
            'seo' => $this->seo(
                title: $page->seo_title ?: $page->title.' | Benchly Labs',
                description: $this->description($page->seo_description ?: $page->excerpt, $page->title),
                canonical: $canonical,
                jsonLd: [
                    StructuredData::webPage($page->title, $this->description($page->seo_description ?: $page->excerpt, $page->title), $canonical, $schemaType),
                    StructuredData::breadcrumbs([
                        ['name' => 'Home', 'url' => CanonicalUrl::to('/')],
                        ['name' => $page->title, 'url' => $canonical],
                    ]),
                ],
            ),
        ]);
    }

    /**
     * @param  list<array<string, mixed>>  $jsonLd
     */
    private function seo(
        string $title,
        string $description,
        string $canonical,
        array $jsonLd = [],
        string $type = 'website',
        ?string $image = null,
        ?string $publishedAt = null,
        ?string $modifiedAt = null,
        string $robots = 'index, follow',
    ): array {
        return (new SeoData(
            title: $title,
            description: $description,
            canonical: $canonical,
            robots: $robots,
            type: $type,
            image: $image ?? $this->openGraph->defaultImage(),
            publishedAt: $publishedAt,
            modifiedAt: $modifiedAt,
            jsonLd: $jsonLd,
        ))->toArray();
    }

    private function description(?string $value, string $fallback): string
    {
        $text = trim(strip_tags((string) ($value ?: $fallback)));

        return Str::limit($text === '' ? $fallback : $text, 160);
    }
}
