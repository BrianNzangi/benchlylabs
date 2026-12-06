<?php

namespace App\Support\Seo;

final readonly class SeoData
{
    public function __construct(
        public string $title,
        public string $description,
        public string $canonical,
        public string $robots = 'index, follow',
        public ?string $image = null,
    ) {}

    public function toArray(): array
    {
        return [
            'title' => $this->title,
            'description' => $this->description,
            'canonical' => $this->canonical,
            'robots' => $this->robots,
            'openGraph' => [
                'title' => $this->title,
                'description' => $this->description,
                'url' => $this->canonical,
                'image' => $this->image ?? url('/brand/benchly-labs-og.png'),
            ],
        ];
    }
}
