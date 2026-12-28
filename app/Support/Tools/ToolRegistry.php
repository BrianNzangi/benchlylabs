<?php

namespace App\Support\Tools;

use App\Services\Tools\ToolAssetManager;
use Illuminate\Support\Collection;

final class ToolRegistry
{
    /** @var Collection<int, Tool> */
    private Collection $tools;

    public function __construct()
    {
        $assets = app(ToolAssetManager::class)->allResolved();

        $this->tools = collect([
            new Tool('merge-pdf', 'Merge PDF', 'merge', ToolCategory::Pdf, 'Combine multiple PDF documents into one PDF.', 'Combine PDFs into one document.', 'Files', true, true, 'Merge PDF Online | Benchly Labs', 'Merge multiple PDF files into one document quickly and securely.', ['combine', 'join'], functionGroup: ToolFunction::Edit),
            new Tool('split-pdf', 'Split PDF', 'split', ToolCategory::Pdf, 'Split or extract pages from a PDF.', 'Separate or extract PDF pages.', 'Scissors', true, true, keywords: ['separate', 'pages'], functionGroup: ToolFunction::Edit),
            new Tool('compress-pdf', 'Compress PDF', 'compress', ToolCategory::Pdf, 'Reduce PDF file size.', 'Make a PDF smaller.', 'Minimize2', true, true, 'Compress PDF Online | Benchly Labs', 'Reduce PDF file size online with balanced, strong, or maximum compression.', ['reduce', 'size'], functionGroup: ToolFunction::Optimize),
            new Tool('ocr-pdf', 'OCR PDF', 'ocr', ToolCategory::Pdf, 'Make scanned PDFs searchable and selectable.', 'Add a searchable text layer to scans.', 'ScanText', true, true, 'OCR PDF Online | Benchly Labs', 'Make scanned PDF text searchable, selectable and copyable online.', ['scan', 'searchable', 'text'], functionGroup: ToolFunction::Extract),
            new Tool('pdf-to-jpg', 'PDF to JPG', 'to-jpg', ToolCategory::Pdf, 'Convert PDF pages into JPG images.', 'Turn PDF pages into JPG images.', 'Images', true, true, keywords: ['convert', 'image', 'jpeg'], functionGroup: ToolFunction::Convert),
            new Tool('jpg-to-pdf', 'JPG to PDF', 'from-jpg', ToolCategory::Pdf, 'Convert one or more JPG images into a PDF.', 'Turn JPG images into a PDF.', 'FileImage', true, true, keywords: ['convert', 'image', 'jpeg'], functionGroup: ToolFunction::Convert),
            new Tool('rotate-pdf', 'Rotate PDF', 'rotate', ToolCategory::Pdf, 'Rotate pages inside a PDF.', 'Turn PDF pages the right way.', 'RotateCw', true, true, keywords: ['turn', 'pages'], functionGroup: ToolFunction::Edit),
            new Tool('extract-pdf-pages', 'Extract PDF Pages', 'extract-pages', ToolCategory::Pdf, 'Extract selected pages into another PDF.', 'Save selected pages as a new PDF.', 'FileOutput', true, true, keywords: ['pages', 'select'], functionGroup: ToolFunction::Extract),
            new Tool('delete-pdf-pages', 'Delete PDF Pages', 'delete-pages', ToolCategory::Pdf, 'Remove selected pages from a PDF.', 'Remove pages you do not need.', 'FileX2', true, true, keywords: ['remove', 'pages'], functionGroup: ToolFunction::Edit),
            new Tool('protect-pdf', 'Protect PDF', 'protect', ToolCategory::Pdf, 'Password-protect a PDF.', 'Add password protection to a PDF.', 'ShieldCheck', true, true, keywords: ['password', 'encrypt'], functionGroup: ToolFunction::Security),
            new Tool('unlock-pdf', 'Unlock PDF', 'unlock', ToolCategory::Pdf, 'Remove password protection when you possess the correct password.', 'Remove a PDF password you know.', 'LockOpen', true, true, keywords: ['password', 'decrypt'], functionGroup: ToolFunction::Security),
            new Tool('pdf-to-word', 'Convert to Word', 'to-word', ToolCategory::Pdf, 'Convert PDFs into editable Word documents.', 'Turn a PDF into an editable DOCX.', 'FileType2', true, true, 'PDF to Word Online | Benchly Labs', 'Convert native, scanned and mixed PDFs into editable Word documents online.', ['convert', 'docx', 'word', 'editable'], functionGroup: ToolFunction::Convert),
            new Tool('word-to-pdf', 'Word to PDF', 'from-word', ToolCategory::Pdf, 'Convert DOCX documents into PDFs.', 'Turn a Word document into a PDF.', 'FileOutput', true, false, 'Word to PDF Online | Benchly Labs', 'Convert DOCX Word documents into searchable PDF files securely.', ['convert', 'docx', 'word'], functionGroup: ToolFunction::Convert),
            new Tool('pdf-page-numbers', 'Add Page Numbers', 'page-numbers', ToolCategory::Pdf, 'Add page numbers to a PDF.', 'Number PDF pages with controlled placement and formatting.', 'ListOrdered', true, false, 'Add Page Numbers to PDF Online | Benchly Labs', 'Add page numbers to PDF files online. Choose the pages, numbering format and position, then download your numbered PDF.', ['number', 'footer', 'header', 'pages'], functionGroup: ToolFunction::Edit),
            new Tool('pdf-watermark', 'Watermark PDF', 'watermark', ToolCategory::Pdf, 'Add a text watermark to a PDF.', 'Mark PDF pages with controlled text, placement and opacity.', 'Stamp', true, false, 'Watermark PDF Online | Add Text Watermark | Benchly Labs', 'Add a text watermark to PDF files online. Choose the pages, position, rotation, size and opacity, then download your watermarked PDF.', ['stamp', 'confidential', 'draft', 'text'], functionGroup: ToolFunction::Edit),
            new Tool('create-pdf', 'Create PDF', 'create', ToolCategory::Pdf, 'Create a new PDF from scratch with text, shapes, images and multiple pages.', 'Build a new PDF document from a blank canvas.', 'FilePlus2', true, true, 'Create PDF Online | Free PDF Maker | Benchly Labs', 'Create a PDF from scratch with text, shapes, images, annotations and multiple pages. Download your PDF securely.', ['create', 'make', 'blank', 'editor', 'document'], functionGroup: ToolFunction::Edit),
            new Tool('invoice-generator', 'Invoice Generator', 'invoice-generator', ToolCategory::Documents, 'Create itemised invoices with tax, discounts and totals.', 'Build a professional invoice and download it as a PDF.', 'FileText', true, false, 'Invoice Generator | Create and Download PDF Invoices | Benchly Labs', 'Create an invoice with line items, tax, discounts and payment details, then download or print it as a PDF.', ['invoice', 'billing', 'bill', 'tax', 'receipt'], functionGroup: ToolFunction::Create),
            new Tool('receipt-generator', 'Receipt Generator', 'receipt-generator', ToolCategory::Documents, 'Create payment receipts with tax, discounts and change returned.', 'Record a completed payment as a downloadable receipt.', 'Receipt', true, false, 'Receipt Generator | Create and Download PDF Receipts | Benchly Labs', 'Create a receipt for a completed payment with line items, tax, change returned and a refund policy.', ['receipt', 'payment', 'paid', 'proof of payment'], functionGroup: ToolFunction::Create),
            new Tool('quotation-generator', 'Quotation Generator', 'quotation-generator', ToolCategory::Documents, 'Create quotations with validity dates, terms and acceptance.', 'Prepare a professional quotation and download it as a PDF.', 'Quote', true, false, 'Quotation Generator | Create and Download PDF Quotations | Benchly Labs', 'Create a quotation with line items, tax, discounts, validity dates, terms and an optional acceptance section.', ['quotation', 'quote', 'estimate', 'proposal'], functionGroup: ToolFunction::Create),
        ])->map(fn (Tool $tool): Tool => $this->withAssets($tool, $assets[$tool->id] ?? null))->values();
    }

