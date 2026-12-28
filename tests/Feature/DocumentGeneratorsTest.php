<?php

use App\Support\Documents\DocumentTemplateRegistry;
use App\Support\Documents\DocumentType;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('redirects legacy document category and tool urls to the unified workspace', function () {
    $this->get('/documents')->assertRedirect('/workspace')->assertStatus(301);
    $this->get('/documents/invoice-generator')->assertRedirect('/workspace/invoice-generator')->assertStatus(301);
});

it('renders each document generator for guests with its templates and limits', function (string $slug, string $component, string $toolId, string $type, array $templates, string $seoTitle) {
    $this->get('/workspace/'.$slug)->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component($component)
        ->where('tool.id', $toolId)
        ->where('tool.enabled', true)
        ->where('tool.route', '/workspace/'.$slug)
        ->where('seo.title', $seoTitle)
        ->where('defaults.type', $type)
        ->where('defaults.currency', 'USD')
        ->where('defaults.paperSize', 'a4')
        ->where('limits.maxLineItems', 100)
        ->where('limits.maxCharges', 10)
        ->where('limits.ttlMinutes', 60)
        ->has('limits.paperSizes', 2)
        ->has('currencies', 23)
        ->has('accentColors', 8)
        ->has('fontFamilies', 4)
        ->where('fontFamilies.0.value', 'inter')
        ->where('fontFamilies.0.label', 'Inter')
        ->has('templates', count($templates))
        ->where('templates.0.id', $templates[0])
        ->where('templates.0.name', 'Signature')
        ->where('templates.'.(count($templates) - 1).'.id', $templates[count($templates) - 1])
        ->has('relatedTools', 2)
        ->has('appGroups', 6)
        ->where('appGroups.5.id', 'documents')
        ->where('appGroups.5.name', 'Create documents')
        ->has('fileActionManifest')
        ->has('ads'));
})->with([
    'invoice' => [
        'invoice-generator',
        'tools/documents/invoice-generator',
        'invoice-generator',
        'invoice',
        ['standard', 'minimal', 'modern', 'professional', 'corporate'],
        'Invoice Generator | Create and Download PDF Invoices | Benchly Labs',
    ],
    'receipt' => [
        'receipt-generator',
        'tools/documents/receipt-generator',
        'receipt-generator',
        'receipt',
        ['standard', 'compact', 'modern', 'retail', 'service'],
        'Receipt Generator | Create and Download PDF Receipts | Benchly Labs',
    ],
    'quotation' => [
        'quotation-generator',
        'tools/documents/quotation-generator',
        'quotation-generator',
        'quotation',
        ['standard', 'modern', 'professional', 'corporate', 'simple'],
        'Quotation Generator | Create and Download PDF Quotations | Benchly Labs',
    ],
]);

it('returns 404 for an unknown document tool', function () {
    $this->get('/workspace/statement-generator')->assertNotFound();
});

it('groups the document generators in the shared navigation', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('nav', 2)
        ->where('nav.1.id', 'documents')
        ->where('nav.1.name', 'Documents')
        ->where('nav.1.route', '/workspace')
        ->has('nav.1.groups.0.tools', 3)
        ->where('nav.1.groups.0.tools.0.route', '/workspace/invoice-generator')
        ->where('nav.1.groups.0.tools.2.route', '/workspace/quotation-generator'));
});

it('includes the documents category and generators in discovery files', function () {
    $sitemap = $this->get('/sitemap.xml')->getContent();

    expect($sitemap)->toContain(url('/workspace'))
        ->toContain(url('/workspace/invoice-generator'))
        ->toContain(url('/workspace/receipt-generator'))
        ->toContain(url('/workspace/quotation-generator'))
        ->not->toContain(url('/documents'));

    $llms = $this->get('/llms.txt')->getContent();

    expect($llms)->toContain('## Documents')
        ->toContain(url('/workspace/invoice-generator'))
        ->toContain(url('/workspace/receipt-generator'))
        ->toContain(url('/workspace/quotation-generator'));
});

it('keeps the three generators on the shared editor without browser persistence', function () {
    $root = resource_path('js');

    foreach ([
        'invoice-generator' => 'invoice',
        'receipt-generator' => 'receipt',
        'quotation-generator' => 'quotation',
    ] as $page => $type) {
        expect(file_get_contents($root.'/pages/tools/documents/'.$page.'.tsx'))
            ->toContain('DocumentWorkspace', 'type="'.$type.'"');
    }

    $workspace = file_get_contents($root.'/components/documents/document-workspace.tsx');

    expect($workspace)
        ->toContain("router.post('/documents/render'", 'calculate(document,', 'forceFormData', 'URL.createObjectURL')
        ->toContain('DocumentCanvas', 'TemplatePicker', 'TotalsSummary')
        ->toContain('Custom accent colour', 'business-logo', 'fontFamilies', 'document-font', 'Font')
        ->toContain('ToolWorkbench', 'ToolSidebar', 'ToolWorkspaceHeader', 'app={tool}', 'sidebar={sidebar}', 'showHeader={false}', 'showFooter={false}')
        ->toContain('ToolProgressPanel', 'ToolResultSidebar', 'onKeepEditing={keepEditing}', 'keepEditing')
        ->not->toContain('localStorage', 'sessionStorage', 'analytics', 'document.cookie');

    expect(file_get_contents($root.'/components/documents/document-canvas.tsx'))
        ->toContain('data-testid="document-canvas"', 'paper-surface', 'Add Your Logo', 'previewTotalsRows', 'Bill To', 'Line Item', 'Remove item')
        ->toContain('document-discount-value', 'document-tax-value', 'document-shipping', 'TotalsModeInput', 'Repeat2', 'Switch discount to fixed amount', 'Switch tax to fixed amount')
        ->not->toContain('<select', 'localStorage', 'sessionStorage');

    expect(file_get_contents($root.'/components/documents/template-picker.tsx'))
        ->toContain('SelectTrigger', 'SelectContent', 'SelectItem');

    expect(file_get_contents($root.'/components/documents/fields.tsx'))
        ->toContain('SelectTrigger', 'SelectContent', 'SelectItem');

    expect(file_get_contents($root.'/components/documents/document-preview.tsx'))
        ->toContain('previewTotalsRows', 'previewItems', 'data-testid="document-preview"')
        ->not->toContain('localStorage', 'sessionStorage');
});

it('exposes the shared template catalogue through the registry', function () {
    $registry = new DocumentTemplateRegistry;

    expect($registry->catalog())->toHaveCount(9)
        ->and(array_column($registry->forType(DocumentType::Invoice), 'id'))->toBe(['standard', 'minimal', 'modern', 'professional', 'corporate'])
        ->and(array_column($registry->forType(DocumentType::Receipt), 'id'))->toBe(['standard', 'compact', 'modern', 'retail', 'service'])
        ->and(array_column($registry->forType(DocumentType::Quotation), 'id'))->toBe(['standard', 'modern', 'professional', 'corporate', 'simple']);
});
