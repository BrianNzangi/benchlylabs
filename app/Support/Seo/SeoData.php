<?php

namespace App\Support\Seo;

final readonly class SeoData
{
    /**
     * @param  list<array<string, mixed>>  $jsonLd
     */
    public function __construct(
        public string $title,
        public string $description,
        public string $canonical,
        public string $robots = 'index, follow',
        public string $type = 'website',
        public ?string $image = null,
        public ?string $publishedAt = null,
        public ?string $modifiedAt = null,
        public array $jsonLd = [],
        public ?string $imageAlt = null,
        public ?string $openGraphTitle = null,
        public ?string $openGraphDescription = null,
    ) {}

    public function toArray(): array
    {
        $image = $this->image ?? CanonicalUrl::to((string) config('seo.open_graph.fallback_image', '/brand/benchly-labs-og.png'));

        return [
            'title' => $this->title,
            'description' => $this->description,
            'canonical' => $this->canonical,
            'robots' => $this->robots,
            'type' => $this->type,
            'image' => $image,
            'imageAlt' => $this->imageAlt,
            'publishedAt' => $this->publishedAt,
            'modifiedAt' => $this->modifiedAt,
            'openGraph' => [
                'title' => $this->openGraphTitle ?? $this->title,
                'description' => $this->openGraphDescription ?? $this->description,
                'url' => $this->canonical,
                'type' => $this->type === 'article' ? 'article' : 'website',
                'image' => $image,
                'imageAlt' => $this->imageAlt,
                'siteName' => 'Benchly Labs',
            ],
            'jsonLd' => array_merge([StructuredData::organization(), StructuredData::website()], $this->jsonLd),
        ];
    }
}
