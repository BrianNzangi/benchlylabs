<?php

namespace App\Support\Tools;

use JsonSerializable;

final readonly class Tool implements JsonSerializable
{
    public function __construct(
        public string $id,
        public string $name,
        public string $slug,
        public ToolCategory $category,
        public string $description,
        public string $shortDescription,
        public string $icon,
        public bool $enabled = true,
        public bool $featured = false,
        public ?string $seoTitle = null,
        public ?string $seoDescription = null,
        public array $keywords = [],
        public string $processing = 'server',
        public ?ToolFunction $functionGroup = null,
        public ?string $iconUrl = null,
        public string $iconBackground = '#3B82F6',
        public ?string $artworkUrl = null,
        public bool $artworkIsCustom = false,
        public ?string $artworkAlt = null,
    ) {}

    public function route(): string
    {
        return '/'.$this->category->value.'/'.$this->slug;
    }

    public function jsonSerialize(): array
    {
        return [
            'id' => $this->id, 'name' => $this->name, 'slug' => $this->slug,
            'category' => $this->category->value, 'description' => $this->description,
            'shortDescription' => $this->shortDescription, 'route' => $this->route(),
            'icon' => $this->icon, 'iconUrl' => $this->iconUrl, 'iconBackground' => $this->iconBackground,
            'artworkUrl' => $this->artworkUrl, 'artworkIsCustom' => $this->artworkIsCustom, 'artworkAlt' => $this->artworkAlt,
            'enabled' => $this->enabled, 'featured' => $this->featured, 'keywords' => $this->keywords,
            'processing' => $this->processing,
            'functionGroup' => $this->functionGroup?->value,
        ];
    }
}
