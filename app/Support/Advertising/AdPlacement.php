<?php

namespace App\Support\Advertising;

final class AdPlacement
{
    /** @return list<string> */
    public static function all(): array
    {
        return array_keys((array) config('advertising.placements', []));
    }

    public static function isValid(string $placement): bool
    {
        return in_array($placement, self::all(), true);
    }

    /** @return array<string, int> */
    public static function heights(): array
    {
        return collect((array) config('advertising.placements', []))
            ->map(fn (array $placement): int => (int) ($placement['min_height'] ?? 90))
            ->all();
    }

    /** @return array<string, string> */
    public static function labels(): array
    {
        return collect(self::all())
            ->mapWithKeys(fn (string $placement): array => [$placement => str($placement)->replace('-', ' ')->title()->toString()])
            ->all();
    }
}
