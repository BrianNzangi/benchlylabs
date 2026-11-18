<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\PdfPageNumberer;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;
use Throwable;

final class PythonPdfPageNumberer implements PdfPageNumberer
{
    public function apply(string $input, string $output, array $pages, int $startingNumber, string $format, string $position, int $fontSize): PdfPageNumberResult
    {
        $manifest = $output.'.json';
        $started = hrtime(true);
        try {
            $result = Process::timeout((int) config('pdf.page_numbers.timeout_seconds'))->run([
                $this->python(), base_path('resources/scripts/add_pdf_page_numbers.py'),
                '--input', $input, '--output', $output, '--manifest', $manifest,
                '--pages', implode(',', $pages), '--start', (string) $startingNumber,
                '--format', $format, '--position', $position, '--font-size', (string) $fontSize,
                '--margin', (string) config('pdf.page_numbers.margin_points'),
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
                ? "Page numbers can't be placed safely on one or more pages in this PDF."
                : "We couldn't add page numbers to this PDF. Please try again.";
            throw new PdfProcessingException($message);
        }

        try {
            $data = json_decode((string) file_get_contents($manifest), true, flags: JSON_THROW_ON_ERROR);
            if (! is_array($data['placements'] ?? null)) {
                throw new PdfProcessingException('The page-number result could not be verified.');
            }

            return new PdfPageNumberResult(
                (int) round((hrtime(true) - $started) / 1_000_000),
                (int) ($data['page_count'] ?? 0),
                (int) ($data['numbered_page_count'] ?? 0),
                $data['placements'],
            );
        } catch (Throwable $exception) {
            @unlink($output);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException('The page-number result could not be verified.', previous: $exception);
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
        $path = (string) config('pdf.page_numbers.python');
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
