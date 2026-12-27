<?php

namespace App\Services\Tools;

use enshrined\svgSanitize\Sanitizer;
use Illuminate\Http\UploadedFile;
use InvalidArgumentException;

final class ToolImageProcessor
{
    /**
     * @return array{content: string, extension: string, mime: string}
     */
    public function prepare(UploadedFile $file, string $kind): array
    {
        $content = file_get_contents($file->getRealPath());

        if ($content === false || $content === '') {
            throw new InvalidArgumentException($this->invalidMessage($kind));
        }

        if ($kind === 'icon' && $this->looksLikeSvg($content)) {
            $sanitizer = new Sanitizer;
            $clean = $sanitizer->sanitize($content);

            if (! is_string($clean) || trim($clean) === '' || stripos($clean, '<svg') === false) {
                throw new InvalidArgumentException('The SVG icon could not be sanitized. Upload a valid SVG file.');
            }

            return ['content' => $clean, 'extension' => 'svg', 'mime' => 'image/svg+xml'];
        }

        $info = @getimagesizefromstring($content);

        if (! is_array($info)) {
            throw new InvalidArgumentException($this->invalidMessage($kind));
        }

        [$width, $height, $type] = $info;
        $extension = match ($type) {
            IMAGETYPE_PNG => 'png',
            IMAGETYPE_JPEG => 'jpg',
            IMAGETYPE_WEBP => 'webp',
            default => null,
        };

        if ($extension === null || ! in_array($extension, $this->allowedExtensions($kind), true)) {
            throw new InvalidArgumentException($this->invalidMessage($kind));
        }

        $this->validateDimensions($kind, (int) $width, (int) $height);

        return [
            'content' => $content,
            'extension' => $extension,
            'mime' => match ($extension) {
                'png' => 'image/png',
                'webp' => 'image/webp',
                default => 'image/jpeg',
            },
        ];
    }

    /** @return list<string> */
    private function allowedExtensions(string $kind): array
    {
        return $kind === 'icon' ? ['png', 'webp'] : ['png', 'jpg', 'webp'];
    }

    private function looksLikeSvg(string $content): bool
    {
        return ! str_contains($content, "\0")
            && preg_match('/^\s*(?:<\?xml[^>]*>\s*)?(?:<!--.*?-->\s*)*<svg\b/is', $content) === 1;
    }

    private function validateDimensions(string $kind, int $width, int $height): void
    {
        if ($kind === 'icon') {
            if ($width < 16 || $height < 16 || $width > 512 || $height > 512) {
                throw new InvalidArgumentException('Raster icons must be between 16×16 and 512×512 pixels.');
            }

            return;
        }

        if ($kind === 'artwork') {
            if ($width < 400 || $height < 300 || $width > 2400 || $height > 1800 || abs(($width / $height) - (4 / 3)) > 0.03) {
                throw new InvalidArgumentException('App artwork must use a 4:3 aspect ratio between 400×300 and 2400×1800 pixels.');
            }

            return;
        }

        if ($width < 600 || $height < 315 || $width > 2400 || $height > 1260 || abs(($width / $height) - (1200 / 630)) > 0.03) {
            throw new InvalidArgumentException('The Open Graph image must use a 1200×630 aspect ratio between 600×315 and 2400×1260 pixels.');
        }
    }

    private function invalidMessage(string $kind): string
    {
        return match ($kind) {
            'icon' => 'The icon must be a valid SVG, PNG, or WebP file.',
            'artwork' => 'App artwork must be a PNG, JPG, or WebP image.',
            default => 'The Open Graph image must be a PNG, JPG, or WebP image.',
        };
    }
}
