<?php

namespace App\Services\Pdf;

use App\Services\Pdf\Exceptions\PdfProcessingException;

final class JpegInspector
{
    public function inspect(string $path): JpegInspection
    {
        if (! is_file($path) || ($size = filesize($path)) < 4) {
            throw new PdfProcessingException('One or more files are not valid JPG images.');
        }

        $handle = fopen($path, 'rb');
        if ($handle === false) {
            throw new PdfProcessingException('One or more files are not valid JPG images.');
        }

        try {
            $signature = fread($handle, 2);
            fseek($handle, -2, SEEK_END);
            $endMarker = fread($handle, 2);
        } finally {
            fclose($handle);
        }

        $image = @getimagesize($path);
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($path);
        $width = (int) ($image[0] ?? 0);
        $height = (int) ($image[1] ?? 0);
        $channels = (int) ($image['channels'] ?? 0);

        if ($signature !== "\xFF\xD8" || $endMarker !== "\xFF\xD9" || $mime !== 'image/jpeg' || ($image['mime'] ?? null) !== 'image/jpeg' || $width < 1 || $height < 1 || ! in_array($channels, [1, 3, 4], true)) {
            throw new PdfProcessingException('One or more files are not valid JPG images.');
        }

        $orientation = 1;
        if (function_exists('exif_read_data')) {
            $exif = @exif_read_data($path, 'IFD0', true, false);
            $candidate = $exif['IFD0']['Orientation'] ?? $exif['Orientation'] ?? 1;
            if (is_int($candidate) || ctype_digit((string) $candidate)) {
                $orientation = min(8, max(1, (int) $candidate));
            }
        }

        return new JpegInspection($width, $height, $orientation, $channels, $size);
    }
}
