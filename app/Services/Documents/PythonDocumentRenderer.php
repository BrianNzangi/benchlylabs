<?php

namespace App\Services\Documents;

use App\Contracts\Documents\DocumentRenderer;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Support\Documents\DocumentRenderModel;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;
use Throwable;

final class PythonDocumentRenderer implements DocumentRenderer
{
    private const ERROR_MESSAGES = [
        'unsupported_character' => 'Some characters in this document are not supported by the PDF font.',
        'too_many_pages' => 'This document is too long to export. Shorten the notes or terms and try again.',
        'invalid_model' => 'This document could not be rendered. Check the values and try again.',
        'render_failed' => "We couldn't create this document. Please try again.",
    ];

    public function render(
        DocumentRenderModel $model,
        ?string $logoPath,
        string $workDirectory,
        string $outputPath,
    ): DocumentRenderResult {
        if (! is_dir($workDirectory) || ! is_dir(dirname($outputPath))) {
            throw new PdfProcessingException('The document could not be prepared for generation.');
        }

        $documentPath = $workDirectory.DIRECTORY_SEPARATOR.'document.json';
        $manifestPath = $workDirectory.DIRECTORY_SEPARATOR.'manifest.json';
        $startedAt = hrtime(true);

        $modelData = $model->toArray();
        $fontFamily = is_string($modelData['fontFamily'] ?? null) ? $modelData['fontFamily'] : 'dejavu';
        $fonts = (array) config('documents.generation.fonts', []);
        $font = $fonts[$fontFamily] ?? null;
        $regularFont = is_array($font) && is_string($font['regular'] ?? null)
            ? $font['regular']
            : (string) config('documents.generation.font.regular');
        $boldFont = is_array($font) && is_string($font['bold'] ?? null)
            ? $font['bold']
            : (string) config('documents.generation.font.bold');

        try {
            file_put_contents(
                $documentPath,
                json_encode($modelData, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            );
        } catch (Throwable $exception) {
            throw new PdfProcessingException('This document could not be rendered. Check the values and try again.', previous: $exception);
        }

        $arguments = [
            $this->python(),
            base_path('resources/scripts/render_business_document.py'),
            '--document', $documentPath,
            '--output', $outputPath,
            '--manifest', $manifestPath,
            '--font-regular', $regularFont,
            '--font-bold', $boldFont,
            '--max-pages', (string) config('documents.generation.max_pages'),
            '--max-logo-pixels', (string) config('documents.generation.max_logo_pixels'),
            '--logo-max-width', (string) config('documents.generation.logo_max_width_points'),
            '--logo-max-height', (string) config('documents.generation.logo_max_height_points'),
        ];

        if ($logoPath !== null && $logoPath !== '') {
            $arguments[] = '--logo';
            $arguments[] = $logoPath;
        }

        try {
            $result = Process::timeout((int) config('documents.generation.timeout_seconds'))->run($arguments);
        } catch (ProcessTimedOutException) {
            $this->cleanup($documentPath, $manifestPath);

            throw new PdfProcessingException('This document took too long to render. Shorten the content and try again.');
        } catch (Throwable $exception) {
            $this->cleanup($documentPath, $manifestPath);

            throw new PdfBinaryUnavailableException(previous: $exception);
        }

        $manifest = $this->manifest($manifestPath);
        $this->cleanup($documentPath, $manifestPath);

        if ($result->failed() || $manifest === null) {
            throw new PdfProcessingException($this->message($manifest));
        }

        if (! is_file($outputPath) || filesize($outputPath) < 1) {
            throw new PdfProcessingException("We couldn't create this document. Please try again.");
        }

        return new DocumentRenderResult(
            pageCount: (int) ($manifest['page_count'] ?? 0),
            itemCount: (int) ($manifest['item_count'] ?? 0),
            sectionCount: (int) ($manifest['section_count'] ?? 0),
            hasLogo: (bool) ($manifest['has_logo'] ?? false),
            paperSize: is_string($manifest['paper_size'] ?? null) ? $manifest['paper_size'] : '',
            durationMilliseconds: (int) round((hrtime(true) - $startedAt) / 1_000_000),
        );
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
        $path = (string) config('documents.generation.python');
        if ($path === '' || ! is_file($path)) {
            throw new PdfBinaryUnavailableException;
        }

        return $path;
    }

    /** @return array<string, mixed>|null */
    private function manifest(string $path): ?array
    {
        if (! is_file($path)) {
            return null;
        }

        try {
            $data = json_decode((string) file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);
        } catch (Throwable) {
            return null;
        }

        return is_array($data) ? $data : null;
    }

    /** @param array<string, mixed>|null $manifest */
    private function message(?array $manifest): string
    {
        $error = $manifest['error'] ?? null;
        $code = is_array($error) && is_string($error['code'] ?? null) ? $error['code'] : null;

        return self::ERROR_MESSAGES[$code] ?? "We couldn't create this document. Please try again.";
    }

    private function cleanup(string ...$paths): void
    {
        foreach ($paths as $path) {
            @unlink($path);
        }
    }
}
