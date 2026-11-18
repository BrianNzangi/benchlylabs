<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\PdfDocumentComposer;
use App\Services\Pdf\CreatePdfResult;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspector;
use App\Services\Pdf\RasterImageInspector;
use App\Services\Tools\ToolOperationManager;
use App\Support\Pdf\CreatePdfDocument;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

final readonly class GeneratePdfDocument
{
    public function __construct(
        private ToolOperationManager $operations,
        private RasterImageInspector $imageInspector,
        private PdfDocumentComposer $composer,
        private PdfInspector $inspector,
    ) {}

    /** @param list<UploadedFile> $images */
    public function handle(CreatePdfDocument $document, array $images): CreatePdfResult
    {
        if (count($images) > config('pdf.create.max_images')) {
            throw new PdfProcessingException('You can add up to '.config('pdf.create.max_images').' images.');
        }

        $operation = $this->operations->create('create-pdf', processingStarted: true);
        $disk = Storage::disk('tools');
        $startedAt = hrtime(true);

        try {
            $imagePaths = [];
            $totalPixels = 0;
            foreach ($images as $index => $image) {
                $inspection = $this->imageInspector->inspect($image->getRealPath());
                $totalPixels += $inspection->pixels();
                if ($totalPixels > config('pdf.create.max_total_image_pixels')) {
                    throw new PdfProcessingException('The combined image dimensions are too large to process safely.');
                }

                $imagePaths[] = $this->operations->storeAssetInput($operation, $image, $index + 1, $inspection->extension);
            }

            $maxImageIndex = -1;
            foreach ($document->pages as $page) {
                foreach ($page['elements'] as $element) {
                    if ($element['type'] === 'image') {
                        $maxImageIndex = max($maxImageIndex, (int) $element['image']);
                    }
                }
            }
            if ($maxImageIndex >= count($imagePaths)) {
                throw new PdfProcessingException('One or more images are missing from the document.');
            }

            $documentPath = $disk->path($operation->workPath('document.json'));
            $disk->put($operation->workPath('document.json'), json_encode($document->toArray(), JSON_THROW_ON_ERROR));

            $candidate = $operation->outputPath();
            $compose = $this->composer->compose($documentPath, $imagePaths, $disk->path($candidate));

            $size = $disk->exists($candidate) ? (int) $disk->size($candidate) : 0;
            if ($size < 1 || $size > config('pdf.create.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('The generated PDF is outside the allowed size limit.');
            }

            $inspection = $this->inspector->inspect($disk->path($candidate));
            if (! $inspection->valid || $inspection->encrypted || $inspection->pageCount !== count($document->pages) || $compose->pageCount !== count($document->pages) || $compose->elementCount !== $document->elementCount || $compose->imageCount !== $document->imageCount) {
                throw new PdfProcessingException('The generated PDF could not be verified.');
            }

            $filename = $this->operations->safeDownloadName($document->name);
            $token = $this->operations->complete($operation, $document->name);

            return new CreatePdfResult(
                true,
                route('tools.download', [$operation->id, $token]),
                $filename,
                $size,
                $inspection->pageCount,
                $compose->elementCount,
                $compose->imageCount,
                (int) round((hrtime(true) - $startedAt) / 1_000_000),
                (string) $this->operations->metadata($operation)['expires_at'],
            );
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF document generation failed.', [
                'tool' => 'create_pdf',
                'operation_id' => $operation->id,
                'page_count' => count($document->pages),
                'element_count' => $document->elementCount,
                'image_count' => count($images),
                'duration_ms' => (int) round((hrtime(true) - $startedAt) / 1_000_000),
                'failure_category' => $exception::class,
            ]);

            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't create this PDF. Please try again.", previous: $exception);
        }
    }
}
