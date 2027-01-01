<?php

namespace App\Services\Seo;

use App\Models\OpenGraphSetting;
use App\Models\User;
use App\Support\Seo\CanonicalUrl;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Throwable;

final class OpenGraphSettings
{
    private const CACHE_KEY = 'seo:open-graph:settings';

    public const HOMEPAGE_KEY = 'homepage';

    /**
     * @return array<string, array{title: ?string, description: ?string, image: ?string, imageAlt: ?string, updatedAt: ?string}>
     */
    public function all(): array
    {
        return Cache::remember(self::CACHE_KEY, now()->addMinutes(10), function (): array {
            if (! Schema::hasTable('open_graph_settings')) {
                return [];
            }

            return OpenGraphSetting::query()
                ->orderBy('key')
                ->get()
                ->mapWithKeys(fn (OpenGraphSetting $setting): array => [$setting->key => $this->payload($setting)])
                ->all();
        });
    }

    /**
     * @return array{title: ?string, description: ?string, image: ?string, imageAlt: ?string, updatedAt: ?string}|null
     */
    public function homepage(): ?array
    {
        return $this->all()[self::HOMEPAGE_KEY] ?? null;
    }

    /**
     * @return array{title: ?string, description: ?string, image: ?string, imageAlt: ?string, updatedAt: ?string}|null
     */
    public function forTool(string $toolId): ?array
    {
        return $this->all()['tool:'.$toolId] ?? null;
    }

    public function defaultImage(): string
    {
        return $this->homepage()['image'] ?? CanonicalUrl::to((string) config('seo.open_graph.fallback_image', '/brand/benchly-labs-og.png'));
    }

    /**
     * @param  array{title?: ?string, description?: ?string, image_alt?: ?string}  $data
     */
    public function save(string $key, string $scope, ?string $toolId, array $data, ?User $user, ?UploadedFile $image = null, bool $removeImage = false): OpenGraphSetting
    {
        $setting = OpenGraphSetting::query()->firstOrNew(['key' => $key]);
        $previousImage = $setting->image_path;

        $setting->fill([
            'scope' => $scope,
            'tool_id' => $toolId,
            'title' => $data['title'] ?? null,
            'description' => $data['description'] ?? null,
            'image_alt' => $data['image_alt'] ?? null,
            'updated_by_user_id' => $user?->getKey(),
        ]);

        if ($image !== null) {
            $setting->image_path = $image->store('images', $this->disk());
        } elseif ($removeImage) {
            $setting->image_path = null;
        }

        $setting->save();

        if ($previousImage !== null && $previousImage !== $setting->image_path) {
            $this->deleteImage($previousImage);
        }

        $this->forget();

        return $setting;
    }

    public function delete(string $key): void
    {
        $setting = OpenGraphSetting::query()->where('key', $key)->first();

        if ($setting === null) {
            return;
        }

        $this->deleteImage($setting->image_path);
        $setting->delete();
        $this->forget();
    }

    public function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /**
     * @return array{title: ?string, description: ?string, image: ?string, imageAlt: ?string, updatedAt: ?string}
     */
    private function payload(OpenGraphSetting $setting): array
    {
        return [
            'title' => $setting->title,
            'description' => $setting->description,
            'image' => $setting->image_path !== null ? $this->imageUrl($setting->image_path) : null,
            'imageAlt' => $setting->image_alt,
            'updatedAt' => $setting->updated_at?->toIso8601String(),
        ];
    }

    private function imageUrl(string $path): ?string
    {
        try {
            return Storage::disk($this->disk())->url($path);
        } catch (Throwable) {
            return null;
        }
    }

    private function deleteImage(?string $path): void
    {
        if ($path === null) {
            return;
        }

        try {
            Storage::disk($this->disk())->delete($path);
        } catch (Throwable) {
            // The stored object may already be gone; the database row is still the source of truth.
        }
    }

    private function disk(): string
    {
        return (string) config('seo.open_graph.disk', 'open_graph');
    }
}
