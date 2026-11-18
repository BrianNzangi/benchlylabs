<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\PdfOcrProcessor;
use App\Contracts\Pdf\PdfToWordConverter;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\DocxValidator;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

final readonly class ConvertPdfToWord
{
    public function __construct(
        private ToolOperationManager $operations,
        private PdfProcessor $pdfs,
        private PdfOcrProcessor $ocr,
        private PdfToWordConverter $converter,
        private DocxValidator $docx,
    ) {}

    public function handle(string $operationId, string $capability, ?string $language): array
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $documentType = (string) ($metadata['document_type'] ?? '');
        if (! in_array($documentType, ['native', 'image_only', 'mixed'], true)) {
            throw new PdfProcessingException('The PDF inspection result is unavailable.');
        }
        if ($documentType !== 'native' && (! is_string($language) || ! array_key_exists($language, config('pdf.ocr.languages')))) {
            throw new PdfProcessingException('Choose an available OCR language.');
        }

        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        $disk = Storage::disk('tools');
        $ocrCandidateRelative = null;

        try {
            $source = $disk->path($operation->inputPath(1));
            $pageCount = (int) ($metadata['page_count'] ?? 0);
            $inspection = $this->pdfs->inspect($source);
            if (! $inspection->valid || $inspection->encrypted || $inspection->pageCount !== $pageCount || $pageCount > config('pdf.to_word.max_pages')) {
                throw new PdfProcessingException('The source PDF could not be verified for Word conversion.');
            }

            $conversionInput = $source;
            $ocrDuration = 0;
            if ($documentType !== 'native') {
                $ocrCandidateRelative = $operation->outputPath('word-source-searchable.pdf');
                $conversionInput = $disk->path($ocrCandidateRelative);
                $ocrDuration = $this->ocr->process($source, $conversionInput, (string) $language);
                $ocrInspection = $this->pdfs->inspect($conversionInput);
                if (! $ocrInspection->valid || $ocrInspection->encrypted || $ocrInspection->pageCount !== $pageCount) {
                    throw new PdfProcessingException('The OCR intermediate could not be verified for Word conversion.');
                }
            }

            $candidateRelative = $operation->outputPath('converted-candidate.docx');
            $candidate = $disk->path($candidateRelative);
            $conversion = $this->converter->convert($conversionInput, $candidate, $documentType);
            $size = is_file($candidate) ? (int) filesize($candidate) : 0;
            if ($size < 1 || $size > config('pdf.to_word.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('The converted Word document exceeds the output size limit.');
            }

            $validation = $this->docx->validate($candidate);
            if ($validation['characters'] < config('pdf.to_word.min_output_characters') || $conversion->characterCount < config('pdf.to_word.min_output_characters')) {
                throw new PdfProcessingException('The converted Word document does not contain enough editable text.');
            }

            $finalRelative = $operation->outputPath('converted.docx');
            $disk->move($candidateRelative, $finalRelative);
            if ($ocrCandidateRelative !== null) {
                $disk->delete($ocrCandidateRelative);
            }
            $token = $this->operations->completeOutputs($operation, ['result-1' => [
                'path' => 'converted.docx',
                'name' => 'converted.docx',
                'type' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'size' => $size,
                'pageCount' => $pageCount,
            ]]);

            return [
                'success' => true,
                'downloadUrl' => route('tools.download.output', [$operation->id, $token, 'result-1']),
                'filename' => 'converted.docx',
                'fileSize' => $size,
                'pageCount' => $pageCount,
                'documentType' => $documentType,
                'paragraphCount' => $conversion->paragraphCount,
                'tableCount' => $conversion->tableCount,
                'imageCount' => $conversion->imageCount,
                'editableCharacters' => $validation['characters'],
                'durationMilliseconds' => $conversion->durationMilliseconds + $ocrDuration,
                'expiresAt' => (string) $metadata['expires_at'],
            ];
        } catch (Throwable $e) {
            $this->operations->fail($operation);
            Log::error('PDF to Word conversion failed.', ['tool' => 'pdf_to_word', 'operation_id' => $operation->id, 'document_type' => $documentType, 'failure' => $e::class]);
            throw $e;
        }
    }
}
