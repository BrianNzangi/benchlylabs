<?php

namespace App\Support\Navigation;

use App\Support\Tools\Tool;
use App\Support\Tools\ToolCategory;
use App\Support\Tools\ToolRegistry;

final class MainNavigation
{
    /** @var list<ToolCategory> */
    private const ORDER = [ToolCategory::Pdf, ToolCategory::Documents];

    public function __construct(private readonly ToolRegistry $tools) {}

    /** @return list<array{id: string, name: string, route: string, description: string, groups: list<array{id: string, name: ?string, tools: list<array{id: string, name: string, route: string, shortDescription: string, icon: string, iconUrl: ?string, iconBackground: string}>}>}> */
    public function toArray(): array
    {
        return collect(self::ORDER)
            ->filter(fn (ToolCategory $category): bool => $this->tools->categoryHasEnabledTools($category))
            ->map(fn (ToolCategory $category): array => [
                'id' => $category->value,
                'name' => $category->label(),
                'route' => '/'.$category->value,
                'description' => $category->description(),
                'groups' => $this->tools->catalogGroups($category)
                    ->map(fn (array $group): array => [
                        'id' => $group['id'],
                        'name' => $group['name'],
                        'tools' => $group['tools']->map(fn (Tool $tool): array => [
                            'id' => $tool->id,
                            'name' => $tool->name,
                            'route' => $tool->route(),
                            'shortDescription' => $tool->shortDescription,
                            'icon' => $tool->icon,
                            'iconUrl' => $tool->iconUrl,
                            'iconBackground' => $tool->iconBackground,
                        ])->values()->all(),
                    ])->all(),
            ])->values()->all();
    }
}
