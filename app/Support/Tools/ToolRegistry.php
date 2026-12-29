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
            new Tool('merge-pdf', 'Merge PDF', 'merge', ToolCategory::Pdf, 'Combine multiple PDF documents into one PDF.', 'Combine PDFs into one document.', 'Files', true, true, 'Free Merge PDF Online | Combine PDFs | Benchly Labs', 'Combine multiple PDF files into one document online. Reorder pages, preview the result and download your merged PDF securely.', ['combine', 'join'], functionGroup: ToolFunction::Edit),
            new Tool('split-pdf', 'Split PDF', 'split', ToolCategory::Pdf, 'Split or extract pages from a PDF.', 'Separate or extract PDF pages.', 'Scissors', true, true, 'Free Split PDF Online | Extract Pages | Benchly Labs', 'Split a PDF into separate files or extract selected pages online. Preview pages, choose ranges and download your results securely.', ['separate', 'pages'], functionGroup: ToolFunction::Edit),
            new Tool('compress-pdf', 'Compress PDF', 'compress', ToolCategory::Pdf, 'Reduce PDF file size.', 'Make a PDF smaller.', 'Minimize2', true, true, 'Free Compress PDF Online | Reduce File Size | Benchly Labs', 'Reduce PDF file size online with balanced, strong, or maximum compression. Keep documents easy to share without losing clarity.', ['reduce', 'size'], functionGroup: ToolFunction::Optimize),
            new Tool('ocr-pdf', 'OCR PDF', 'ocr', ToolCategory::Pdf, 'Make scanned PDFs searchable and selectable.', 'Add a searchable text layer to scans.', 'ScanText', true, true, 'Free OCR PDF Online | Make Scans Searchable | Benchly Labs', 'Make scanned PDF text searchable, selectable and copyable online. Add a clean text layer so you can find and reuse content.', ['scan', 'searchable', 'text'], functionGroup: ToolFunction::Extract),
            new Tool('pdf-to-jpg', 'PDF to JPG', 'to-jpg', ToolCategory::Pdf, 'Convert PDF pages into JPG images.', 'Turn PDF pages into JPG images.', 'Images', true, true, 'Free PDF to JPG Converter Online | Benchly Labs', 'Convert PDF pages into JPG images online. Choose pages, preview the output and download clear images ready to share or reuse.', ['convert', 'image', 'jpeg'], functionGroup: ToolFunction::Convert),
            new Tool('jpg-to-pdf', 'JPG to PDF', 'from-jpg', ToolCategory::Pdf, 'Convert one or more JPG images into a PDF.', 'Turn JPG images into a PDF.', 'FileImage', true, true, 'Free JPG to PDF Converter Online | Benchly Labs', 'Convert one or more JPG images into a single PDF online. Arrange image order, check the preview and download your PDF securely.', ['convert', 'image', 'jpeg'], functionGroup: ToolFunction::Convert),
            new Tool('rotate-pdf', 'Rotate PDF', 'rotate', ToolCategory::Pdf, 'Rotate pages inside a PDF.', 'Turn PDF pages the right way.', 'RotateCw', true, true, 'Free Rotate PDF Online | Turn PDF Pages | Benchly Labs', 'Rotate pages inside a PDF online. Preview the corrected orientation, apply it to individual or all pages, and download the file.', ['turn', 'pages'], functionGroup: ToolFunction::Edit),
            new Tool('extract-pdf-pages', 'Extract PDF Pages', 'extract-pages', ToolCategory::Pdf, 'Extract selected pages into another PDF.', 'Save selected pages as a new PDF.', 'FileOutput', true, true, 'Free Extract PDF Pages Online | Benchly Labs', 'Extract selected pages from a PDF into a new file online. Choose the pages you need, reorder them and download a clean PDF.', ['pages', 'select'], functionGroup: ToolFunction::Extract),
            new Tool('delete-pdf-pages', 'Delete PDF Pages', 'delete-pages', ToolCategory::Pdf, 'Remove selected pages from a PDF.', 'Remove pages you do not need.', 'FileX2', true, true, 'Free Delete PDF Pages Online | Benchly Labs', 'Remove unwanted pages from a PDF online. Preview each page, select what to delete and download the cleaned file securely.', ['remove', 'pages'], functionGroup: ToolFunction::Edit),
            new Tool('protect-pdf', 'Protect PDF', 'protect', ToolCategory::Pdf, 'Password-protect a PDF.', 'Add password protection to a PDF.', 'ShieldCheck', true, true, 'Free Protect PDF Online | Add Password | Benchly Labs', 'Add password protection to a PDF online. Secure sensitive files before sharing them and download the protected copy.', ['password', 'encrypt'], functionGroup: ToolFunction::Security),
            new Tool('unlock-pdf', 'Unlock PDF', 'unlock', ToolCategory::Pdf, 'Remove password protection when you possess the correct password.', 'Remove a PDF password you know.', 'LockOpen', true, true, 'Free Unlock PDF Online | Remove Password | Benchly Labs', 'Remove password protection from a PDF you own or have permission to edit. Unlock the file online and download a usable copy.', ['password', 'decrypt'], functionGroup: ToolFunction::Security),
            new Tool('pdf-to-word', 'Convert to Word', 'to-word', ToolCategory::Pdf, 'Convert PDFs into editable Word documents.', 'Turn a PDF into an editable DOCX.', 'FileType2', true, true, 'Free PDF to Word Converter Online | Benchly Labs', 'Convert native, scanned and mixed PDFs into editable Word documents online. Download a DOCX you can revise and reuse.', ['convert', 'docx', 'word', 'editable'], functionGroup: ToolFunction::Convert),
            new Tool('word-to-pdf', 'Word to PDF', 'from-word', ToolCategory::Pdf, 'Convert DOCX documents into PDFs.', 'Turn a Word document into a PDF.', 'FileOutput', true, false, 'Free Word to PDF Converter Online | Benchly Labs', 'Turn DOCX Word documents into searchable PDF files online. Upload a document and download a clean, ready-to-share PDF.', ['convert', 'docx', 'word'], functionGroup: ToolFunction::Convert),
            new Tool('pdf-page-numbers', 'Add Page Numbers', 'page-numbers', ToolCategory::Pdf, 'Add page numbers to a PDF.', 'Number PDF pages with controlled placement and formatting.', 'ListOrdered', true, false, 'Free Add Page Numbers to PDF Online | Benchly Labs', 'Add page numbers to PDF files online. Choose the pages, numbering format and position, then download your numbered PDF.', ['number', 'footer', 'header', 'pages'], functionGroup: ToolFunction::Edit),
            new Tool('pdf-watermark', 'Watermark PDF', 'watermark', ToolCategory::Pdf, 'Add a text watermark to a PDF.', 'Mark PDF pages with controlled text, placement and opacity.', 'Stamp', true, false, 'Free Watermark PDF Online | Add Text Watermarks | Benchly Labs', 'Add a text watermark to PDF files online. Choose the pages, position, rotation, size and opacity, then download your watermarked PDF.', ['stamp', 'confidential', 'draft', 'text'], functionGroup: ToolFunction::Edit),
            new Tool('create-pdf', 'Create PDF', 'create', ToolCategory::Pdf, 'Create a new PDF from scratch with text, shapes, images and multiple pages.', 'Build a new PDF document from a blank canvas.', 'FilePlus2', true, true, 'Free Create PDF Online | PDF Maker & Editor | Benchly Labs', 'Create a PDF from scratch with text, shapes, images, annotations and multiple pages. Download your finished PDF securely.', ['create', 'make', 'blank', 'editor', 'document'], functionGroup: ToolFunction::Edit),
            new Tool('invoice-generator', 'Invoice Generator', 'invoice-generator', ToolCategory::Documents, 'Create itemised invoices with tax, discounts and totals.', 'Build a professional invoice and download it as a PDF.', 'FileText', true, false, 'Free Invoice Generator | Create PDF Invoices | Benchly Labs', 'Create branded invoices with line items, tax, discounts, payment details and totals. Preview and download print-ready PDF invoices free.', ['invoice', 'billing', 'bill', 'tax', 'receipt'], functionGroup: ToolFunction::Create),
            new Tool('receipt-generator', 'Receipt Generator', 'receipt-generator', ToolCategory::Documents, 'Create payment receipts with tax, discounts and change returned.', 'Record a completed payment as a downloadable receipt.', 'Receipt', true, false, 'Free Receipt Generator | Create PDF Receipts | Benchly Labs', 'Create a payment receipt with line items, tax, change returned and a refund policy. Preview and download a clean PDF receipt free.', ['receipt', 'payment', 'paid', 'proof of payment'], functionGroup: ToolFunction::Create),
            new Tool('quotation-generator', 'Quotation Generator', 'quotation-generator', ToolCategory::Documents, 'Create quotations with validity dates, terms and acceptance.', 'Prepare a professional quotation and download it as a PDF.', 'Quote', true, false, 'Free Quotation Generator | Create PDF Quotes | Benchly Labs', 'Build a quotation with line items, tax, discounts, validity dates, terms and optional acceptance. Download a professional PDF quote free.', ['quotation', 'quote', 'estimate', 'proposal'], functionGroup: ToolFunction::Create),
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
