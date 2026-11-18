<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Exceptions\EncryptedPdfException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;

final readonly class InspectPdfForSplit
{
    public function __construct(private ToolOperationManager $operations) {}

    public function handle(UploadedFile $file, PdfInspection $inspection, string $encryptedMessage = 'This PDF is password protected.', bool $allowEncrypted = false, string $toolKey = 'split-pdf'): SplitInspectionResult
    {
        if ($inspection->encrypted && ! $allowEncrypted) {
            throw new EncryptedPdfException($encryptedMessage);
        }
        if (! $inspection->valid || (! $inspection->pageCount && ! $inspection->encrypted)) {
            throw new PdfProcessingException('This file does not appear to be a valid PDF.');
        }

        $operation = $this->operations->create($toolKey);
        try {
            $this->operations->storeInput($operation, $file, 1);
            $state = $this->operations->markInspected($operation, $file->getClientOriginalName(), $file->getSize(), $inspection->pageCount ?? 0);

            return new SplitInspectionResult($operation->id, $state['capability'], basename($file->getClientOriginalName()), $file->getSize(), (int) ($inspection->pageCount ?? 0), $state['expires_at']);
        } catch (\Throwable $exception) {
            $this->operations->fail($operation);
            throw $exception;
        }
    }
}
