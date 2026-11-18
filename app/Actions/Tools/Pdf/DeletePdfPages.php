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

final readonly class DeletePdfPages
{
    public function __construct(private ToolOperationManager $operations, private PdfProcessor $processor, private PdfOutputValidator $validator) {}

    public function handle(string $operationId, string $capability, string $selection): DeletePdfPagesResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $pageCount = (int) ($metadata['page_count'] ?? 0);
        try {
            $deleted = PdfPageSelection::parse($selection, $pageCount)->pages;
            $remaining = PdfPageSelection::remaining($pageCount, $deleted);
        } catch (\InvalidArgumentException $exception) {
            throw new PdfProcessingException($exception->getMessage(), previous: $exception);
        }
        $operation = $this->operations->authorizeProcessing($operationId, $capability);

        try {
            $outputName = 'result.pdf';
            $this->processor->extractPages(Storage::disk('tools')->path($operation->inputPath(1)), $remaining, Storage::disk('tools')->path($operation->outputPath($outputName)));
            $inspection = $this->validator->validate($operation, $outputName);
            if ($inspection->encrypted || $inspection->pageCount !== count($remaining)) {
                throw new PageCountMismatchException;
            }
            $token = $this->operations->complete($operation, 'pages-removed.pdf');
            $metadata = $this->operations->metadata($operation);

            return new DeletePdfPagesResult(true, route('tools.download', [$operation->id, $token]), 'pages-removed.pdf', Storage::disk('tools')->size($operation->outputPath()), $inspection->pageCount, count($deleted), (string) $metadata['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF page deletion failed.', ['tool' => 'pdf_delete_pages', 'operation_id' => $operation->id, 'deleted_page_count' => count($deleted), 'failure_category' => $exception::class]);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't remove these pages. Please try again.", previous: $exception);
        }
    }
}
