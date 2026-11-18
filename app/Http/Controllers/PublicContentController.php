<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\Page;
use App\Services\Content\ContentRenderer;
use Illuminate\Http\Request;
use Inertia\Inertia;

final class PublicContentController extends Controller
{
    public function __construct(private readonly ContentRenderer $renderer) {}

    public function blog(Request $request)
    {
        $articles = Article::with(['author', 'category'])->public()->latest('published_at')->paginate(12)->withQueryString();

        return Inertia::render('content/blog', ['articles' => $articles]);
    }

    public function article(string $slug)
    {
        $article = Article::with(['author', 'category'])->public()->where('slug', $slug)->firstOrFail();
        $article->body_html = $this->renderer->render($article->body);

        return Inertia::render('content/article', ['article' => $article]);
    }

    public function category(string $slug)
    {
        $category = ContentCategory::where('slug', $slug)->firstOrFail();
        $articles = Article::with('author')->public()->where('category_id', $category->id)->latest('published_at')->paginate(12);

        return Inertia::render('content/category', ['category' => $category, 'articles' => $articles]);
    }

    public function page(string $slug)
    {
        $page = Page::public()->where('slug', $slug)->firstOrFail();
        $page->body_html = $this->renderer->render($page->body);

        return Inertia::render('content/page', ['page' => $page]);
    }
}
