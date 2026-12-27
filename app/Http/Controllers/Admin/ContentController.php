<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ArticleIndexRequest;
use App\Http\Requests\Admin\PageIndexRequest;
use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\Page;
use App\Services\Content\ContentRenderer;
use App\Support\Seo\SeoData;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

final class ContentController extends Controller
{
    public function createArticle(Request $request)
    {
        return Inertia::render('admin/content/article-form', ['admin' => $request->user(), 'article' => null, 'categories' => ContentCategory::orderBy('name')->get(), 'mode' => 'create']);
    }

    public function editArticle(Request $request, Article $article)
    {
        return Inertia::render('admin/content/article-form', ['admin' => $request->user(), 'article' => $article, 'categories' => ContentCategory::orderBy('name')->get(), 'mode' => 'edit']);
    }

    public function createPage(Request $request)
    {
        return Inertia::render('admin/content/page-form', ['admin' => $request->user(), 'page' => null, 'mode' => 'create']);
    }

    public function editPage(Request $request, Page $page)
    {
        return Inertia::render('admin/content/page-form', ['admin' => $request->user(), 'page' => $page, 'mode' => 'edit']);
    }

    public function createCategory(Request $request)
    {
        return Inertia::render('admin/content/category-form', ['admin' => $request->user(), 'category' => null, 'mode' => 'create']);
    }

    public function editCategory(Request $request, ContentCategory $category)
    {
        return Inertia::render('admin/content/category-form', ['admin' => $request->user(), 'category' => $category, 'mode' => 'edit']);
    }

    public function previewArticle(Article $article, ContentRenderer $renderer)
    {
        $article->body_html = $renderer->render($article->body);

        return Inertia::render('content/article', [
            'article' => $article,
            'preview' => true,
            'seo' => (new SeoData(
                title: $article->seo_title ?: $article->title,
                description: $article->seo_description ?: ($article->excerpt ?: 'Preview of an unpublished article.'),
                canonical: url('/blog/'.$article->slug),
                robots: 'noindex, nofollow, noarchive',
            ))->toArray(),
        ]);
    }

    public function previewPage(Page $page, ContentRenderer $renderer)
    {
        $page->body_html = $renderer->render($page->body);

        return Inertia::render('content/page', [
            'page' => $page,
            'preview' => true,
            'seo' => (new SeoData(
                title: $page->seo_title ?: $page->title,
                description: $page->seo_description ?: ($page->excerpt ?: 'Preview of an unpublished page.'),
                canonical: url('/pages/'.$page->slug),
                robots: 'noindex, nofollow, noarchive',
            ))->toArray(),
        ]);
    }

    public function articles(ArticleIndexRequest $request)
    {
        $validated = $request->validated();
        $search = (string) ($validated['search'] ?? '');
        $category = (string) ($validated['category'] ?? 'all');
        $status = (string) ($validated['status'] ?? 'all');
        $sort = (string) ($validated['sort'] ?? 'updated');
        $perPage = (int) ($validated['per_page'] ?? 20);

        $query = Article::query()
            ->with('category')
            ->when($search !== '', fn (Builder $query): Builder => $query->where(
                fn (Builder $query): Builder => $query
                    ->whereLike('title', "%{$search}%", caseSensitive: false)
                    ->orWhereLike('slug', "%{$search}%", caseSensitive: false),
            ))
            ->when($category !== 'all', fn (Builder $query): Builder => $query->where('category_id', (int) $category))
            ->when($status !== 'all', fn (Builder $query): Builder => $query->where('status', $status));

        $query = match ($sort) {
            'oldest' => $query->orderBy('updated_at')->orderBy('id'),
            'title' => $query->orderBy('title')->orderBy('id'),
            default => $query->orderByDesc('updated_at')->orderByDesc('id'),
        };

        $articles = $query->paginate($perPage)
            ->withQueryString()
            ->through(fn (Article $article): array => $this->articleRow($article));

        return Inertia::render('admin/content/articles', [
            'admin' => $request->user(),
            'articles' => $articles,
            'summary' => $this->statusSummary(Article::class),
            'categories' => ContentCategory::query()->orderBy('name')->get(['id', 'name']),
            'filters' => compact('search', 'category', 'status', 'sort', 'perPage'),
            'statuses' => array_map(
                fn (ContentStatus $status): array => ['value' => $status->value, 'label' => Str::headline($status->value)],
                ContentStatus::cases(),
            ),
        ]);
    }

