<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Exceptions\EncryptedPdfException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;

final readonly class InspectPdfForOcr
{
    public function __construct(private ToolOperationManager $operations, private PdfTextAnalyzer $analyzer) {}

    public function handle(UploadedFile $file, PdfInspection $inspection): array
    {
        if ($inspection->encrypted) {
            throw new EncryptedPdfException('This PDF is password protected. Unlock it before running OCR.');
        }if (! $inspection->valid || ! $inspection->pageCount) {
            throw new PdfProcessingException('This file does not appear to be a valid PDF.');
        }if ($inspection->pageCount > config('pdf.ocr.max_pages')) {
            throw new PdfProcessingException('This PDF has too many pages for OCR.');
        }$operation = $this->operations->create('ocr-pdf');
        try {
            $path = $this->operations->storeInput($operation, $file, 1);
            $analysis = $this->analyzer->analyze($path, $inspection->pageCount);
            $state = $this->operations->markOcrInspected($operation, basename($file->getClientOriginalName()), $file->getSize(), $inspection->pageCount, $analysis);

            return ['operation' => $operation->id, 'capability' => $state['capability'], 'filename' => basename($file->getClientOriginalName()), 'fileSize' => $file->getSize(), 'pageCount' => $inspection->pageCount, 'textStatus' => $analysis['status'], 'pagesNeedingOcr' => $analysis['pages_needing_ocr'], 'pagesNeedingOcrList' => array_values($analysis['needs_ocr_pages'] ?? []), 'languages' => array_values(config('pdf.ocr.languages')), 'expiresAt' => $state['expires_at']];
        } catch (\Throwable $e) {
            $this->operations->fail($operation);
            throw $e;
        }
    }
}
