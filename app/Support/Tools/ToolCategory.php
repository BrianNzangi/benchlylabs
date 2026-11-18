<?php

namespace App\Support\Tools;

enum ToolCategory: string
{
    case Pdf = 'pdf';

    public function label(): string
    {
        return 'PDF Tools';
    }

    public function description(): string
    {
        return 'Edit, convert, optimize, and secure PDF documents.';
    }
}
