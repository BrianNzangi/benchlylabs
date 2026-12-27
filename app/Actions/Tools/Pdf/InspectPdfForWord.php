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

    /** @param list<UploadedFile> $files @param list<PdfInspection> $inspections */
    public function handle(array $files, array $inspections): array
    {
        $maxFiles = config('pdf.to_word.max_files');
        if ($files === [] || count($files) !== count($inspections) || count($files) > $maxFiles) {
            throw new PdfProcessingException("You can convert up to {$maxFiles} PDFs at once.");
        }

        foreach ($files as $index => $file) {
            $inspection = $inspections[$index] ?? null;
            if (! $inspection instanceof PdfInspection) {
                throw new PdfProcessingException('This file does not appear to be a valid PDF.');
            }
            if ($inspection->encrypted) {
                throw new EncryptedPdfException('This PDF is password protected. Unlock it before converting it to Word.');
            }
            if (! $inspection->valid || ! $inspection->pageCount) {
                throw new PdfProcessingException('This file does not appear to be a valid PDF.');
            }
            if ($inspection->pageCount > config('pdf.to_word.max_pages')) {
                throw new PdfProcessingException('This PDF has too many pages to convert to Word.');
            }
        }

        $totalPages = array_sum(array_map(static fn (PdfInspection $inspection): int => (int) $inspection->pageCount, $inspections));
        if ($totalPages > config('pdf.to_word.max_total_pages')) {
            throw new PdfProcessingException('The combined page count may not exceed '.config('pdf.to_word.max_total_pages').' pages.');
        }

        $operation = $this->operations->create('pdf-to-word');
        try {
            $storedFiles = [];
            $analysisSummary = ['status' => 'searchable', 'pages_needing_ocr' => 0, 'text_pages' => 0, 'total_characters' => 0];
            foreach ($files as $index => $file) {
                $position = $index + 1;
                $inspection = $inspections[$index];
                $path = $this->operations->storeInput($operation, $file, $position);
                $analysis = $this->analyzer->analyze($path, (int) $inspection->pageCount);
                $documentType = $analysis['status'] === 'searchable' ? 'native' : $analysis['status'];
                $name = basename($file->getClientOriginalName());
                $storedFiles[] = [
                    'id' => 'file-'.$position,
                    'position' => $position,
                    'name' => $name,
                    'size' => $file->getSize(),
                    'pageCount' => (int) $inspection->pageCount,
                    'documentType' => $documentType,
                    'ocrRequired' => $documentType !== 'native',
                    'pagesNeedingOcr' => $analysis['pages_needing_ocr'],
                ];
                if ($documentType !== 'native') {
                    $analysisSummary['status'] = $analysisSummary['status'] === 'searchable' ? $documentType : 'mixed';
                }
                $analysisSummary['pages_needing_ocr'] += $analysis['pages_needing_ocr'];
                $analysisSummary['text_pages'] += $analysis['text_pages'];
                $analysisSummary['total_characters'] += $analysis['total_characters'];
            }

            $ocrPages = array_sum(array_column($storedFiles, 'pagesNeedingOcr'));
            $maxOcrPages = (int) config('pdf.to_word.max_ocr_pages');
            if ($ocrPages > $maxOcrPages) {
                throw new PdfProcessingException("Scanned pages with OCR are limited to {$maxOcrPages} ".($maxOcrPages === 1 ? 'page' : 'pages').' per conversion.');
            }

            $totalSize = array_sum(array_column($storedFiles, 'size'));
            $state = $this->operations->markPdfToWordInspected(
                $operation,
                $storedFiles[0]['name'],
                $totalSize,
                $totalPages,
                $analysisSummary,
                $storedFiles,
            );
            $anyOcr = in_array(true, array_column($storedFiles, 'ocrRequired'), true);
            $types = array_values(array_unique(array_column($storedFiles, 'documentType')));
            $documentType = count($types) === 1 ? $types[0] : 'mixed';
            $safeFiles = array_map(static fn (array $file): array => [
                'id' => $file['id'],
                'name' => $file['name'],
                'fileSize' => $file['size'],
                'pageCount' => $file['pageCount'],
                'documentType' => $file['documentType'],
                'ocrRequired' => $file['ocrRequired'],
                'pagesNeedingOcr' => $file['pagesNeedingOcr'],
            ], $storedFiles);

            return [
                'operation' => $operation->id,
                'capability' => $state['capability'],
                'files' => $safeFiles,
                'filename' => $safeFiles[0]['name'],
                'fileSize' => $safeFiles[0]['fileSize'],
                'totalSize' => $totalSize,
                'pageCount' => $totalPages,
                'documentType' => $documentType,
                'ocrRequired' => $anyOcr,
                'pagesNeedingOcr' => array_sum(array_column($storedFiles, 'pagesNeedingOcr')),
                'languages' => $anyOcr ? array_values(config('pdf.ocr.languages')) : [],
                'expiresAt' => $state['expires_at'],
            ];
        } catch (Throwable $e) {
            $this->operations->fail($operation);
            throw $e;
        }
    }
}