    /** @param array{iconUrl: ?string, iconBackground: string, artworkUrl: ?string, artworkIsCustom: bool, artworkAlt: ?string}|null $asset */
    private function withAssets(Tool $tool, ?array $asset): Tool
    {
        return new Tool(
            id: $tool->id,
            name: $tool->name,
            slug: $tool->slug,
            category: $tool->category,
            description: $tool->description,
            shortDescription: $tool->shortDescription,
            icon: $tool->icon,
            enabled: $tool->enabled,
            featured: $tool->featured,
            seoTitle: $tool->seoTitle,
            seoDescription: $tool->seoDescription,
            keywords: $tool->keywords,
            processing: $tool->processing,
            functionGroup: $tool->functionGroup,
            iconUrl: $asset['iconUrl'] ?? null,
            iconBackground: $asset['iconBackground'] ?? (string) config('tools.assets.default_icon_background', '#3B82F6'),
            artworkUrl: $asset['artworkUrl'] ?? $this->fallbackArtwork($tool->id),
            artworkIsCustom: $asset['artworkIsCustom'] ?? false,
            artworkAlt: $asset['artworkAlt'] ?? null,
        );
    }

    private function fallbackArtwork(string $toolId): ?string
    {
        $relative = "/images/apps/{$toolId}.svg";

        return is_file(public_path(ltrim($relative, '/'))) ? $relative : null;
    }

