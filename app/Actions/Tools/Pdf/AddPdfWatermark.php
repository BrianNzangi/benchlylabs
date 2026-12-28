<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\PdfWatermarker;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfPageSelection;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use InvalidArgumentException;
use Throwable;

final readonly class AddPdfWatermark
{
    public function __construct(
        private ToolOperationManager $operations,
        private PdfProcessor $processor,
        private PdfWatermarker $watermarker,
        private PdfTextAnalyzer $textAnalyzer,
    ) {}

    public function handle(string $operationId, string $capability, string $scope, ?string $selection, string $text, string $position, int $rotation, int $fontSize, float $opacity, ?string $outputName = null): AddPdfWatermarkResult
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
                throw new PdfProcessingException('The source PDF could not be verified for watermarking.');
            }

            $candidateRelative = $operation->outputPath('watermarked-candidate.pdf');
            $candidate = $disk->path($candidateRelative);
            $conversion = $this->watermarker->apply($source, $candidate, $pages, $text, $position, $rotation, $fontSize, $opacity);
            $size = is_file($candidate) ? (int) filesize($candidate) : 0;
            if ($size < 1 || $size > config('pdf.watermark.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('The watermarked PDF exceeds the output size limit.');
            }

            $inspection = $this->processor->inspect($candidate);
            if (! $inspection->valid || $inspection->encrypted || $inspection->pageCount !== $pageCount || $conversion->pageCount !== $pageCount || $conversion->watermarkedPageCount !== count($pages)) {
                throw new PdfProcessingException('The watermarked PDF could not be verified.');
            }

            foreach ($conversion->placements as $placement) {
                $page = (int) ($placement['page'] ?? 0);
                if ($page < 1 || ! str_contains($this->textAnalyzer->extractPage($candidate, $page), $text)) {
                    throw new PdfProcessingException('A watermark could not be verified in the watermarked PDF.');
                }
            }

            $downloadName = $this->operations->outputFileName($outputName, $this->operations->sourceNameFromMetadata($metadata), 'pdf');
            $finalRelative = $operation->outputPath($downloadName);
            $disk->move($candidateRelative, $finalRelative);
            $token = $this->operations->completeOutputs($operation, ['result-1' => [
                'path' => $downloadName, 'name' => $downloadName, 'type' => 'application/pdf',
                'size' => $size, 'pageCount' => $pageCount,
            ]]);

            return new AddPdfWatermarkResult(true, route('tools.download.output', [$operation->id, $token, 'result-1']), $downloadName, $size, $pageCount, count($pages), $position, $rotation, $fontSize, $opacity, $conversion->durationMilliseconds, (string) $metadata['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF watermarking failed.', ['tool' => 'pdf_watermark', 'operation_id' => $operation->id, 'page_count' => $pageCount, 'watermarked_page_count' => count($pages), 'position' => $position, 'rotation' => $rotation, 'font_size' => $fontSize, 'opacity' => $opacity, 'failure_category' => $exception::class]);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't add the watermark to this PDF. Please try again.", previous: $exception);
        }
    }

    /** @return list<int> */
    private function pages(string $scope, ?string $selection, int $pageCount): array
    {
        if ($pageCount < 1) {
            throw new PdfProcessingException('The source PDF does not contain any pages.');
        }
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
