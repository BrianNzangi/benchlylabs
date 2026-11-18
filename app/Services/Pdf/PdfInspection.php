<?php

namespace App\Services\Pdf;

final readonly class PdfInspection
{
    public function __construct(
        public bool $valid,
        public bool $encrypted,
        public ?int $pageCount,
    ) {}
}
