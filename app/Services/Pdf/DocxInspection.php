<?php

namespace App\Services\Pdf;

final readonly class DocxInspection
{
    public function __construct(
        public int $entryCount,
        public int $expandedBytes,
        public int $characterCount,
        public int $mediaCount,
        public int $mediaBytes,
        public bool $hasTables,
        public bool $hasImages,
        public bool $hasHeadersOrFooters,
    ) {}

    /** @return array{entries:int,expanded_bytes:int,characters:int,media_count:int,media_bytes:int,has_tables:bool,has_images:bool,has_headers_or_footers:bool} */
    public function toArray(): array
    {
        return [
            'entries' => $this->entryCount,
            'expanded_bytes' => $this->expandedBytes,
            'characters' => $this->characterCount,
            'media_count' => $this->mediaCount,
            'media_bytes' => $this->mediaBytes,
            'has_tables' => $this->hasTables,
            'has_images' => $this->hasImages,
            'has_headers_or_footers' => $this->hasHeadersOrFooters,
        ];
    }
}
