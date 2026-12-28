<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\PdfPageNumberer;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfPageSelection;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use InvalidArgumentException;
use Throwable;

final readonly class AddPdfPageNumbers
{
    public function __construct(
        private ToolOperationManager $operations,
        private PdfProcessor $processor,
        private PdfPageNumberer $numberer,
        private PdfTextAnalyzer $text,
    ) {}

    public function handle(string $operationId, string $capability, string $scope, ?string $selection, int $startingNumber, string $format, string $position, int $fontSize, ?string $outputName = null): AddPdfPageNumbersResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $pageCount = (int) ($metadata['page_count'] ?? 0);
        $pages = $this->pages($scope, $selection, $pageCount);
        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        $disk = Storage::disk('tools');

        try {
            $source = $disk->path($operation->inputPath(1));
            $sourceInspection = $this->processor->inspect($source);
            if (! $sourceInspection->valid || $sourceInspection->encrypted || $sourceInspection->pageCount !== $pageCount) {
                throw new PdfProcessingException('The source PDF could not be verified for page numbering.');
            }

            $candidateRelative = $operation->outputPath('numbered-candidate.pdf');
            $candidate = $disk->path($candidateRelative);
            $conversion = $this->numberer->apply($source, $candidate, $pages, $startingNumber, $format, $position, $fontSize);
            $size = is_file($candidate) ? (int) filesize($candidate) : 0;
            if ($size < 1 || $size > config('pdf.page_numbers.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('The numbered PDF exceeds the output size limit.');
            }

            $inspection = $this->processor->inspect($candidate);
            if (! $inspection->valid || $inspection->encrypted || $inspection->pageCount !== $pageCount || $conversion->pageCount !== $pageCount || $conversion->numberedPageCount !== count($pages)) {
                throw new PdfProcessingException('The numbered PDF could not be verified.');
            }

            foreach ($conversion->placements as $placement) {
                $page = (int) ($placement['page'] ?? 0);
                $label = (string) ($placement['text'] ?? '');
                if ($page < 1 || $label === '' || ! str_contains($this->text->extractPage($candidate, $page), $label)) {
                    throw new PdfProcessingException('A page number could not be verified in the numbered PDF.');
                }
            }

            $downloadName = $this->operations->outputFileName($outputName, $this->operations->sourceNameFromMetadata($metadata), 'pdf');
            $finalRelative = $operation->outputPath($downloadName);
            $disk->move($candidateRelative, $finalRelative);
            $token = $this->operations->completeOutputs($operation, ['result-1' => [
                'path' => $downloadName, 'name' => $downloadName, 'type' => 'application/pdf',
                'size' => $size, 'pageCount' => $pageCount,
            ]]);

            return new AddPdfPageNumbersResult(true, route('tools.download.output', [$operation->id, $token, 'result-1']), $downloadName, $size, $pageCount, count($pages), $position, $format, $startingNumber, $fontSize, $conversion->durationMilliseconds, (string) $metadata['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF page numbering failed.', ['tool' => 'pdf_page_numbers', 'operation_id' => $operation->id, 'page_count' => $pageCount, 'numbered_page_count' => count($pages), 'position' => $position, 'format' => $format, 'failure_category' => $exception::class]);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't add page numbers to this PDF. Please try again.", previous: $exception);
        }
    }

    /** @return list<int> */
    private function pages(string $scope, ?string $selection, int $pageCount): array
    {
        if ($scope === 'all') {
            return range(1, $pageCount);
        }
        if ($scope !== 'selected') {
            throw new PdfProcessingException('A valid page scope is required.');
        }
        try {
            return PdfPageSelection::parse($selection ?? '', $pageCount)->pages;
        } catch (InvalidArgumentException $exception) {
            throw new PdfProcessingException($exception->getMessage(), previous: $exception);
        }
    }
}
