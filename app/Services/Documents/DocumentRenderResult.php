<?php

namespace App\Services\Documents;

final readonly class DocumentRenderResult
{
    public function __construct(
        public int $pageCount,
        public int $itemCount,
        public int $sectionCount,
        public bool $hasLogo,
        public string $paperSize,
        public int $durationMilliseconds,
    ) {}
}