    public function all(): Collection
    {
        return $this->tools;
    }

    public function enabled(): Collection
    {
        return $this->tools->where('enabled', true)->values();
    }

    public function featured(): Collection
    {
        return $this->enabled()->where('featured', true)->values();
    }

    public function byCategory(ToolCategory $category): Collection
    {
        return $this->enabled()->where('category', $category)->values();
    }

    public function categoryHasEnabledTools(ToolCategory $category): bool
    {
        return $this->byCategory($category)->isNotEmpty();
    }

    public function find(string $identifier): ?Tool
    {
        return $this->tools->first(fn (Tool $tool) => $tool->id === $identifier);
    }

    public function findBySlug(ToolCategory $category, string $slug): ?Tool
    {
        return $this->tools->first(fn (Tool $tool) => $tool->category === $category && $tool->slug === $slug);
    }

    public function findPublicBySlug(ToolCategory $category, string $slug): ?Tool
    {
        $tool = $this->findBySlug($category, $slug);

        return $tool?->enabled ? $tool : null;
    }

    public function findPublicBySlugAcrossCategories(string $slug): ?Tool
    {
        foreach (ToolCategory::cases() as $category) {
            $tool = $this->findPublicBySlug($category, $slug);

            if ($tool !== null) {
                return $tool;
            }
        }

        return null;
    }

    public function related(Tool $tool, int $limit = 3): Collection
    {
        return $this->byCategory($tool->category)->reject(fn (Tool $candidate) => $candidate->id === $tool->id)->take($limit)->values();
    }

    /** @return Collection<int, array{id: string, name: string, tools: Collection<int, Tool>}> */
    public function catalogGroups(ToolCategory $category): Collection
    {
        return $this->groupByFunction($this->byCategory($category));
    }

    /** @return Collection<int, array{id: string, name: string, tools: Collection<int, Tool>}> */
    public function featuredGroups(ToolCategory $category): Collection
    {
        return $this->groupByFunction($this->byCategory($category)->where('featured', true));
    }

    /**
     * @param  Collection<int, Tool>  $tools
     * @return Collection<int, array{id: string, name: string, tools: Collection<int, Tool>}>
     */
    private function groupByFunction(Collection $tools): Collection
    {
        return collect(ToolFunction::cases())
            ->map(fn (ToolFunction $function): array => [
                'id' => $function->value,
                'name' => $function->label(),
                'tools' => $tools->filter(fn (Tool $tool): bool => $tool->functionGroup === $function)->values(),
            ])
            ->filter(fn (array $group): bool => $group['tools']->isNotEmpty())
            ->values();
    }
}
