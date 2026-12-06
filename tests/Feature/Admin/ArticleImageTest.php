<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    Storage::fake('articles');
    $this->admin = User::factory()->admin()->create();
});

function articleImagePayload(array $overrides = []): array
{
    return [
        'title' => 'Article with a cover',
        'slug' => 'article-with-a-cover',
        'excerpt' => 'A test article with a cover image.',
        'body' => '# Article with a cover',
        'status' => 'draft',
        ...$overrides,
    ];
}

it('stores an uploaded featured image', function () {
    $file = UploadedFile::fake()->image('cover.jpg', 1200, 675);

    $this->actingAs($this->admin)
        ->post('/admin/content/articles', articleImagePayload(['featured_image' => $file]))
        ->assertRedirect();

    $article = Article::query()->sole();

    expect($article->featured_image)->toStartWith('covers/')
        ->and($article->featured_image)->toEndWith('.jpg');

    Storage::disk('articles')->assertExists($article->featured_image);
});

it('replaces the previous image and deletes the old file', function () {
    $oldFile = UploadedFile::fake()->image('old.jpg', 1200, 675);

    $this->actingAs($this->admin)->post('/admin/content/articles', articleImagePayload(['featured_image' => $oldFile]));

    $article = Article::query()->sole();
    $oldPath = $article->featured_image;

    $newFile = UploadedFile::fake()->image('new.png', 1200, 675);

    $this->actingAs($this->admin)
        ->put(route('admin.content.articles.update', $article), articleImagePayload([
            'title' => $article->title,
            'slug' => $article->slug,
            'featured_image' => $newFile,
        ]))
        ->assertRedirect();

    $article->refresh();

    expect($article->featured_image)->not->toBe($oldPath)
        ->and($article->featured_image)->toEndWith('.png');

    Storage::disk('articles')->assertMissing($oldPath);
    Storage::disk('articles')->assertExists($article->featured_image);
});

it('removes the image and deletes the file', function () {
    $file = UploadedFile::fake()->image('cover.jpg', 1200, 675);

    $this->actingAs($this->admin)->post('/admin/content/articles', articleImagePayload(['featured_image' => $file]));

    $article = Article::query()->sole();
    $path = $article->featured_image;

    $this->actingAs($this->admin)
        ->put(route('admin.content.articles.update', $article), articleImagePayload([
            'title' => $article->title,
            'slug' => $article->slug,
            'remove_featured_image' => true,
        ]))
        ->assertRedirect();

    expect($article->fresh()->featured_image)->toBeNull();
    Storage::disk('articles')->assertMissing($path);
});

it('rejects a file that is not an image', function () {
    $this->actingAs($this->admin)
        ->post('/admin/content/articles', articleImagePayload([
            'featured_image' => UploadedFile::fake()->create('notes.pdf', 100, 'application/pdf'),
        ]))
        ->assertSessionHasErrors('featured_image');

    expect(Article::query()->count())->toBe(0);
});

it('rejects an image larger than four megabytes', function () {
    $this->actingAs($this->admin)
        ->post('/admin/content/articles', articleImagePayload([
            'featured_image' => UploadedFile::fake()->image('large.jpg')->size(5000),
        ]))
        ->assertSessionHasErrors('featured_image');

    expect(Article::query()->count())->toBe(0);
});

it('exposes the featured image url on the public blog and article page', function () {
    $category = ContentCategory::factory()->create(['name' => 'Guides', 'slug' => 'guides']);

    $article = Article::factory()->create([
        'title' => 'Public cover article',
        'slug' => 'public-cover-article',
        'status' => ContentStatus::Published,
        'published_at' => now(),
        'category_id' => $category->id,
        'featured_image' => 'covers/public-cover.svg',
    ]);

    $this->get('/blog')->assertInertia(fn (Assert $page) => $page
        ->where('categories.0.articles.0.featured_image_url', fn (string $url): bool => str_contains($url, 'covers/public-cover.svg')));

    $this->get('/blog/'.$article->slug)->assertInertia(fn (Assert $page) => $page
        ->where('article.featured_image_url', fn (string $url): bool => str_contains($url, 'covers/public-cover.svg'))
        ->where('seo.image', fn (string $url): bool => str_contains($url, 'covers/public-cover.svg')));
});
