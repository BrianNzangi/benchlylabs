<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Exceptions\EncryptedPdfException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Throwable;

final readonly class InspectPdfForWord
{
    public function __construct(private ToolOperationManager $operations, private PdfTextAnalyzer $analyzer) {}

    public function handle(UploadedFile $file, PdfInspection $inspection): array
    {
        if ($inspection->encrypted) {
            throw new EncryptedPdfException('This PDF is password protected. Unlock it before converting it to Word.');
        }
        if (! $inspection->valid || ! $inspection->pageCount) {
            throw new PdfProcessingException('This file does not appear to be a valid PDF.');
        }
        if ($inspection->pageCount > config('pdf.to_word.max_pages')) {
            throw new PdfProcessingException('This PDF has too many pages to convert to Word.');
        }

        $operation = $this->operations->create('pdf-to-word');
        try {
            $path = $this->operations->storeInput($operation, $file, 1);
            $analysis = $this->analyzer->analyze($path, $inspection->pageCount);
            $documentType = $analysis['status'] === 'searchable' ? 'native' : $analysis['status'];
            $state = $this->operations->markPdfToWordInspected($operation, basename($file->getClientOriginalName()), $file->getSize(), $inspection->pageCount, $analysis);

            return [
                'operation' => $operation->id,
                'capability' => $state['capability'],
                'filename' => basename($file->getClientOriginalName()),
                'fileSize' => $file->getSize(),
                'pageCount' => $inspection->pageCount,
                'documentType' => $documentType,
                'ocrRequired' => $documentType !== 'native',
                'pagesNeedingOcr' => $analysis['pages_needing_ocr'],
                'languages' => $documentType === 'native' ? [] : array_values(config('pdf.ocr.languages')),
                'expiresAt' => $state['expires_at'],
            ];
        } catch (Throwable $e) {
            $this->operations->fail($operation);
            throw $e;
        }
    }
}
