<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\PdfToWordConverter;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;

final class PythonPdfToWordConverter implements PdfToWordConverter
{
    public function convert(string $input, string $output, string $documentType): PdfToWordResult
    {
        $manifest = $output.'.json';
        $started = hrtime(true);

        try {
            $result = Process::timeout((int) config('pdf.to_word.timeout_seconds'))->run([
                $this->python(), $this->script(), '--input', $input, '--output', $output,
                '--manifest', $manifest, '--document-type', $documentType,
                '--max-pages', (string) config('pdf.to_word.max_pages'),
                '--max-images', (string) config('pdf.to_word.max_images'),
            ]);
        } catch (ProcessTimedOutException) {
            @unlink($output);
            @unlink($manifest);
            throw new ProcessingTimeoutException;
        }

        if ($result->failed() || ! is_file($output) || filesize($output) < 1 || ! is_file($manifest)) {
            @unlink($output);
            @unlink($manifest);
            throw new PdfProcessingException('This PDF could not be converted to an editable Word document.');
        }

        try {
            $metrics = json_decode((string) file_get_contents($manifest), true, flags: JSON_THROW_ON_ERROR);
        } catch (\Throwable) {
            @unlink($output);
            throw new PdfProcessingException('The Word conversion result could not be verified.');
        } finally {
            @unlink($manifest);
        }

        return new PdfToWordResult(
            (int) round((hrtime(true) - $started) / 1_000_000),
            (int) ($metrics['paragraph_count'] ?? 0),
            (int) ($metrics['table_count'] ?? 0),
            (int) ($metrics['image_count'] ?? 0),
            (int) ($metrics['character_count'] ?? 0),
        );
    }

    public function version(): string
    {
        $result = Process::timeout(15)->run([$this->python(), '-c', 'import docx,pdfplumber; print(f"python-docx {docx.__version__}; pdfplumber {pdfplumber.__version__}")']);
        if ($result->failed() || trim($result->output()) === '') {
            throw new PdfBinaryUnavailableException;
        }

        return trim($result->output());
    }

    private function python(): string
    {
        $path = (string) config('pdf.to_word.python');
        if ($path === '' || ! is_file($path)) {
            throw new PdfBinaryUnavailableException;
        }

        return $path;
    }

    private function script(): string
    {
        $path = base_path('resources/scripts/pdf_to_word.py');
        if (! is_file($path)) {
            throw new PdfBinaryUnavailableException;
        }

        return $path;
    }
}
