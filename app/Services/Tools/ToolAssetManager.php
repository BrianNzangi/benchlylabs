<?php

namespace App\Services\Tools;

use App\Models\ToolAsset;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

final class ToolAssetManager
{
    private const CACHE_KEY = 'tools:assets:resolved';

    public function __construct(private readonly ToolImageProcessor $images) {}

    /** @return array<string, array{iconUrl: ?string, iconBackground: string, artworkUrl: ?string, artworkIsCustom: bool, artworkAlt: ?string, updatedAt: ?string}> */
    public function allResolved(): array
    {
        if (! Schema::hasTable('tool_assets')) {
            return [];
        }

        return Cache::remember(self::CACHE_KEY, now()->addMinutes(10), function (): array {
            return ToolAsset::query()
                ->get()
                ->mapWithKeys(fn (ToolAsset $asset): array => [$asset->tool_id => $this->payload($asset)])
                ->all();
        });
    }

    /**
     * @return array{iconUrl: ?string, iconBackground: string, artworkUrl: ?string, artworkIsCustom: bool, artworkAlt: ?string, updatedAt: ?string, iconIsCustom: bool}
     */
    public function forTool(string $toolId): array
    {
        $asset = ToolAsset::query()->where('tool_id', $toolId)->first();
        $payload = $asset instanceof ToolAsset ? $this->payload($asset) : $this->emptyPayload();

        return [...$payload, 'iconIsCustom' => $payload['iconUrl'] !== null];
    }

    public function update(
        string $toolId,
        array $data,
        ?User $user,
        ?UploadedFile $icon = null,
        ?UploadedFile $artwork = null,
        bool $removeIcon = false,
        bool $removeArtwork = false,
    ): ToolAsset {
        $asset = ToolAsset::query()->firstOrNew(['tool_id' => $toolId]);
        $previousIcon = $asset->icon_path;
        $previousArtwork = $asset->artwork_path;

        $asset->icon_background = strtoupper((string) ($data['icon_background'] ?? config('tools.assets.default_icon_background')));
        $asset->artwork_alt = $data['artwork_alt'] ?? null;
        $asset->updated_by_user_id = $user?->getKey();

        if ($icon !== null) {
            $prepared = $this->images->prepare($icon, 'icon');
            $asset->icon_path = $this->storePrepared($toolId, 'icon', $prepared);
            $asset->icon_mime = $prepared['mime'];
        } elseif ($removeIcon) {
            $asset->icon_path = null;
            $asset->icon_mime = null;
        }

        if ($artwork !== null) {
            $prepared = $this->images->prepare($artwork, 'artwork');
            $asset->artwork_path = $this->storePrepared($toolId, 'artwork', $prepared);
            $asset->artwork_mime = $prepared['mime'];
        } elseif ($removeArtwork) {
            $asset->artwork_path = null;
            $asset->artwork_mime = null;
        }

        $asset->save();

        if ($previousIcon !== null && $previousIcon !== $asset->icon_path) {
            $this->delete($previousIcon);
        }

        if ($previousArtwork !== null && $previousArtwork !== $asset->artwork_path) {
            $this->delete($previousArtwork);
        }

        $this->forget();

        return $asset;
    }

    public function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /**
     * @param  array{content: string, extension: string, mime: string}  $prepared
     */
    private function storePrepared(string $toolId, string $kind, array $prepared): string
    {
        $path = sprintf('tools/%s/%s/%s.%s', $toolId, $kind, substr(hash('sha256', $prepared['content']), 0, 24), $prepared['extension']);

        if (! Storage::disk($this->disk())->put($path, $prepared['content'])) {
            throw new RuntimeException('Unable to store the tool asset on the configured disk.');
        }

        return $path;
    }

    /**
     * @return array{iconUrl: ?string, iconBackground: string, artworkUrl: ?string, artworkIsCustom: bool, artworkAlt: ?string, updatedAt: ?string}
     */
    private function payload(ToolAsset $asset): array
    {
        return [
            'iconUrl' => $asset->icon_path !== null ? $this->url($asset->icon_path) : null,
            'iconBackground' => $asset->icon_background ?: (string) config('tools.assets.default_icon_background'),
            'artworkUrl' => $asset->artwork_path !== null ? $this->url($asset->artwork_path) : null,
            'artworkIsCustom' => $asset->artwork_path !== null,
            'artworkAlt' => $asset->artwork_alt,
            'updatedAt' => $asset->updated_at?->toIso8601String(),
        ];
    }

    /** @return array{iconUrl: ?string, iconBackground: string, artworkUrl: ?string, artworkIsCustom: bool, artworkAlt: ?string, updatedAt: ?string} */
    private function emptyPayload(): array
    {
        return [
            'iconUrl' => null,
            'iconBackground' => (string) config('tools.assets.default_icon_background'),
            'artworkUrl' => null,
            'artworkIsCustom' => false,
            'artworkAlt' => null,
            'updatedAt' => null,
        ];
    }

    private function url(string $path): ?string
    {
        try {
            return Storage::disk($this->disk())->url($path);
        } catch (Throwable) {
            return null;
        }
    }

    private function delete(string $path): void
    {
        try {
            Storage::disk($this->disk())->delete($path);
        } catch (Throwable) {
            // The stored object may already be gone; the database row stays authoritative.
        }
    }

    private function disk(): string
    {
        return (string) config('tools.assets.disk', 'tool_assets');
    }
}
