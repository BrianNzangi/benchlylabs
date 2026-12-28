<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\PdfOcrProcessor;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;
use Throwable;

final class OcrMyPdfProcessor implements PdfOcrProcessor
{
    public function process(string $input, string $output, string $language, ?string $pages = null, bool $deskew = false, bool $rotatePages = false): int
    {
        $started = hrtime(true);
        $command = [
            $this->binary(), '--output-type', 'pdf', '--pdfa-backend', 'internal', '--rasterizer', 'pypdfium', '--pdf-renderer', 'fpdf2', '--mode', 'skip', '--language', $language, '--jobs', '1', '--optimize', '0', '--max-image-mpixels', (string) config('pdf.ocr.max_image_mpixels'), '--max-ocr-image-mpixels', (string) config('pdf.ocr.max_image_mpixels'), '--tesseract-timeout', (string) config('pdf.ocr.tesseract_timeout_seconds'),
        ];
        if ($pages !== null && $pages !== '') {
            $command[] = '--pages';
            $command[] = $pages;
        }
        if ($deskew) {
            $command[] = '--deskew';
        }
        if ($rotatePages) {
            $command[] = '--rotate-pages';
        }
        $command[] = $input;
        $command[] = $output;

        try {
            $result = $this->pending()->timeout((int) config('pdf.ocr.timeout_seconds'))->run($command);
        } catch (ProcessTimedOutException) {
            @unlink($output);
            throw new ProcessingTimeoutException;
        } catch (Throwable $exception) {
            @unlink($output);
            throw new PdfBinaryUnavailableException(previous: $exception);
        }

        if ($result->failed() || ! is_file($output) || filesize($output) < 1) {
            @unlink($output);
            throw new PdfProcessingException('OCR could not be completed for this PDF.');
        }

        return (int) round((hrtime(true) - $started) / 1_000_000);
    }

    public function version(): string
    {
        $result = $this->pending()->timeout(15)->run([$this->binary(), '--version']);
        if ($result->failed() || trim($result->output()) === '') {
            throw new PdfBinaryUnavailableException;
        }

        return trim($result->output());
    }

    private function binary(): string
    {
        $value = (string) config('pdf.ocr.binary');
        if ($value === '' || ! is_file($value)) {
            throw new PdfBinaryUnavailableException;
        }

        return $value;
    }

    private function pending()
    {
        return Process::env(['PATH' => (string) config('pdf.ocr.tesseract_directory').PATH_SEPARATOR.getenv('PATH')]);
    }
}
