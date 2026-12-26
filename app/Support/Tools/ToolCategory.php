<?php

namespace App\Support\Tools;

enum ToolCategory: string
{
    case Pdf = 'pdf';
    case Documents = 'documents';

    public function label(): string
    {
        return match ($this) {
            self::Pdf => 'PDF Tools',
            self::Documents => 'Documents',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::Pdf => 'Edit, convert, optimize, and secure PDF documents.',
            self::Documents => 'Create invoices, receipts and quotations as print-ready PDFs.',
        };
    }
}
