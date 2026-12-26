<?php

namespace App\Services\Documents;

use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\RasterImageInspection;

/**
 * Validates a business-document logo by detected content rather than by the
 * uploaded filename or the browser-declared MIME type.
 */
final readonly class DocumentLogoInspector
{
    public function inspect(string $path): RasterImageInspection
    {
        if (! is_file($path) || filesize($path) < 1) {
            throw new PdfProcessingException('The logo could not be read.');
        }

        $info = @getimagesize($path);
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($path);

        [$extension, $expectedMime] = match ($info[2] ?? null) {
            IMAGETYPE_JPEG => ['jpg', 'image/jpeg'],
            IMAGETYPE_PNG => ['png', 'image/png'],
            IMAGETYPE_WEBP => ['webp', 'image/webp'],
            default => throw new PdfProcessingException('Use a JPEG, PNG or WebP logo.'),
        };

        if ($mime !== $expectedMime) {
            throw new PdfProcessingException('The logo could not be verified.');
        }

        $width = (int) ($info[0] ?? 0);
        $height = (int) ($info[1] ?? 0);
        $size = (int) filesize($path);

        if ($width < 1 || $height < 1 || $size < 1) {
            throw new PdfProcessingException('The logo could not be read.');
        }

        if ($width > config('documents.generation.max_logo_width')
            || $height > config('documents.generation.max_logo_height')
            || $width * $height > config('documents.generation.max_logo_pixels')) {
            throw new PdfProcessingException('The logo is too large to process safely.');
        }

        return new RasterImageInspection($extension, $expectedMime, $width, $height, $size, (int) ($info['channels'] ?? 3));
    }
}
