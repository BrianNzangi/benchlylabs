<?php

namespace App\Support\Tools;

final class DashboardToolData
{
    /** @return array{key: string, title: string, description: string, category: string, categoryLabel: string, href: string, icon: string, iconUrl: ?string, iconBackground: string} */
    public static function fromTool(Tool $tool): array
    {
        return [
            'key' => $tool->id,
            'title' => $tool->name,
            'description' => $tool->description,
            'category' => $tool->category->value,
            'categoryLabel' => $tool->category->label(),
            'href' => $tool->route(),
            'icon' => $tool->icon,
            'iconUrl' => $tool->iconUrl,
            'iconBackground' => $tool->iconBackground,
        ];
    }
}
