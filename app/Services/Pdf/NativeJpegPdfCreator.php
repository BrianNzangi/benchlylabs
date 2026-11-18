<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\ImagePdfCreator;
use App\Services\Pdf\Exceptions\PdfProcessingException;

final class NativeJpegPdfCreator implements ImagePdfCreator
{
    private const A4 = [595.276, 841.89];

    private const LETTER = [612.0, 792.0];

    public function create(array $images, string $outputPath, string $pageSize, string $orientation): void
    {
        if ($images === [] || ! in_array($pageSize, ['fit', 'a4', 'letter'], true) || ! in_array($orientation, ['auto', 'portrait', 'landscape'], true)) {
            throw new PdfProcessingException('Invalid JPG to PDF creation options.');
        }

        $directory = dirname($outputPath);
        if (! is_dir($directory) && ! mkdir($directory, 0700, true) && ! is_dir($directory)) {
            throw new PdfProcessingException('The PDF output directory could not be created.');
        }

        $output = fopen($outputPath, 'w+b');
        if ($output === false) {
            throw new PdfProcessingException('The PDF output could not be created.');
        }

        try {
            $this->writeDocument($output, $images, $pageSize, $orientation);
        } catch (\Throwable $exception) {
            fclose($output);
            @unlink($outputPath);

            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException('The PDF could not be created.', previous: $exception);
        }

        fclose($output);
    }

    /** @param resource $output @param list<array{path: string, inspection: JpegInspection}> $images */
    private function writeDocument($output, array $images, string $pageSize, string $orientation): void
    {
        $pageObjectIds = array_map(fn (int $index): int => 3 + ($index * 3), array_keys($images));
        $offsets = [];
        $this->write($output, "%PDF-1.7\n%\xE2\xE3\xCF\xD3\n");
        $this->object($output, $offsets, 1, '<< /Type /Catalog /Pages 2 0 R >>');
        $kids = implode(' ', array_map(fn (int $id): string => "{$id} 0 R", $pageObjectIds));
        $this->object($output, $offsets, 2, '<< /Type /Pages /Count '.count($images)." /Kids [{$kids}] >>");

        foreach ($images as $index => $image) {
            $pageId = $pageObjectIds[$index];
            $imageId = $pageId + 1;
            $contentId = $pageId + 2;
            $geometry = $this->geometry($image['inspection'], $pageSize, $orientation);
            $mediaBox = implode(' ', array_map($this->number(...), [0.0, 0.0, $geometry['page_width'], $geometry['page_height']]));
            $this->object($output, $offsets, $pageId, "<< /Type /Page /Parent 2 0 R /MediaBox [{$mediaBox}] /Resources << /XObject << /Im{$index} {$imageId} 0 R >> >> /Contents {$contentId} 0 R >>");
            $this->imageObject($output, $offsets, $imageId, $image['path'], $image['inspection']);
            $matrix = implode(' ', array_map($this->number(...), $this->matrix($image['inspection']->orientation, $geometry)));
            $content = "q\n{$matrix} cm\n/Im{$index} Do\nQ\n";
            $this->streamObject($output, $offsets, $contentId, '', $content);
        }

        $xref = ftell($output);
        $this->write($output, "xref\n0 ".(count($offsets) + 1)."\n0000000000 65535 f \n");
        for ($id = 1; $id <= count($offsets); $id++) {
            $this->write($output, sprintf('%010d 00000 n ', $offsets[$id])."\n");
        }
        $this->write($output, 'trailer << /Size '.(count($offsets) + 1)." /Root 1 0 R >>\nstartxref\n{$xref}\n%%EOF\n");
    }

