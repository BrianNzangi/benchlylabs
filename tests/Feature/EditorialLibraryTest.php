<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\User;
use Database\Seeders\ArticleLibrarySeeder;
use Database\Seeders\ContentCategorySeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    Storage::fake('articles');
    $this->admin = User::factory()->admin()->create();
});

function seedEditorialLibrary(): void
{
    test()->seed(ContentCategorySeeder::class);
    test()->seed(ArticleLibrarySeeder::class);
}

it('seeds five categories with five published articles each', function () {
    seedEditorialLibrary();

    expect(ContentCategory::query()->count())->toBe(5)
        ->and(Article::query()->count())->toBe(25)
        ->and(Article::query()->where('status', ContentStatus::Published)->count())->toBe(25)
        ->and(Article::query()->where('author_id', $this->admin->id)->count())->toBe(25);

    foreach (ContentCategory::query()->get() as $category) {
        expect($category->articles()->count())->toBe(5);
    }
});

it('features three seeded articles', function () {
    seedEditorialLibrary();

    expect(Article::query()->where('featured', true)->orderBy('slug')->pluck('slug')->all())->toBe([
        'make-scanned-pdf-searchable',
        'merge-pdfs-without-losing-quality',
        'what-is-a-pdf',
    ]);
});

it('does not duplicate categories or articles when the seeders run again', function () {
    seedEditorialLibrary();
    seedEditorialLibrary();

    expect(ContentCategory::query()->count())->toBe(5)
        ->and(Article::query()->count())->toBe(25);
});

it('removes the empty placeholder category', function () {
    ContentCategory::factory()->create(['name' => 'ad', 'slug' => 'ds']);

    $this->seed(ContentCategorySeeder::class);

    expect(ContentCategory::query()->count())->toBe(5);
    $this->assertDatabaseMissing('content_categories', ['slug' => 'ds']);
});

it('gives every article complete metadata and in-depth body content', function () {
    seedEditorialLibrary();

    foreach (Article::query()->get() as $article) {
        expect($article->seo_title)->not->toBeNull()
            ->and($article->seo_description)->not->toBeNull()
            ->and(mb_strlen((string) $article->seo_title))->toBeLessThanOrEqual(180)
            ->and(mb_strlen((string) $article->seo_description))->toBeLessThanOrEqual(320)
            ->and($article->excerpt)->not->toBeNull()
            ->and(mb_strlen((string) $article->excerpt))->toBeLessThanOrEqual(300)
            ->and(str_word_count($article->body))->toBeGreaterThan(600)
            ->and($article->body)->toContain('/workspace/')
            ->and($article->body)->toContain('_Last reviewed:');
    }
});

it('gives every seeded article a generated cover image', function () {
    seedEditorialLibrary();

    foreach (Article::query()->get() as $article) {
        expect($article->featured_image)->not->toBeNull()
            ->and($article->featured_image)->toStartWith('covers/')
            ->and($article->featured_image)->toEndWith('.svg')
            ->and(Storage::disk('articles')->exists($article->featured_image))->toBeTrue();
    }
});

it('preserves a custom cover when the library is seeded again', function () {
    seedEditorialLibrary();

    $article = Article::query()->firstOrFail();
    $article->update(['featured_image' => 'covers/custom-cover.jpg']);

    $this->seed(ArticleLibrarySeeder::class);

    expect($article->fresh()->featured_image)->toBe('covers/custom-cover.jpg');
});

it('serves the blog, featured guides and category sections', function () {
    seedEditorialLibrary();

    $this->get('/blog')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/blog')
        ->missing('articles')
        ->has('featured', 3)
        ->where('featured.0.slug', 'make-scanned-pdf-searchable')
        ->where('featured.1.slug', 'merge-pdfs-without-losing-quality')
        ->where('featured.2.slug', 'what-is-a-pdf')
        ->has('categories', 5)
        ->where('categories.0.name', 'PDF Basics')
        ->where('categories.0.public_articles_count', 5)
        ->has('categories.0.articles', 3));

    $article = Article::query()->firstOrFail();
    $this->get('/blog/'.$article->slug)->assertOk();

    $this->get('/blog/categories/pdf-basics')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/category')
        ->has('articles.data', 5));
});

it('only shows published featured articles on the blog', function () {
    seedEditorialLibrary();

    Article::query()->where('slug', 'what-is-a-pdf')->update(['status' => ContentStatus::Draft, 'published_at' => null]);

    $this->get('/blog')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('featured', 2)
        ->where('featured.0.slug', 'make-scanned-pdf-searchable')
        ->where('featured.1.slug', 'merge-pdfs-without-losing-quality')
        ->where('categories.0.public_articles_count', 4)
        ->has('categories.0.articles', 3));
});

it('includes the seeded content in llms.txt and the sitemap', function () {
    seedEditorialLibrary();

    $article = Article::query()->firstOrFail();

    expect($this->get('/llms.txt')->getContent())->toContain($article->title);
    expect($this->get('/sitemap.xml')->getContent())
        ->toContain('/blog/'.$article->slug)
        ->toContain('/blog/categories/pdf-basics');
});

it('uses the shared three-column article card on blog listing pages', function () {
    $blog = file_get_contents(resource_path('js/pages/content/blog.tsx'));
    $category = file_get_contents(resource_path('js/pages/content/category.tsx'));
    $card = file_get_contents(resource_path('js/components/content/article-card.tsx'));

    expect($blog)
        ->toContain('ArticleCard', 'lg:grid-cols-3', 'SiteContainer')
        ->not->toContain('max-w-5xl')
        ->and($category)->toContain('ArticleCard', 'lg:grid-cols-3', 'SiteContainer')
        ->and($card)->toContain('aspect-video', 'border', 'text-brand-heading', 'text-brand-accent')
        ->not->toContain('rounded-2xl', 'shadow-sm', 'hover:shadow-md');
});
