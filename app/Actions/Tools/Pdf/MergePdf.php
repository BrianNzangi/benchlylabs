<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\EncryptedPdfException;
use App\Services\Pdf\Exceptions\PageCountMismatchException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperation;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use InvalidArgumentException;
use Throwable;

class MergePdf
{
    public function __construct(
        private readonly ToolOperationManager $operations,
        private readonly PdfProcessor $processor,
        private readonly PdfOutputValidator $outputValidator,
    ) {}

    /**
     * @param  list<UploadedFile>  $files
     * @param  list<PdfInspection>  $inspections
     */
    public function handle(array $files, array $inspections, ?string $outputName = null): MergePdfResult
    {
        $this->validateInputs($files, $inspections);

        $startedAt = hrtime(true);
        $operation = $this->operations->create('merge-pdf', processingStarted: true);
        $expectedPages = 0;

        try {
            $inputPaths = [];

            foreach ($files as $index => $file) {
                $inspection = $inspections[$index];
                if ($inspection->encrypted) {
                    throw new EncryptedPdfException;
                }

                if (! $inspection->valid || $inspection->pageCount === null || $inspection->pageCount < 1) {
                    throw new PdfProcessingException('One of the PDFs could not be validated.');
                }

                $expectedPages += $inspection->pageCount;
                $inputPaths[] = $this->operations->storeInput($operation, $file, $index + 1);
            }

            $outputPath = Storage::disk('tools')->path($operation->outputPath());
            $this->processor->merge($inputPaths, $outputPath);
            $output = $this->outputValidator->validate($operation);

            if ($output->pageCount !== $expectedPages) {
                throw new PageCountMismatchException;
            }

            $sourceName = $files[0] instanceof UploadedFile ? $files[0]->getClientOriginalName() : 'merged.pdf';
            $downloadName = $this->operations->outputFileName($outputName, $sourceName, 'pdf');
            $token = $this->operations->complete($operation, $downloadName);
            $metadata = $this->operations->metadata($operation);

            return new MergePdfResult(
                success: true,
                downloadUrl: route('tools.download', [$operation->id, $token]),
                filename: $downloadName,
                fileSize: Storage::disk('tools')->size($operation->outputPath()),
                pageCount: $output->pageCount,
                expiresAt: (string) $metadata['expires_at'],
            );
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            $this->logFailure($exception, $operation, $files, $expectedPages, $startedAt);

            if ($exception instanceof PdfProcessingException) {
                throw $exception;
            }

            throw new PdfProcessingException(previous: $exception);
        }
    }

    /** @param list<UploadedFile> $files @param list<PdfInspection> $inspections */
    private function validateInputs(array $files, array $inspections): void
    {
        if (count($files) < 2 || count($files) > config('tools.max_files_per_operation') || count($files) !== count($inspections)) {
            throw new InvalidArgumentException('A valid ordered set of PDF files is required.');
        }

        $totalBytes = array_sum(array_map(static fn (UploadedFile $file): int => $file->getSize(), $files));
        if ($totalBytes > config('tools.max_operation_size_mb') * 1024 * 1024) {
            throw new InvalidArgumentException('The combined PDF size exceeds the configured limit.');
        }
    }

    /** @param list<UploadedFile> $files */
    private function logFailure(Throwable $exception, ToolOperation $operation, array $files, int $expectedPages, int $startedAt): void
    {
        Log::error('PDF merge failed.', [
            'tool' => 'pdf_merge',
            'operation_id' => $operation->id,
            'file_count' => count($files),
            'aggregate_bytes' => array_sum(array_map(static fn (UploadedFile $file): int => $file->getSize(), $files)),
            'expected_page_count' => $expectedPages,
            'duration_ms' => (int) ((hrtime(true) - $startedAt) / 1_000_000),
            'failure_category' => $exception::class,
        ]);
    }
}