    /** @return array<string, mixed> */
    private function articleRow(Article $article): array
    {
        return [
            'id' => $article->getKey(),
            'title' => $article->title,
            'slug' => $article->slug,
            'status' => $article->status->value,
            'status_label' => Str::headline($article->status->value),
            'category' => $article->category ? [
                'id' => $article->category->getKey(),
                'name' => $article->category->name,
                'slug' => $article->category->slug,
            ] : null,
            'featured_image_url' => $article->featured_image_url,
            'published_at' => $article->published_at?->toIso8601String(),
            'published_at_human' => $this->publishedLabel($article),
            'updated_at' => $article->updated_at?->toIso8601String(),
            'updated_at_human' => $this->humanDate($article->updated_at),
            'public_url' => route('blog.show', $article->slug),
        ];
    }

    private function publishedLabel(Article|Page $content): string
    {
        if ($content->status === ContentStatus::Scheduled && $content->scheduled_at) {
            return 'Scheduled for '.$this->humanDate($content->scheduled_at);
        }

        return $content->published_at ? $this->humanDate($content->published_at) : 'Not published';
    }

    private function humanDate(?CarbonInterface $date): string
    {
        if (! $date) {
            return '—';
        }

        return $date->format('M j, Y');
    }

    public function pages(PageIndexRequest $request)
    {
        $validated = $request->validated();
        $search = (string) ($validated['search'] ?? '');
        $status = (string) ($validated['status'] ?? 'all');
        $sort = (string) ($validated['sort'] ?? 'updated');
        $perPage = (int) ($validated['per_page'] ?? 20);

        $query = Page::query()
            ->when($search !== '', fn (Builder $query): Builder => $query->where(
                fn (Builder $query): Builder => $query
                    ->whereLike('title', "%{$search}%", caseSensitive: false)
                    ->orWhereLike('slug', "%{$search}%", caseSensitive: false),
            ))
            ->when($status !== 'all', fn (Builder $query): Builder => $query->where('status', $status));

        $query = match ($sort) {
            'oldest' => $query->orderBy('updated_at')->orderBy('id'),
            'title' => $query->orderBy('title')->orderBy('id'),
            default => $query->orderByDesc('updated_at')->orderByDesc('id'),
        };

        $pages = $query->paginate($perPage)
            ->withQueryString()
            ->through(fn (Page $page): array => $this->pageRow($page));

        return Inertia::render('admin/content/pages', [
            'admin' => $request->user(),
            'pages' => $pages,
            'summary' => $this->statusSummary(Page::class),
            'filters' => compact('search', 'status', 'sort', 'perPage'),
            'statuses' => array_map(
                fn (ContentStatus $status): array => ['value' => $status->value, 'label' => Str::headline($status->value)],
                ContentStatus::cases(),
            ),
        ]);
    }

    /**
     * @param  class-string<Article|Page>  $model
     * @return array{total: int, published: int, draft: int, scheduled: int, archived: int}
     */
    private function statusSummary(string $model): array
    {
        $counts = $model::query()
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status')
            ->map(fn (mixed $value): int => (int) $value)
            ->all();

        return [
            'total' => array_sum($counts),
            'published' => $counts[ContentStatus::Published->value] ?? 0,
            'draft' => $counts[ContentStatus::Draft->value] ?? 0,
            'scheduled' => $counts[ContentStatus::Scheduled->value] ?? 0,
            'archived' => $counts[ContentStatus::Archived->value] ?? 0,
        ];
    }

    /** @return array<string, mixed> */
    private function pageRow(Page $page): array
    {
        return [
            'id' => $page->getKey(),
            'title' => $page->title,
            'slug' => $page->slug,
            'status' => $page->status->value,
            'status_label' => Str::headline($page->status->value),
            'published_at' => $page->published_at?->toIso8601String(),
            'published_at_human' => $this->publishedLabel($page),
            'updated_at' => $page->updated_at?->toIso8601String(),
            'updated_at_human' => $this->humanDate($page->updated_at),
            'public_url' => route('pages.show', $page->slug),
        ];
    }

    public function categories(Request $request)
    {
        return Inertia::render('admin/content/categories', ['admin' => $request->user(), 'categories' => ContentCategory::withCount('articles')->latest()->get()]);
    }

    public function storeArticle(Request $request)
    {
        $article = Article::create($this->articleData($request) + ['author_id' => $request->user()->id]);

        return redirect()->route('admin.content.articles.edit', $article)->with('status', 'Article saved.');
    }

    public function updateArticle(Request $request, Article $article)
    {
        $previousImage = $article->featured_image;
        $article->update($this->articleData($request, $article));

        if ($previousImage !== null && $previousImage !== $article->featured_image) {
            Storage::disk('articles')->delete($previousImage);
        }

        return back()->with('status', 'Article updated.');
    }