    /** @return array{page_width: float, page_height: float, x: float, y: float, width: float, height: float} */
    private function geometry(JpegInspection $image, string $pageSize, string $orientation): array
    {
        $intendedWidth = $image->intendedWidth();
        $intendedHeight = $image->intendedHeight();
        if ($pageSize === 'fit') {
            $pageWidth = ($intendedWidth / config('pdf.jpg_to_pdf.fit_dpi')) * 72;
            $pageHeight = ($intendedHeight / config('pdf.jpg_to_pdf.fit_dpi')) * 72;
            if ($pageWidth > config('pdf.jpg_to_pdf.max_page_points') || $pageHeight > config('pdf.jpg_to_pdf.max_page_points')) {
                $scale = min(config('pdf.jpg_to_pdf.max_page_points') / $pageWidth, config('pdf.jpg_to_pdf.max_page_points') / $pageHeight);
                $pageWidth *= $scale;
                $pageHeight *= $scale;
            }

            return ['page_width' => $pageWidth, 'page_height' => $pageHeight, 'x' => 0.0, 'y' => 0.0, 'width' => $pageWidth, 'height' => $pageHeight];
        }

        [$portraitWidth, $portraitHeight] = $pageSize === 'a4' ? self::A4 : self::LETTER;
        $landscape = $orientation === 'landscape' || ($orientation === 'auto' && $intendedWidth > $intendedHeight);
        [$pageWidth, $pageHeight] = $landscape ? [$portraitHeight, $portraitWidth] : [$portraitWidth, $portraitHeight];
        $margin = (float) config('pdf.jpg_to_pdf.fixed_margin_points');
        $scale = min(($pageWidth - (2 * $margin)) / $intendedWidth, ($pageHeight - (2 * $margin)) / $intendedHeight);
        $placedWidth = $intendedWidth * $scale;
        $placedHeight = $intendedHeight * $scale;

        return [
            'page_width' => $pageWidth,
            'page_height' => $pageHeight,
            'x' => ($pageWidth - $placedWidth) / 2,
            'y' => ($pageHeight - $placedHeight) / 2,
            'width' => $placedWidth,
            'height' => $placedHeight,
        ];
    }

    /** @param array{page_width: float, page_height: float, x: float, y: float, width: float, height: float} $geometry @return list<float> */
    private function matrix(int $orientation, array $geometry): array
    {
        ['x' => $x, 'y' => $y, 'width' => $width, 'height' => $height] = $geometry;

        return match ($orientation) {
            2 => [-$width, 0.0, 0.0, $height, $x + $width, $y],
            3 => [-$width, 0.0, 0.0, -$height, $x + $width, $y + $height],
            4 => [$width, 0.0, 0.0, -$height, $x, $y + $height],
            5 => [0.0, $height, $width, 0.0, $x, $y],
            6 => [0.0, -$height, $width, 0.0, $x, $y + $height],
            7 => [0.0, -$height, -$width, 0.0, $x + $width, $y + $height],
            8 => [0.0, $height, -$width, 0.0, $x + $width, $y],
            default => [$width, 0.0, 0.0, $height, $x, $y],
        };
    }

    /** @param resource $output @param array<int, int> $offsets */
    private function imageObject($output, array &$offsets, int $id, string $path, JpegInspection $image): void
    {
        $input = fopen($path, 'rb');
        if ($input === false) {
            throw new PdfProcessingException('A JPG image could not be read.');
        }

        $colorSpace = match ($image->channels) {
            1 => '/DeviceGray',
            4 => '/DeviceCMYK',
            default => '/DeviceRGB',
        };
        $decode = $image->channels === 4 ? ' /Decode [1 0 1 0 1 0 1 0]' : '';
        $offsets[$id] = ftell($output);
        $this->write($output, "{$id} 0 obj\n<< /Type /XObject /Subtype /Image /Width {$image->width} /Height {$image->height} /ColorSpace {$colorSpace} /BitsPerComponent 8 /Filter /DCTDecode /Length {$image->size}{$decode} >>\nstream\n");
        stream_copy_to_stream($input, $output);
        fclose($input);
        $this->write($output, "\nendstream\nendobj\n");
    }

    /** @param resource $output @param array<int, int> $offsets */
    private function object($output, array &$offsets, int $id, string $content): void
    {
        $offsets[$id] = ftell($output);
        $this->write($output, "{$id} 0 obj\n{$content}\nendobj\n");
    }

    /** @param resource $output @param array<int, int> $offsets */
    private function streamObject($output, array &$offsets, int $id, string $dictionary, string $content): void
    {
        $offsets[$id] = ftell($output);
        $this->write($output, "{$id} 0 obj\n<<{$dictionary} /Length ".strlen($content)." >>\nstream\n{$content}endstream\nendobj\n");
    }

    /** @param resource $output */
    private function write($output, string $content): void
    {
        if (fwrite($output, $content) !== strlen($content)) {
            throw new PdfProcessingException('The PDF could not be written completely.');
        }
    }

    private function number(float $number): string
    {
        return rtrim(rtrim(number_format($number, 3, '.', ''), '0'), '.');
    }
}
