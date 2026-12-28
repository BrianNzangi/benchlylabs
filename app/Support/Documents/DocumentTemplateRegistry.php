<?php

namespace App\Support\Documents;

final class DocumentTemplateRegistry
{
    /** @var array<string, DocumentTemplate>|null */
    private ?array $templates = null;

    /** @return array<string, DocumentTemplate> */
    public function all(): array
    {
        return $this->templates ??= [
            'standard' => new DocumentTemplate(
                id: 'standard',
                name: 'Signature',
                description: 'A modern branded layout with a soft header panel, clean item rows and an accent total.',
                supportedTypes: [DocumentType::Invoice, DocumentType::Receipt, DocumentType::Quotation],
                paperSizes: ['a4', 'letter'],
                accentColor: '#2563eb',
                textColor: '#111827',
                mutedColor: '#6b7280',
                ruleColor: '#e5e7eb',
                margins: ['top' => 48.0, 'right' => 56.0, 'bottom' => 48.0, 'left' => 56.0],
                typography: ['title' => 28.0, 'heading' => 13.0, 'body' => 9.5, 'small' => 8.0],
                table: ['rowPadding' => 9.0, 'columnGap' => 10.0],
                showLogo: true,
                showPageNumbers: true,
            ),
            'compact' => new DocumentTemplate(
                id: 'compact',
                name: 'Compact',
                description: 'Tighter margins and smaller type for short receipts and narrow printing.',
                supportedTypes: [DocumentType::Receipt],
                paperSizes: ['a4', 'letter'],
                accentColor: '#1f2937',
                textColor: '#111827',
                mutedColor: '#6b7280',
                ruleColor: '#e5e7eb',
                margins: ['top' => 36.0, 'right' => 36.0, 'bottom' => 40.0, 'left' => 36.0],
                typography: ['title' => 20.0, 'heading' => 10.0, 'body' => 9.0, 'small' => 8.0],
                table: ['rowPadding' => 4.0, 'columnGap' => 8.0],
                showLogo: true,
                showPageNumbers: true,
            ),
            'minimal' => new DocumentTemplate(
                id: 'minimal',
                name: 'Minimal',
                description: 'Quiet black-and-white styling with generous space and a single accent rule.',
                supportedTypes: [DocumentType::Invoice],
                paperSizes: ['a4', 'letter'],
                accentColor: '#111827',
                textColor: '#1f2937',
                mutedColor: '#6b7280',
                ruleColor: '#e5e7eb',
                margins: ['top' => 60.0, 'right' => 52.0, 'bottom' => 56.0, 'left' => 52.0],
                typography: ['title' => 24.0, 'heading' => 11.0, 'body' => 9.5, 'small' => 8.0],
                table: ['rowPadding' => 7.0, 'columnGap' => 10.0],
                showLogo: true,
                showPageNumbers: true,
            ),
            'modern' => new DocumentTemplate(
                id: 'modern',
                name: 'Modern',
                description: 'A strong accent title, airy table rows and a confident totals block.',
                supportedTypes: [DocumentType::Invoice, DocumentType::Receipt, DocumentType::Quotation],
                paperSizes: ['a4', 'letter'],
                accentColor: '#4338ca',
                textColor: '#111827',
                mutedColor: '#6b7280',
                ruleColor: '#e0e7ff',
                margins: ['top' => 52.0, 'right' => 44.0, 'bottom' => 52.0, 'left' => 44.0],
                typography: ['title' => 28.0, 'heading' => 12.5, 'body' => 10.0, 'small' => 8.5],
                table: ['rowPadding' => 7.0, 'columnGap' => 10.0],
                showLogo: true,
                showPageNumbers: true,
            ),
            'professional' => new DocumentTemplate(
                id: 'professional',
                name: 'Professional',
                description: 'Navy headings and ruled sections for formal client billing.',
                supportedTypes: [DocumentType::Invoice, DocumentType::Quotation],
                paperSizes: ['a4', 'letter'],
                accentColor: '#1e3a8a',
                textColor: '#111827',
                mutedColor: '#475569',
                ruleColor: '#cbd5e1',
                margins: ['top' => 56.0, 'right' => 50.0, 'bottom' => 56.0, 'left' => 50.0],
                typography: ['title' => 25.0, 'heading' => 11.5, 'body' => 10.0, 'small' => 8.5],
                table: ['rowPadding' => 6.0, 'columnGap' => 10.0],
                showLogo: true,
                showPageNumbers: true,
            ),
            'corporate' => new DocumentTemplate(
                id: 'corporate',
                name: 'Corporate',
                description: 'Dark slate branding, compact rows and a precise totals table.',
                supportedTypes: [DocumentType::Invoice, DocumentType::Quotation],
                paperSizes: ['a4', 'letter'],
                accentColor: '#0f172a',
                textColor: '#111827',
                mutedColor: '#64748b',
                ruleColor: '#cbd5e1',
                margins: ['top' => 48.0, 'right' => 44.0, 'bottom' => 48.0, 'left' => 44.0],
                typography: ['title' => 24.0, 'heading' => 11.0, 'body' => 9.5, 'small' => 8.0],
                table: ['rowPadding' => 5.0, 'columnGap' => 9.0],
                showLogo: true,
                showPageNumbers: true,
            ),
            'retail' => new DocumentTemplate(
                id: 'retail',
                name: 'Retail',
                description: 'Narrow margins and compact rows for counter receipts and reprints.',
                supportedTypes: [DocumentType::Receipt],
                paperSizes: ['a4', 'letter'],
                accentColor: '#111827',
                textColor: '#111827',
                mutedColor: '#6b7280',
                ruleColor: '#e5e7eb',
                margins: ['top' => 32.0, 'right' => 28.0, 'bottom' => 36.0, 'left' => 28.0],
                typography: ['title' => 18.0, 'heading' => 9.5, 'body' => 8.5, 'small' => 7.5],
                table: ['rowPadding' => 3.0, 'columnGap' => 8.0],
                showLogo: true,
                showPageNumbers: false,
            ),
            'service' => new DocumentTemplate(
                id: 'service',
                name: 'Service',
                description: 'Teal headings and roomy rows for service and maintenance receipts.',
                supportedTypes: [DocumentType::Receipt],
                paperSizes: ['a4', 'letter'],
                accentColor: '#0f766e',
                textColor: '#111827',
                mutedColor: '#6b7280',
                ruleColor: '#ccfbf1',
                margins: ['top' => 40.0, 'right' => 36.0, 'bottom' => 40.0, 'left' => 36.0],
                typography: ['title' => 20.0, 'heading' => 10.0, 'body' => 9.0, 'small' => 8.0],
                table: ['rowPadding' => 4.0, 'columnGap' => 8.0],
                showLogo: true,
                showPageNumbers: true,
            ),
            'simple' => new DocumentTemplate(
                id: 'simple',
                name: 'Simple',
                description: 'A plain, spacious quotation with no decoration beyond the totals rule.',
                supportedTypes: [DocumentType::Quotation],
                paperSizes: ['a4', 'letter'],
                accentColor: '#111827',
                textColor: '#1f2937',
                mutedColor: '#6b7280',
                ruleColor: '#e5e7eb',
                margins: ['top' => 60.0, 'right' => 56.0, 'bottom' => 56.0, 'left' => 56.0],
                typography: ['title' => 22.0, 'heading' => 11.0, 'body' => 9.5, 'small' => 8.0],
                table: ['rowPadding' => 6.0, 'columnGap' => 10.0],
                showLogo: true,
                showPageNumbers: true,
            ),
        ];
    }

    public function find(string $id): ?DocumentTemplate
    {
        return $this->all()[$id] ?? null;
    }

    public function has(string $id): bool
    {
        return isset($this->all()[$id]);
    }

    public function defaultFor(DocumentType $type): DocumentTemplate
    {
        return $this->find($type->defaultTemplate()) ?? throw new \RuntimeException('Missing default template.');
    }

    /** @return list<array<string, mixed>> */
    public function forType(DocumentType $type): array
    {
        return array_values(array_map(
            fn (DocumentTemplate $template): array => $template->toArray(),
            array_filter($this->all(), fn (DocumentTemplate $template): bool => $template->supports($type)),
        ));
    }

    /** @return list<array<string, mixed>> */
    public function catalog(): array
    {
        return array_values(array_map(
            fn (DocumentTemplate $template): array => $template->toArray(),
            $this->all(),
        ));
    }
}
