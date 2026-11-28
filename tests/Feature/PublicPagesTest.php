<?php

use App\Support\Tools\FileActionResolver;
use App\Support\Tools\ToolCategory;
use App\Support\Tools\ToolRegistry;
use Inertia\Testing\AssertableInertia as Assert;

it('renders the homepage with server-provided SEO and PDF-only file routing without a tool catalog', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('home')->where('seo.title', 'Free PDF Tools | Benchly Labs')
        ->where('seo.description', 'Merge, split, compress, convert, edit and secure PDF files online. Drop a PDF, JPG or Word file to see every tool that can handle it.')
        ->missing('discoveryCategories')
        ->missing('featuredTools')
        ->missing('pdfTools')
        ->has('toolGroups', 6)
        ->has('fileActionManifest.pdf.groups', 5)
        ->has('fileActionManifest.jpg.groups', 1)
        ->has('fileActionManifest.docx.groups', 1)
        ->where('fileActionManifest.docx.sourceFormat', 'docx')
        ->where('ads.enabled', false));
});

it('links only PDF tools from the header navigation', function () {
    $source = file_get_contents(resource_path('js/components/layout/header.tsx'));

    expect($source)
        ->not->toContain('href="/register"', 'href="/login"', '>Create Account<', '>Sign in<', 'href="/pricing"');
});

it('renders the PDF category and metadata', function () {
    $this->get('/pdf')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/category')
        ->where('seo.title', 'PDF Tools | Benchly Labs')
        ->where('category.toolCount', 16)
        ->has('groups', 6));
});

it('renders every enabled PDF tool and rejects unknown tools', function () {
    $registry = app(ToolRegistry::class);
    foreach ($registry->byCategory(ToolCategory::Pdf) as $tool) {
        $this->get($tool->route())->assertOk();
    }
    $this->get('/pdf/not-a-tool')->assertNotFound();
});

it('exposes migrated multi-file and single-file destinations to the workflow manifest', function () {
    $this->get('/pdf/merge')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('fileActionManifest.pdf.sourceFormat', 'pdf'));

    $manifest = app(FileActionResolver::class)->manifest();
    $pdfActions = collect($manifest['pdf']['groups'])->flatMap(fn (array $group) => $group['actions']);

    expect($pdfActions->firstWhere('toolId', 'merge-pdf')['workflowEnabled'])->toBeTrue()
        ->and($pdfActions->firstWhere('toolId', 'pdf-to-jpg')['workflowEnabled'])->toBeTrue()
        ->and(collect($manifest['jpg']['groups'])->flatMap(fn (array $group) => $group['actions'])->firstWhere('toolId', 'jpg-to-pdf')['workflowEnabled'])->toBeTrue()
        ->and(collect($manifest['jpg']['groups'])->flatMap(fn (array $group) => $group['actions'])->pluck('outputFormat')->all())->toBe(['pdf']);
});

it('provides file workflow recommendations to representative document tools', function () {
    $this->get('/pdf/compress')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('fileActionManifest.pdf.sourceFormat', 'pdf'));

    $this->get('/pdf/from-word')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('fileActionManifest.docx.sourceFormat', 'docx'));
});

it('provides merge PDF metadata from the registry', function () {
    $this->get('/pdf/merge')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/merge')
        ->where('seo.title', 'Merge PDF Online | Benchly Labs')
        ->where('seo.description', 'Merge multiple PDF files into one document quickly and securely.')
        ->where('limits.minFiles', 2)
        ->where('limits.maxFiles', 20));
});

it('redirects removed public sections to their PDF equivalents', function (string $from, string $to) {
    $this->get($from)->assertRedirect($to)->assertStatus(301);
})->with([
    'pricing' => ['/pricing', '/'],
    'login' => ['/login', '/'],
    'register' => ['/register', '/'],
    'forgot password' => ['/forgot-password', '/'],
    'signup' => ['/signup', '/'],
    'dashboard' => ['/dashboard', '/'],
    'account' => ['/account', '/'],
    'image directory' => ['/image', '/pdf'],
    'image tool' => ['/image/compress', '/pdf'],
    'text directory' => ['/text', '/pdf'],
    'text tool' => ['/text/word-counter', '/pdf'],
    'developer directory' => ['/developer', '/pdf'],
    'developer tool' => ['/developer/json-formatter', '/pdf'],
    'generators directory' => ['/generators', '/pdf'],
    'generator tool' => ['/generators/qr-code', '/pdf'],
    'pages directory' => ['/pages', '/'],
    'about page alias' => ['/pages/about', '/about'],
]);

it('serves robots rules', function () {
    $this->get('/robots.txt')->assertOk()->assertHeader('Content-Type', 'text/plain; charset=UTF-8')->assertSee('Sitemap:');
});
