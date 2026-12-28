<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\PdfOcrProcessor;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfPageSelection;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use InvalidArgumentException;
use Throwable;

final readonly class OcrPdf
{
    public function __construct(private ToolOperationManager $operations, private PdfProcessor $pdfs, private PdfOcrProcessor $ocr, private PdfTextAnalyzer $analyzer) {}

    public function handle(string $operationId, string $capability, string $language, ?string $outputName = null, string $pageMode = 'all', ?string $selectedPages = null, bool $deskew = false, bool $rotatePages = false): array
    {
        if (! array_key_exists($language, config('pdf.ocr.languages'))) {
            throw new PdfProcessingException('Choose an available OCR language.');
        }
        if (! in_array($pageMode, ['all', 'selected'], true)) {
            throw new PdfProcessingException('Choose all pages or selected pages.');
        }
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $analysis = $metadata['ocr_analysis'] ?? [];
        if (($analysis['status'] ?? null) === 'searchable') {
            throw new PdfProcessingException('This PDF already contains searchable text.');
        }
        $pages = null;
        if ($pageMode === 'selected') {
            try {
                $parsed = PdfPageSelection::parse($selectedPages ?? '', (int) ($metadata['page_count'] ?? 0));
            } catch (InvalidArgumentException $exception) {
                throw new PdfProcessingException($exception->getMessage(), previous: $exception);
            }
            $needsOcrPages = $analysis['needs_ocr_pages'] ?? null;
            if (is_array($needsOcrPages) && array_intersect($parsed->pages, $needsOcrPages) === []) {
                throw new PdfProcessingException('Choose at least one page that needs OCR.');
            }
            $pages = implode(',', $parsed->pages);
        }
        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        try {
            $disk = Storage::disk('tools');
            $source = $disk->path($operation->inputPath(1));
            $candidateRelative = $operation->outputPath('searchable-candidate.pdf');
            $candidate = $disk->path($candidateRelative);
            $inspection = $this->pdfs->inspect($source);
            $pageCount = (int) ($metadata['page_count'] ?? 0);
            if (! $inspection->valid || $inspection->encrypted || $inspection->pageCount !== $pageCount) {
                throw new PdfProcessingException('The source PDF could not be verified for OCR.');
            }$duration = $this->ocr->process($source, $candidate, $language, $pages, $deskew, $rotatePages);
            $output = $this->pdfs->inspect($candidate);
            $size = is_file($candidate) ? filesize($candidate) : 0;
            if (! $output->valid || $output->encrypted || $output->pageCount !== $pageCount || $size < 1 || $size > config('pdf.ocr.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('The searchable PDF could not be verified.');
            }$resultAnalysis = $this->analyzer->analyze($candidate, $pageCount);
            if ($resultAnalysis['total_characters'] < config('pdf.ocr.min_output_characters')) {
                throw new PdfProcessingException('OCR did not find enough readable text in this PDF.');
            }$finalRelative = $operation->outputPath('searchable.pdf');
            $disk->move($candidateRelative, $finalRelative);
            $downloadName = $this->operations->outputFileName($outputName, $this->operations->sourceNameFromMetadata($metadata), 'pdf');
            $token = $this->operations->completeOutputs($operation, ['result-1' => ['path' => 'searchable.pdf', 'name' => $downloadName, 'type' => 'application/pdf', 'size' => $size, 'pageCount' => $pageCount]]);

            return ['success' => true, 'downloadUrl' => route('tools.download.output', [$operation->id, $token, 'result-1']), 'filename' => $downloadName, 'fileSize' => $size, 'pageCount' => $pageCount, 'recognizedCharacters' => $resultAnalysis['total_characters'], 'language' => $language, 'durationMilliseconds' => $duration, 'expiresAt' => (string) $metadata['expires_at']];
        } catch (Throwable $e) {
            $this->operations->fail($operation);
            Log::error('PDF OCR failed.', ['tool' => 'ocr_pdf', 'operation_id' => $operation->id, 'language' => $language, 'failure' => $e::class]);
            throw $e;
        }
    }
}
