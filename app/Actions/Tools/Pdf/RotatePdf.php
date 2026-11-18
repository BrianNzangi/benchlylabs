<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PageCountMismatchException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Pdf\PdfPageSelection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

final readonly class RotatePdf
{
    public function __construct(private ToolOperationManager $operations, private PdfProcessor $processor, private PdfOutputValidator $validator) {}

    public function handle(string $operationId, string $capability, string $scope, string $rotation, ?string $selection): RotatePdfResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $pageCount = (int) ($metadata['page_count'] ?? 0);
        $pages = $this->pages($scope, $selection, $pageCount);
        $operation = $this->operations->authorizeProcessing($operationId, $capability);

        try {
            $source = Storage::disk('tools')->path($operation->inputPath(1));
            $outputName = 'result.pdf';
            $this->processor->rotatePages($source, $rotation, $pages, Storage::disk('tools')->path($operation->outputPath($outputName)));
            $inspection = $this->validator->validate($operation, $outputName);
            if ($inspection->pageCount !== $pageCount || $inspection->encrypted) {
                throw new PageCountMismatchException;
            }
            $token = $this->operations->complete($operation, 'rotated.pdf');
            $metadata = $this->operations->metadata($operation);

            return new RotatePdfResult(true, route('tools.download', [$operation->id, $token]), 'rotated.pdf', Storage::disk('tools')->size($operation->outputPath()), $inspection->pageCount, $rotation, $scope, count($pages ?? range(1, $pageCount)), (string) $metadata['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF rotation failed.', ['tool' => 'pdf_rotate', 'operation_id' => $operation->id, 'scope' => $scope, 'rotation' => $rotation, 'failure_category' => $exception::class]);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't rotate this PDF. Please try again.", previous: $exception);
        }
    }

    /** @return list<int>|null */
    private function pages(string $scope, ?string $selection, int $pageCount): ?array
    {
        if ($scope === 'all') {
            return null;
        }
        if ($scope !== 'selected') {
            throw new PdfProcessingException('A valid page scope is required.');
        }

        try {
            return PdfPageSelection::parse($selection ?? '', $pageCount)->pages;
        } catch (\InvalidArgumentException $exception) {
            throw new PdfProcessingException($exception->getMessage(), previous: $exception);
        }
    }
}
