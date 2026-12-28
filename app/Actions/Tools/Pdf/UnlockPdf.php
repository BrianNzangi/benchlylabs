<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

final readonly class UnlockPdf
{
    public function __construct(private ToolOperationManager $operations, private PdfProcessor $processor, private PdfOutputValidator $validator) {}

    public function handle(string $operationId, string $capability, string $password, ?string $outputName = null): UnlockPdfResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $expected = (int) ($metadata['page_count'] ?? 0);
        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        try {
            $name = 'result.pdf';
            $this->processor->decrypt(Storage::disk('tools')->path($operation->inputPath(1)), Storage::disk('tools')->path($operation->outputPath($name)), $password);
            $inspection = $this->validator->validate($operation, $name);
            if ($inspection->encrypted || ($expected > 0 && $inspection->pageCount !== $expected)) {
                throw new PdfProcessingException('The unlocked PDF failed integrity verification.');
            }
            $downloadName = $this->operations->outputFileName($outputName, $this->operations->sourceNameFromMetadata($metadata), 'pdf');
            $token = $this->operations->complete($operation, $downloadName);
            $metadata = $this->operations->metadata($operation);

            return new UnlockPdfResult(true, route('tools.download', [$operation->id, $token]), $downloadName, Storage::disk('tools')->size($operation->outputPath()), $inspection->pageCount, (string) $metadata['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF unlock failed.', ['tool' => 'pdf_unlock', 'operation_id' => $operation->id, 'failure_category' => $exception::class]);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't unlock this PDF. Check the password and try again.", previous: $exception);
        } finally {
            unset($password);
        }
    }
}
