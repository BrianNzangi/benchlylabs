<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Exceptions\EncryptedPdfException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Throwable;

final readonly class InspectPdfForCompression
{
    public function __construct(private ToolOperationManager $operations) {}

    public function handle(UploadedFile $file, PdfInspection $inspection): SplitInspectionResult
    {
        if ($inspection->encrypted) {
            throw new EncryptedPdfException('This PDF is password protected. Unlock it before compressing it.');
        }
        if (! $inspection->valid || ! $inspection->pageCount) {
            throw new PdfProcessingException('This file does not appear to be a valid PDF.');
        }

        $maximumPages = (int) config('pdf.compressor.max_pages');
        if ($inspection->pageCount > $maximumPages) {
            throw new PdfProcessingException("This PDF has too many pages to compress. The limit is {$maximumPages} pages.");
        }

        $operation = $this->operations->create('compress-pdf');
        try {
            $this->operations->storeInput($operation, $file, 1);
            $state = $this->operations->markInspected($operation, $file->getClientOriginalName(), $file->getSize(), $inspection->pageCount);

            return new SplitInspectionResult($operation->id, $state['capability'], basename($file->getClientOriginalName()), $file->getSize(), $inspection->pageCount, $state['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            throw $exception;
        }
    }
}