    public function actionArticle(Request $request, Article $article, string $action)
    {
        $article->update($this->actionData($request, $action, $article->published_at));

        return back()->with('status', 'Article status updated.');
    }

    public function storePage(Request $request)
    {
        $page = Page::create($this->pageData($request));

        return redirect()->route('admin.content.pages.edit', $page)->with('status', 'Page saved.');
    }

    public function updatePage(Request $request, Page $page)
    {
        $page->update($this->pageData($request, $page));

        return back()->with('status', 'Page updated.');
    }

    public function actionPage(Request $request, Page $page, string $action)
    {
        $page->update($this->actionData($request, $action, $page->published_at));

        return back()->with('status', 'Page status updated.');
    }

    public function storeCategory(Request $request)
    {
        ContentCategory::create($request->validate([
            'name' => 'required|string|max:120',
            'slug' => ['required', 'alpha_dash', 'max:120', Rule::unique('content_categories', 'slug')],
            'description' => 'nullable|string',
        ]));

        return back()->with('status', 'Category created.');
    }

    public function updateCategory(Request $request, ContentCategory $category)
    {
        $category->update($request->validate([
            'name' => 'required|string|max:120',
            'slug' => ['required', 'alpha_dash', 'max:120', Rule::unique('content_categories', 'slug')->ignore($category->getKey())],
            'description' => 'nullable|string',
        ]));

        return back()->with('status', 'Category updated.');
    }

    /** @return array<string, mixed> */
    private function articleData(Request $request, ?Article $article = null): array
    {
        $data = $this->contentData($request, 'articles', $article?->getKey(), $article?->published_at, [
            'category_id' => ['nullable', 'exists:content_categories,id'],
            'featured' => ['nullable', 'boolean'],
            'featured_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_featured_image' => ['nullable', 'boolean'],
        ]);

        if (array_key_exists('featured', $data)) {
            $data['featured'] = (bool) $data['featured'];
        }

        $removeImage = (bool) ($data['remove_featured_image'] ?? false);
        unset($data['featured_image'], $data['remove_featured_image']);

        if ($removeImage) {
            $data['featured_image'] = null;
        }

        if ($request->hasFile('featured_image')) {
            $data['featured_image'] = $request->file('featured_image')->store('covers', 'articles');
        }

        return $data;
    }

    /** @return array<string, mixed> */
    private function pageData(Request $request, ?Page $page = null): array
    {
        return $this->contentData($request, 'pages', $page?->getKey(), $page?->published_at);
    }

    /**
     * @param  array<string, mixed>  $extraRules
     * @return array<string, mixed>
     */
    private function contentData(Request $request, string $table, ?int $ignoreId, ?CarbonInterface $existingPublishedAt = null, array $extraRules = []): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'slug' => ['required', 'alpha_dash', 'max:180', Rule::unique($table, 'slug')->ignore($ignoreId)],
            'excerpt' => ['nullable', 'string', 'max:300'],
            'body' => ['required', 'string', 'max:200000'],
            'seo_title' => ['nullable', 'string', 'max:180'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'canonical_url' => ['nullable', 'url', 'max:2048'],
            'status' => ['required', Rule::enum(ContentStatus::class)],
            'scheduled_at' => ['nullable', 'date', 'after:now', Rule::requiredIf($request->input('status') === ContentStatus::Scheduled->value)],
            ...$extraRules,
        ]);

        $status = ContentStatus::from($data['status']);
        $scheduledAt = $data['scheduled_at'] ?? null;

        $data['status'] = $status;
        $data['scheduled_at'] = $status === ContentStatus::Scheduled ? $scheduledAt : null;

        if ($status === ContentStatus::Published) {
            $data['published_at'] = $existingPublishedAt ?? now();
        }

        if ($status === ContentStatus::Draft) {
            $data['published_at'] = null;
        }

        return $data;
    }

    /** @return array<string, mixed> */
    private function actionData(Request $request, string $action, mixed $publishedAt): array
    {
        abort_unless(in_array($action, ['publish', 'schedule', 'draft', 'archive'], true), 404);

        $data = $request->validate([
            'scheduled_at' => ['nullable', 'date', 'after:now', Rule::requiredIf($action === 'schedule')],
        ]);

        $status = match ($action) {
            'publish' => ContentStatus::Published,
            'schedule' => ContentStatus::Scheduled,
            'draft' => ContentStatus::Draft,
            'archive' => ContentStatus::Archived,
        };

        return [
            'status' => $status,
            'scheduled_at' => $action === 'schedule' ? $data['scheduled_at'] : null,
            'published_at' => match ($action) {
                'publish' => $publishedAt ?? now(),
                'draft', 'schedule' => null,
                'archive' => $publishedAt,
            },
        ];
    }
}
