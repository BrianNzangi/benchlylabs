<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\ImagePdfCreator;
use App\Services\Pdf\Exceptions\PageCountMismatchException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\JpegInspection;
use App\Services\Pdf\JpegInspector;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

final readonly class ConvertJpgToPdf
{
    public function __construct(
        private ToolOperationManager $operations,
        private JpegInspector $jpegInspector,
        private ImagePdfCreator $creator,
        private PdfOutputValidator $outputValidator,
    ) {}

    /** @param list<string> $order */
    public function handle(string $operationId, string $capability, array $order, string $pageSize, string $orientation, ?string $outputName = null): ConvertJpgToPdfResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $items = $this->orderedItems($metadata['images'] ?? null, $order);
        if (! in_array($pageSize, ['fit', 'a4', 'letter'], true) || ! in_array($orientation, ['auto', 'portrait', 'landscape'], true)) {
            throw new PdfProcessingException('Choose valid page size and orientation options.');
        }
        if ($pageSize === 'fit') {
            $orientation = 'auto';
        }

        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        $startedAt = hrtime(true);

        try {
            $images = [];
            $totalPixels = 0;
            foreach ($items as $item) {
                $path = Storage::disk('tools')->path($operation->imageInputPath((int) $item['position']));
                $inspection = $this->jpegInspector->inspect($path);
                $this->validateStoredImage($item, $inspection);
                $totalPixels += $inspection->width * $inspection->height;
                if ($totalPixels > config('pdf.jpg_to_pdf.max_total_pixels')) {
                    throw new PdfProcessingException('The combined image dimensions are too large to process safely.');
                }
                $images[] = ['path' => $path, 'inspection' => $inspection];
            }

            $this->creator->create($images, Storage::disk('tools')->path($operation->outputPath()), $pageSize, $orientation);
            if (Storage::disk('tools')->size($operation->outputPath()) > config('pdf.jpg_to_pdf.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('The generated PDF is too large to process safely.');
            }

            $output = $this->outputValidator->validate($operation);
            if ($output->encrypted || $output->pageCount !== count($items)) {
                throw new PageCountMismatchException;
            }

            $downloadName = $this->operations->outputFileName($outputName, $this->operations->sourceNameFromMetadata($metadata), 'pdf');
            $token = $this->operations->complete($operation, $downloadName);

            return new ConvertJpgToPdfResult(
                true,
                route('tools.download', [$operation->id, $token]),
                $downloadName,
                Storage::disk('tools')->size($operation->outputPath()),
                $output->pageCount,
                (string) $metadata['expires_at'],
            );
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('JPG to PDF conversion failed.', [
                'tool' => 'jpg_to_pdf',
                'operation_id' => $operation->id,
                'image_count' => count($items),
                'page_size' => $pageSize,
                'orientation' => $orientation,
                'duration_ms' => (int) ((hrtime(true) - $startedAt) / 1_000_000),
                'failure_category' => $exception::class,
            ]);

            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't create this PDF. Please try again.", previous: $exception);
        }
    }

    /** @return list<array{id: string, position: int, name: string, size: int, width: int, height: int, orientation: int, channels: int}> */
    private function orderedItems(mixed $storedItems, array $order): array
    {
        if (! is_array($storedItems) || $storedItems === [] || count($order) !== count($storedItems) || count($order) !== count(array_unique($order))) {
            throw new PdfProcessingException('The image order is invalid.');
        }

        $itemsById = [];
        foreach ($storedItems as $item) {
            if (! is_array($item) || ! isset($item['id'], $item['position'], $item['size'], $item['width'], $item['height'], $item['orientation'], $item['channels'])) {
                throw new PdfProcessingException('The image operation is invalid or has expired.');
            }
            $itemsById[(string) $item['id']] = $item;
        }

        $ordered = [];
        foreach ($order as $id) {
            if (! is_string($id) || ! isset($itemsById[$id])) {
                throw new PdfProcessingException('The image order is invalid.');
            }
            $ordered[] = $itemsById[$id];
        }

        if (array_diff(array_keys($itemsById), $order) !== []) {
            throw new PdfProcessingException('The image order is invalid.');
        }

        return $ordered;
    }

    /** @param array<string, mixed> $stored */
    private function validateStoredImage(array $stored, JpegInspection $actual): void
    {
        if ($actual->size !== (int) $stored['size'] || $actual->width !== (int) $stored['width'] || $actual->height !== (int) $stored['height'] || $actual->orientation !== (int) $stored['orientation'] || $actual->channels !== (int) $stored['channels']) {
            throw new PdfProcessingException('A stored JPG image could not be verified.');
        }

        if ($actual->width > config('pdf.jpg_to_pdf.max_width') || $actual->height > config('pdf.jpg_to_pdf.max_height') || $actual->width * $actual->height > config('pdf.jpg_to_pdf.max_pixels_per_image')) {
            throw new PdfProcessingException('One or more JPG images are too large to process safely.');
        }
    }
}
