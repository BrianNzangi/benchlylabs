<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('does not expose author account fields on public article pages', function () {
    $author = User::factory()->admin()->create([
        'name' => 'Editorial Team',
        'email' => 'editor@example.com',
    ]);

    $article = Article::factory()->create([
        'author_id' => $author->id,
        'status' => ContentStatus::Published,
        'published_at' => now()->subDay(),
        'slug' => 'safe-article',
    ]);

    $this->get('/blog/'.$article->slug)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('content/article')
            ->where('article.author.name', 'Editorial Team')
            ->missing('article.author.email')
            ->missing('article.author.is_admin')
            ->missing('article.author.password')
            ->missing('article.author.remember_token'));
});
