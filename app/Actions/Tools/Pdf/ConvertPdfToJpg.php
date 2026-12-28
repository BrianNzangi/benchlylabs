<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\PdfRenderer;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfPageSelection;
use App\Services\Tools\ToolOperation;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;
use ZipArchive;

final readonly class ConvertPdfToJpg
{
    public function __construct(
        private ToolOperationManager $operations,
        private PdfProcessor $processor,
        private PdfRenderer $renderer,
    ) {}

    public function handle(string $operationId, string $capability, string $pageMode, ?string $selection, string $quality, ?string $outputName = null): ConvertPdfToJpgResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $sourcePageCount = (int) ($metadata['page_count'] ?? 0);
        $pages = $this->pages($pageMode, $selection, $sourcePageCount);
        $preset = config("pdf.renderer.quality.{$quality}");

        if (! is_array($preset)) {
            throw new PdfProcessingException('Choose Standard or High image quality.');
        }
        if (count($pages) > config('pdf.renderer.max_pages')) {
            throw new PdfProcessingException('You can convert up to '.config('pdf.renderer.max_pages').' pages at a time.');
        }

        $operation = $this->operations->authorizeProcessing($operationId, $capability);

        try {
            $disk = Storage::disk('tools');
            $source = $disk->path($operation->inputPath(1));
            if (! is_file($source)) {
                throw new PdfProcessingException('The source PDF is no longer available.');
            }

            $inspection = $this->processor->inspect($source);
            if (! $inspection->valid || $inspection->encrypted || $inspection->pageCount !== $sourcePageCount) {
                throw new PdfProcessingException('The source PDF could not be verified.');
            }

            $temporaryDirectory = $disk->path($operation->rootPath().DIRECTORY_SEPARATOR.'output'.DIRECTORY_SEPARATOR.'renderer');
            $imagesDirectory = $disk->path($operation->rootPath().DIRECTORY_SEPARATOR.'output'.DIRECTORY_SEPARATOR.'images');
            $rendered = $this->renderer->render($source, $temporaryDirectory, $pages, (int) $preset['dpi'], (int) $preset['jpeg_quality']);
            $images = $this->normalizeAndValidate($rendered, $pages, $sourcePageCount, $temporaryDirectory, $imagesDirectory);
            $disk->deleteDirectory($operation->rootPath().DIRECTORY_SEPARATOR.'output'.DIRECTORY_SEPARATOR.'renderer');

            $sourceName = $this->operations->sourceNameFromMetadata($metadata);
            if (count($images) === 1) {
                $output = $this->singleOutput($images);
                $output['name'] = $this->operations->outputFileName($outputName, $sourceName, 'jpg');
            } else {
                $output = $this->zipOutput($operation, $images);
                $output['name'] = $this->operations->outputFileName($outputName, $sourceName, 'zip');
            }
            $token = $this->operations->completeOutputs($operation, ['result-1' => $output]);

            return new ConvertPdfToJpgResult(
                true,
                route('tools.download.output', [$operation->id, $token, 'result-1']),
                $output['name'],
                $output['size'],
                count($images),
                $output['type'] === 'image/jpeg' ? 'jpg' : 'zip',
                (string) $metadata['expires_at'],
            );
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF to JPG conversion failed.', [
                'tool' => 'pdf_to_jpg',
                'operation_id' => $operation->id,
                'source_page_count' => $sourcePageCount,
                'converted_page_count' => count($pages),
                'quality_preset' => $quality,
                'renderer' => config('pdf.renderer.driver'),
                'failure_category' => $exception::class,
            ]);

            throw $exception instanceof PdfProcessingException
                ? $exception
                : new PdfProcessingException("We couldn't convert this PDF to JPG. Please try again.", previous: $exception);
        }
    }

    /** @return list<int> */
    private function pages(string $mode, ?string $selection, int $pageCount): array
    {
        if ($pageCount < 1) {
            throw new PdfProcessingException('The source PDF has no pages.');
        }
        if ($mode === 'all') {
            return range(1, $pageCount);
        }
        if ($mode !== 'selected') {
            throw new PdfProcessingException('Choose all pages or selected pages.');
        }

        return PdfPageSelection::parse($selection ?? '', $pageCount)->pages;
    }

    /**
     * @param  array<int, string>  $rendered
     * @param  list<int>  $pages
     * @return array<int, array{path: string, name: string, type: string, size: int, pageCount: int}>
     */
    private function normalizeAndValidate(array $rendered, array $pages, int $sourcePageCount, string $temporaryDirectory, string $imagesDirectory): array
    {
        if (array_keys($rendered) !== $pages) {
            throw new PdfProcessingException('The renderer returned an unexpected set of pages.');
        }
        if (! is_dir($imagesDirectory) && ! mkdir($imagesDirectory, 0700, true) && ! is_dir($imagesDirectory)) {
            throw new PdfProcessingException('The image output directory could not be created.');
        }

        $width = max(3, strlen((string) $sourcePageCount));
        $totalSize = 0;
        $images = [];
        $rendererRoot = realpath($temporaryDirectory);
        if ($rendererRoot === false) {
            throw new PdfProcessingException('The renderer output directory is missing.');
        }
        foreach ($pages as $page) {
            $source = realpath($rendered[$page]);
            if ($source === false || ! str_starts_with($source, $rendererRoot.DIRECTORY_SEPARATOR) || ! is_file($source) || filesize($source) < 1) {
                throw new PdfProcessingException('A rendered image is missing or invalid.');
            }

            $imageInfo = @getimagesize($source);
            $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($source);
            $imageWidth = (int) ($imageInfo[0] ?? 0);
            $imageHeight = (int) ($imageInfo[1] ?? 0);
            if ($mime !== 'image/jpeg' || ($imageInfo['mime'] ?? null) !== 'image/jpeg' || $imageWidth < 1 || $imageHeight < 1 || $imageWidth > config('pdf.renderer.max_dimension') || $imageHeight > config('pdf.renderer.max_dimension') || $imageWidth * $imageHeight > config('pdf.renderer.max_pixels')) {
                throw new PdfProcessingException('A rendered image failed JPEG validation.');
            }

            $name = 'page-'.str_pad((string) $page, $width, '0', STR_PAD_LEFT).'.jpg';
            $destination = $imagesDirectory.DIRECTORY_SEPARATOR.$name;
            if (! rename($source, $destination)) {
                throw new PdfProcessingException('A rendered image could not be stored.');
            }
            $size = filesize($destination);
            $totalSize += $size;
            if ($totalSize > config('pdf.renderer.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('This PDF creates images that are too large to process safely. Try converting fewer pages.');
            }
            $images[$page] = ['path' => 'images'.DIRECTORY_SEPARATOR.$name, 'name' => $name, 'type' => 'image/jpeg', 'size' => $size, 'pageCount' => 1];
        }

        return $images;
    }

    /** @param array<int, array{path: string, name: string, type: string, size: int, pageCount: int}> $images */
    private function singleOutput(array $images): array
    {
        return reset($images);
    }

    /** @param array<int, array{path: string, name: string, type: string, size: int, pageCount: int}> $images */
    private function zipOutput(ToolOperation $operation, array $images): array
    {
        $zipPath = Storage::disk('tools')->path($operation->outputPath('result.zip'));
        $zip = new ZipArchive;
        if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new PdfProcessingException("We couldn't package the JPG images.");
        }
        foreach ($images as $image) {
            if (! $zip->addFile(Storage::disk('tools')->path($operation->outputPath($image['path'])), $image['name'])) {
                $zip->close();
                throw new PdfProcessingException("We couldn't package the JPG images.");
            }
        }
        if (! $zip->close()) {
            throw new PdfProcessingException("We couldn't finish the JPG archive.");
        }

        $check = new ZipArchive;
        if ($check->open($zipPath) !== true || $check->numFiles !== count($images)) {
            throw new PdfProcessingException("We couldn't verify the JPG archive.");
        }
        $expectedNames = array_column($images, 'name');
        $actualNames = [];
        for ($index = 0; $index < $check->numFiles; $index++) {
            $actualNames[] = $check->getNameIndex($index);
        }
        $check->close();
        if ($actualNames !== $expectedNames || filesize($zipPath) < 1) {
            throw new PdfProcessingException("We couldn't verify the JPG archive.");
        }

        return ['path' => 'result.zip', 'name' => 'pdf-to-jpg.zip', 'type' => 'application/zip', 'size' => filesize($zipPath), 'pageCount' => null];
    }
}
