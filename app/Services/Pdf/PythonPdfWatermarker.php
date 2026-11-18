<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\PdfWatermarker;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;
use Throwable;

final class PythonPdfWatermarker implements PdfWatermarker
{
    public function apply(string $input, string $output, array $pages, string $text, string $position, int $rotation, int $fontSize, float $opacity): PdfWatermarkResult
    {
        $manifest = $output.'.json';
        $started = hrtime(true);

        try {
            $result = Process::timeout((int) config('pdf.watermark.timeout_seconds'))->run([
                $this->python(), base_path('resources/scripts/add_pdf_watermark.py'),
                '--input', $input, '--output', $output, '--manifest', $manifest,
                '--pages', implode(',', $pages), '--text', $text, '--position', $position,
                '--rotation', (string) $rotation, '--font-size', (string) $fontSize,
                '--minimum-font-size', (string) config('pdf.watermark.minimum_font_size'),
                '--opacity', (string) $opacity, '--margin', (string) config('pdf.watermark.margin_points'),
                '--max-text-length', (string) config('pdf.watermark.max_text_length'),
            ]);
        } catch (ProcessTimedOutException) {
            $this->cleanup($output, $manifest);
            throw new ProcessingTimeoutException;
        } catch (Throwable $exception) {
            $this->cleanup($output, $manifest);
            throw new PdfBinaryUnavailableException(previous: $exception);
        }

        if ($result->failed() || ! is_file($output) || filesize($output) < 1 || ! is_file($manifest)) {
            $this->cleanup($output, $manifest);
            $message = str_contains(strtolower($result->errorOutput()), 'placed safely')
                ? 'The watermark text is too large to fit safely on one or more selected pages.'
                : "We couldn't add the watermark to this PDF. Please try again.";
            throw new PdfProcessingException($message);
        }

        try {
            $data = json_decode((string) file_get_contents($manifest), true, flags: JSON_THROW_ON_ERROR);
            if (! is_array($data['placements'] ?? null)) {
                throw new PdfProcessingException('The watermark result could not be verified.');
            }

            return new PdfWatermarkResult(
                (int) round((hrtime(true) - $started) / 1_000_000),
                (int) ($data['page_count'] ?? 0),
                (int) ($data['watermarked_page_count'] ?? 0),
                $data['placements'],
            );
        } catch (Throwable $exception) {
            @unlink($output);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException('The watermark result could not be verified.', previous: $exception);
        } finally {
            @unlink($manifest);
        }
    }

    public function version(): string
    {
        $result = Process::timeout(15)->run([$this->python(), '-c', 'import pikepdf; print(pikepdf.__version__)']);
        if ($result->failed() || trim($result->output()) === '') {
            throw new PdfBinaryUnavailableException;
        }

        return 'pikepdf '.trim($result->output());
    }

    private function python(): string
    {
        $path = (string) config('pdf.watermark.python');
        if ($path === '' || ! is_file($path)) {
            throw new PdfBinaryUnavailableException;
        }

        return $path;
    }

    private function cleanup(string ...$paths): void
    {
        foreach ($paths as $path) {
            @unlink($path);
        }
    }
}
