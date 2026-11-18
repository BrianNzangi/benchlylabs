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
            'icon' => $this->icon, 'enabled' => $this->enabled,
            'featured' => $this->featured, 'keywords' => $this->keywords,
            'processing' => $this->processing,
            'functionGroup' => $this->functionGroup?->value,
        ];
    }
}
