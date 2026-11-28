<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\Page;
use App\Services\Content\ContentRenderer;
use App\Support\Seo\SeoData;
use App\Support\Seo\StructuredData;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

final class PublicContentController extends Controller
{
    public function __construct(private readonly ContentRenderer $renderer) {}

    public function blog(): Response
    {
        $articles = Article::with(['author', 'category'])->public()->latest('published_at')->paginate(12)->withQueryString();
        $canonical = $articles->currentPage() > 1 ? $articles->url($articles->currentPage()) : url('/blog');
        $description = 'Practical guides for merging, splitting, compressing, converting and editing PDF files.';

        return Inertia::render('content/blog', [
            'articles' => $articles,
            'seo' => $this->seo(
                title: 'PDF Guides and Tutorials | Benchly Labs',
                description: $description,
                canonical: $canonical,
                jsonLd: [
                    StructuredData::collectionPage('PDF Guides and Tutorials', $description, $canonical),
                    StructuredData::breadcrumbs([
                        ['name' => 'Home', 'url' => url('/')],
                        ['name' => 'Blog', 'url' => url('/blog')],
                    ]),
                ],
            ),
        ]);
    }

    public function article(string $slug): Response
    {
        $article = Article::with(['author', 'category'])->public()->where('slug', $slug)->firstOrFail();
        $article->body_html = $this->renderer->render($article->body);

        $canonical = $article->canonical_url ?: url('/blog/'.$article->slug);
        $image = $this->imageUrl($article->featured_image);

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
                        ['name' => 'Home', 'url' => url('/')],
                        ['name' => 'Blog', 'url' => url('/blog')],
                        ['name' => $article->title, 'url' => $canonical],
                    ]),
                ],
            ),
        ]);
    }

    public function category(string $slug): Response
    {
        $category = ContentCategory::where('slug', $slug)->firstOrFail();
        $articles = Article::with('author')->public()->where('category_id', $category->id)->latest('published_at')->paginate(12);
        $canonical = url('/blog/categories/'.$category->slug);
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
                        ['name' => 'Home', 'url' => url('/')],
                        ['name' => 'Blog', 'url' => url('/blog')],
                        ['name' => $category->name, 'url' => $canonical],
                    ]),
                ],
            ),
        ]);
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

        $canonical = $page->canonical_url ?: url($path);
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
                        ['name' => 'Home', 'url' => url('/')],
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
            image: $image,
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

    private function imageUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        return Str::startsWith($path, ['http://', 'https://']) ? $path : url(Str::start($path, '/'));
    }
}
