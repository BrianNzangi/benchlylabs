<?php

namespace App\Actions\Tools\Documents;

use App\Contracts\Documents\DocumentRenderer;
use App\Services\Documents\DocumentExportResult;
use App\Services\Documents\DocumentLogoInspector;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspector;
use App\Services\Tools\ToolOperation;
use App\Services\Tools\ToolOperationManager;
use App\Support\Documents\BusinessDocument;
use App\Support\Documents\DocumentCalculator;
use App\Support\Documents\DocumentRenderModel;
use App\Support\Documents\DocumentTotals;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

final readonly class RenderBusinessDocument
{
    public function __construct(
        private ToolOperationManager $operations,
        private DocumentLogoInspector $logoInspector,
        private DocumentRenderer $renderer,
        private PdfInspector $inspector,
        private DocumentCalculator $calculator,
    ) {}

    public function handle(BusinessDocument $document, ?UploadedFile $logo): DocumentExportResult
    {
        $totals = $this->calculator->calculate($document);
        $operation = $this->operations->create($document->type->toolId(), processingStarted: true);
        $disk = Storage::disk('tools');
        $startedAt = hrtime(true);

        try {
            $logoExtension = null;
            if ($logo !== null) {
                $inspection = $this->logoInspector->inspect($logo->getRealPath());
                $logoExtension = $inspection->extension;
            }

            $logoPath = $logoExtension === null
                ? null
                : $this->operations->storeAssetInput($operation, $logo, 1, $logoExtension);

            $candidate = $operation->outputPath();
            $result = $this->renderer->render(
                new DocumentRenderModel($document, $totals),
                $logoPath,
                dirname($disk->path($operation->workPath('document.json'))),
                $disk->path($candidate),
            );

            $this->clearWorkDirectory($operation, $disk);

            $size = $disk->exists($candidate) ? (int) $disk->size($candidate) : 0;
            if ($size < 1 || $size > config('documents.generation.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('The generated PDF is outside the allowed size limit.');
            }

            $inspection = $this->inspector->inspect($disk->path($candidate));
            if (! $inspection->valid
                || $inspection->encrypted
                || $inspection->pageCount !== $result->pageCount
                || $inspection->pageCount > config('documents.generation.max_pages')
                || $result->itemCount !== count($totals->lines)
                || $result->hasLogo !== ($logo !== null)
                || $result->paperSize !== $document->paperSize) {
                throw new PdfProcessingException('The generated PDF could not be verified.');
            }

            $downloadName = $document->type->value.' '.$document->meta->number;
            $token = $this->operations->complete($operation, $downloadName);

            return new DocumentExportResult(
                true,
                route('tools.download', [$operation->id, $token]),
                $this->operations->safeDownloadName($downloadName),
                $size,
                (int) $inspection->pageCount,
                $result->itemCount,
                (int) round((hrtime(true) - $startedAt) / 1_000_000),
                (string) $this->operations->metadata($operation)['expires_at'],
                $totals->jsonSerialize(),
            );
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            $this->logFailure($document, $totals, $logo !== null, $startedAt, $exception);

            throw $exception instanceof PdfProcessingException
                ? $exception
                : new PdfProcessingException("We couldn't create this document. Please try again.", previous: $exception);
        }
    }

    private function clearWorkDirectory(ToolOperation $operation, Filesystem $disk): void
    {
        foreach ($disk->files($operation->rootPath().'/work') as $file) {
            $disk->delete($file);
        }
    }

    private function logFailure(
        BusinessDocument $document,
        DocumentTotals $totals,
        bool $hasLogo,
        int $startedAt,
        Throwable $exception,
    ): void {
        Log::error('Business document render failed.', [
            'tool' => $document->type->toolId(),
            'document_type' => $document->type->value,
            'line_count' => count($totals->lines),
            'page_size' => $document->paperSize,
            'has_logo' => $hasLogo,
            'duration_ms' => (int) round((hrtime(true) - $startedAt) / 1_000_000),
            'failure_category' => $exception::class,
        ]);
    }
}
