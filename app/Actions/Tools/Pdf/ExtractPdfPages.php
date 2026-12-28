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

final readonly class ExtractPdfPages
{
    public function __construct(private ToolOperationManager $operations, private PdfProcessor $processor, private PdfOutputValidator $validator) {}

    public function handle(string $operationId, string $capability, string $selection, ?string $outputName = null): ExtractPdfPagesResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $sourcePageCount = (int) ($metadata['page_count'] ?? 0);
        try {
            $pages = PdfPageSelection::parse($selection, $sourcePageCount)->pages;
        } catch (\InvalidArgumentException $exception) {
            throw new PdfProcessingException($exception->getMessage(), previous: $exception);
        }
        $operation = $this->operations->authorizeProcessing($operationId, $capability);

        try {
            $resultRelative = 'result.pdf';
            $this->processor->extractPages(Storage::disk('tools')->path($operation->inputPath(1)), $pages, Storage::disk('tools')->path($operation->outputPath($resultRelative)));
            $inspection = $this->validator->validate($operation, $resultRelative);
            if ($inspection->encrypted || $inspection->pageCount !== count($pages)) {
                throw new PageCountMismatchException;
            }
            $downloadName = $this->operations->outputFileName($outputName, $this->operations->sourceNameFromMetadata($metadata), 'pdf');
            $token = $this->operations->complete($operation, $downloadName);
            $metadata = $this->operations->metadata($operation);

            return new ExtractPdfPagesResult(true, route('tools.download', [$operation->id, $token]), $downloadName, Storage::disk('tools')->size($operation->outputPath()), $inspection->pageCount, (string) $metadata['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF page extraction failed.', ['tool' => 'pdf_extract_pages', 'operation_id' => $operation->id, 'failure_category' => $exception::class]);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't extract these pages. Please try again.", previous: $exception);
        }
    }
}
