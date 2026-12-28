<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PageCountMismatchException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

final readonly class ProtectPdf
{
    public function __construct(private ToolOperationManager $operations, private PdfProcessor $processor, private PdfOutputValidator $validator) {}

    public function handle(string $operationId, string $capability, string $password, ?string $outputName = null): ProtectPdfResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $pageCount = (int) ($metadata['page_count'] ?? 0);
        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        $ownerPassword = bin2hex(random_bytes(32));

        try {
            $resultRelative = 'result.pdf';
            $this->processor->protect(Storage::disk('tools')->path($operation->inputPath(1)), Storage::disk('tools')->path($operation->outputPath($resultRelative)), $password, $ownerPassword);
            $this->validator->validate($operation, $resultRelative);
            $inspection = $this->processor->inspectWithPassword(Storage::disk('tools')->path($operation->outputPath($resultRelative)), $password);
            if (! $inspection->encrypted || $inspection->pageCount !== $pageCount) {
                throw new PageCountMismatchException;
            }
            $downloadName = $this->operations->outputFileName($outputName, $this->operations->sourceNameFromMetadata($metadata), 'pdf');
            $token = $this->operations->complete($operation, $downloadName);
            $metadata = $this->operations->metadata($operation);

            return new ProtectPdfResult(true, route('tools.download', [$operation->id, $token]), $downloadName, Storage::disk('tools')->size($operation->outputPath()), $inspection->pageCount, (string) $metadata['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF protection failed.', ['tool' => 'pdf_protect', 'operation_id' => $operation->id, 'failure_category' => $exception::class]);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't protect this PDF. Please try again.", previous: $exception);
        } finally {
            unset($ownerPassword, $password);
        }
    }
}
