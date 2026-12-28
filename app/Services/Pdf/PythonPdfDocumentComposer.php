<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\PdfDocumentComposer;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;
use Throwable;

final class PythonPdfDocumentComposer implements PdfDocumentComposer
{
    /** @param list<string> $imagePaths */
    public function compose(string $documentPath, array $imagePaths, string $outputPath): PdfDocumentComposeResult
    {
        if (! is_file($documentPath) || ! is_dir(dirname($outputPath))) {
            throw new PdfProcessingException('The document could not be prepared for generation.');
        }

        $manifest = $outputPath.'.json';
        $fontCatalogPath = $outputPath.'.fonts.json';
        $fontFamilies = collect(config('pdf.create.font_families', []))
            ->map(fn (array $family): array => [
                'label' => (string) ($family['label'] ?? ''),
                'embedded' => (bool) ($family['embedded'] ?? false),
                'styles' => collect($family['styles'] ?? [])
                    ->map(fn (string $path): string => str_starts_with($path, '/') ? $path : public_path($path))
                    ->all(),
            ])
            ->all();
        file_put_contents($fontCatalogPath, json_encode($fontFamilies, JSON_THROW_ON_ERROR));
        $started = hrtime(true);
        $arguments = [
            $this->python(), base_path('resources/scripts/create_pdf.py'),
            '--document', $documentPath, '--output', $outputPath, '--manifest', $manifest,
            '--font-catalog', $fontCatalogPath,
            '--max-pages', (string) config('pdf.create.max_pages'),
            '--max-elements', (string) config('pdf.create.max_elements'),
            '--max-text-length', (string) config('pdf.create.max_text_length'),
        ];

        foreach ($imagePaths as $path) {
            $arguments[] = '--image';
            $arguments[] = $path;
        }

        try {
            $result = Process::timeout((int) config('pdf.create.timeout_seconds'))->run($arguments);
        } catch (ProcessTimedOutException) {
            $this->cleanup($outputPath, $manifest, $fontCatalogPath);

            throw new PdfProcessingException('PDF generation took too long. Try a smaller document.');
        } catch (Throwable $exception) {
            $this->cleanup($outputPath, $manifest, $fontCatalogPath);

            throw new PdfBinaryUnavailableException(previous: $exception);
        }

        if ($result->failed() || ! is_file($outputPath) || filesize($outputPath) < 1 || ! is_file($manifest)) {
            $failureMessage = null;
            if (is_file($manifest)) {
                $failure = json_decode((string) file_get_contents($manifest), true);
                if (is_array($failure) && is_string($failure['error']['message'] ?? null)) {
                    $failureMessage = $failure['error']['message'];
                }
            }
            $this->cleanup($outputPath, $manifest, $fontCatalogPath);

            throw new PdfProcessingException($failureMessage ?: "We couldn't create this PDF. Please try again.");
        }

        try {
            $data = json_decode((string) file_get_contents($manifest), true, flags: JSON_THROW_ON_ERROR);
            if (! is_array($data)) {
                throw new PdfProcessingException('The generated PDF could not be verified.');
            }

            $pageCount = (int) ($data['page_count'] ?? 0);
            $elementCount = (int) ($data['element_count'] ?? 0);
            $imageCount = (int) ($data['image_count'] ?? 0);
            if ($pageCount < 1 || $elementCount < 0 || $imageCount < 0) {
                throw new PdfProcessingException('The generated PDF could not be verified.');
            }

            return new PdfDocumentComposeResult(
                (int) round((hrtime(true) - $started) / 1_000_000),
                $pageCount,
                $elementCount,
                $imageCount,
            );
        } catch (Throwable $exception) {
            @unlink($outputPath);

            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException('The generated PDF could not be verified.', previous: $exception);
        } finally {
            @unlink($manifest);
            @unlink($fontCatalogPath);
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
        $path = (string) config('pdf.create.python');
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
