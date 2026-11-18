<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\WordToPdfConverter;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\DocxInspector;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

final readonly class ConvertWordToPdf
{
    public function __construct(
        private ToolOperationManager $operations,
        private DocxInspector $docx,
        private WordToPdfConverter $converter,
        private PdfProcessor $pdfs,
        private PdfTextAnalyzer $text,
    ) {}

    public function handle(string $operationId, string $capability): array
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        $disk = Storage::disk('tools');

        try {
            $source = $disk->path($operation->documentInputPath(1));
            $sourceInspection = $this->docx->inspect($source);
            if ($sourceInspection->characterCount !== (int) ($metadata['word_to_pdf_inspection']['characters'] ?? -1)) {
                throw new PdfProcessingException('The inspected Word document could not be verified.');
            }

            $candidateRelative = $operation->outputPath('converted-candidate.pdf');
            $candidate = $disk->path($candidateRelative);
            $profile = $disk->path($operation->workPath('libreoffice-profile'));
            $duration = $this->converter->convert($source, $candidate, $profile);
            $size = is_file($candidate) ? (int) filesize($candidate) : 0;
            if ($size < 1 || $size > config('documents.word_to_pdf.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('The converted PDF exceeds the output size limit.');
            }

            $inspection = $this->pdfs->inspect($candidate);
            if (! $inspection->valid || $inspection->encrypted || ! $inspection->pageCount) {
                throw new PdfProcessingException('The converted PDF could not be verified.');
            }
            if ($sourceInspection->characterCount >= config('documents.word_to_pdf.min_output_characters')) {
                $analysis = $this->text->analyze($candidate, $inspection->pageCount);
                if ($analysis['total_characters'] < config('documents.word_to_pdf.min_output_characters')) {
                    throw new PdfProcessingException('The converted PDF does not contain enough searchable text.');
                }
            }

            $finalRelative = $operation->outputPath('converted.pdf');
            $disk->move($candidateRelative, $finalRelative);
            $token = $this->operations->completeOutputs($operation, ['result-1' => [
                'path' => 'converted.pdf', 'name' => 'converted.pdf', 'type' => 'application/pdf',
                'size' => $size, 'pageCount' => $inspection->pageCount,
            ]]);

            return [
                'success' => true,
                'downloadUrl' => route('tools.download.output', [$operation->id, $token, 'result-1']),
                'filename' => 'converted.pdf',
                'fileSize' => $size,
                'pageCount' => $inspection->pageCount,
                'durationMilliseconds' => $duration,
                'expiresAt' => (string) $metadata['expires_at'],
            ];
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('Word to PDF conversion failed.', ['tool' => 'word_to_pdf', 'operation_id' => $operation->id, 'failure' => $exception::class]);
            throw $exception;
        }
    }
}
