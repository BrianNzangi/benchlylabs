<?php

namespace App\Services\Pdf;

use App\Services\Pdf\Exceptions\PdfProcessingException;

final readonly class RasterImageInspector
{
    public function inspect(string $path): RasterImageInspection
    {
        if (! is_file($path) || filesize($path) < 1) {
            throw new PdfProcessingException('One or more images could not be read.');
        }

        $info = @getimagesize($path);
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($path);

        [$extension, $expectedMime] = match ($info[2] ?? null) {
            IMAGETYPE_JPEG => ['jpg', 'image/jpeg'],
            IMAGETYPE_PNG => ['png', 'image/png'],
            default => throw new PdfProcessingException('Use JPEG or PNG images only.'),
        };

        if ($mime !== $expectedMime) {
            throw new PdfProcessingException('One or more images could not be verified.');
        }

        $width = (int) ($info[0] ?? 0);
        $height = (int) ($info[1] ?? 0);
        $size = (int) filesize($path);
        if ($width < 1 || $height < 1 || $size < 1) {
            throw new PdfProcessingException('One or more images could not be read.');
        }

        if ($width > config('pdf.create.max_image_width') || $height > config('pdf.create.max_image_height') || $width * $height > config('pdf.create.max_image_pixels')) {
            throw new PdfProcessingException('One or more images are too large to process safely.');
        }

        return new RasterImageInspection($extension, $expectedMime, $width, $height, $size, (int) ($info['channels'] ?? 3));
    }
}
