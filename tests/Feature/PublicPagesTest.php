<?php

use App\Support\Tools\FileActionResolver;
use App\Support\Tools\ToolCategory;
use App\Support\Tools\ToolRegistry;
use Inertia\Testing\AssertableInertia as Assert;

it('renders the homepage with server-provided SEO and PDF-only file routing without a tool catalog', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('home')->where('seo.title', 'Benchly Labs | Free PDF & Document Tools Online')
        ->where('seo.description', 'Edit, convert, compress and merge PDFs, or create invoices, receipts and quotations — free browser-based document tools with no signup or install.')
        ->missing('discoveryCategories')
        ->missing('featuredTools')
        ->missing('pdfTools')
        ->has('toolGroups', 5)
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

it('renders the unified workspace and metadata', function () {
    $this->get('/workspace')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/workspace/apps')
        ->where('seo.title', 'All Free PDF & Document Tools | Benchly Labs')
        ->has('groups', 6));
});

it('renders every enabled PDF tool and rejects unknown tools', function () {
    $registry = app(ToolRegistry::class);
    foreach ($registry->byCategory(ToolCategory::Pdf) as $tool) {
        $this->get($tool->route())->assertOk();
    }
    $this->get('/workspace/not-a-tool')->assertNotFound();
});

it('exposes migrated multi-file and single-file destinations to the workflow manifest', function () {
    $this->get('/workspace/merge')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('fileActionManifest.pdf.sourceFormat', 'pdf'));

    $manifest = app(FileActionResolver::class)->manifest();
    $pdfActions = collect($manifest['pdf']['groups'])->flatMap(fn (array $group) => $group['actions']);

    expect($pdfActions->firstWhere('toolId', 'merge-pdf')['workflowEnabled'])->toBeTrue()
        ->and($pdfActions->firstWhere('toolId', 'pdf-to-jpg')['workflowEnabled'])->toBeTrue()
        ->and(collect($manifest['jpg']['groups'])->flatMap(fn (array $group) => $group['actions'])->firstWhere('toolId', 'jpg-to-pdf')['workflowEnabled'])->toBeTrue()
        ->and(collect($manifest['jpg']['groups'])->flatMap(fn (array $group) => $group['actions'])->pluck('outputFormat')->all())->toBe(['pdf']);
});

it('provides file workflow recommendations to representative document tools', function () {
    $this->get('/workspace/compress')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('fileActionManifest.pdf.sourceFormat', 'pdf'));

    $this->get('/workspace/from-word')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('fileActionManifest.docx.sourceFormat', 'docx'));
});

it('provides merge PDF metadata from the registry', function () {
    $this->get('/workspace/merge')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/merge')
        ->where('seo.title', 'Free Merge PDF Online | Combine PDFs | Benchly Labs')
        ->where('seo.description', 'Combine multiple PDF files into one document online. Reorder pages, preview the result and download your merged PDF securely.')
        ->where('limits.minFiles', 2)
        ->where('limits.maxFiles', 20));
});

it('redirects legacy workspace urls and removed public sections to their workspace equivalents', function (string $from, string $to) {
    $this->get($from)->assertRedirect($to)->assertStatus(301);
})->with([
    'pricing' => ['/pricing', '/'],
    'login' => ['/login', '/'],
    'register' => ['/register', '/'],
    'forgot password' => ['/forgot-password', '/'],
    'signup' => ['/signup', '/'],
    'dashboard' => ['/dashboard', '/'],
    'account' => ['/account', '/'],
    'image directory' => ['/image', '/workspace'],
    'image tool' => ['/image/compress', '/workspace'],
    'text directory' => ['/text', '/workspace'],
    'text tool' => ['/text/word-counter', '/workspace'],
    'developer directory' => ['/developer', '/workspace'],
    'developer tool' => ['/developer/json-formatter', '/workspace'],
    'generators directory' => ['/generators', '/workspace'],
    'generator tool' => ['/generators/qr-code', '/workspace'],
    'legacy pdf directory' => ['/pdf', '/workspace'],
    'legacy pdf tool' => ['/pdf/merge', '/workspace/merge'],
    'legacy documents directory' => ['/documents', '/workspace'],
    'legacy documents tool' => ['/documents/invoice-generator', '/workspace/invoice-generator'],
    'pages directory' => ['/pages', '/'],
    'about page alias' => ['/pages/about', '/about'],
]);

it('serves robots rules', function () {
    $this->get('/robots.txt')->assertOk()->assertHeader('Content-Type', 'text/plain; charset=UTF-8')->assertSee('Sitemap:');
});
