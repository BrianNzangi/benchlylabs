<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\PdfCompressor;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfCompressionOptions;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

final readonly class CompressPdf
{
    public function __construct(
        private ToolOperationManager $operations,
        private PdfProcessor $processor,
        private PdfCompressor $compressor,
    ) {}

    public function handle(string $operationId, string $capability, string $level): CompressPdfResult
    {
        $preset = config("pdf.compressor.presets.{$level}");
        if (! is_array($preset)) {
            throw new PdfProcessingException('Choose Balanced, Strong, or Maximum compression.');
        }

        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $attempts = $metadata['compression_attempts'] ?? [];
        if (in_array($level, $attempts, true) || ($attempts !== [] && array_search($level, ['balanced', 'strong', 'maximum'], true) <= array_search(end($attempts), ['balanced', 'strong', 'maximum'], true))) {
            throw new PdfProcessingException('Choose the suggested stronger compression level.');
        }
        $operation = $this->operations->authorizeProcessing($operationId, $capability);

        try {
            $disk = Storage::disk('tools');
            $source = $disk->path($operation->inputPath(1));
            $candidateRelative = $operation->outputPath('compressed-candidate.pdf');
            $candidate = $disk->path($candidateRelative);
            $disk->delete($candidateRelative);
            $sourceInspection = $this->processor->inspect($source);
            $pageCount = (int) ($metadata['page_count'] ?? 0);
            if (! $sourceInspection->valid || $sourceInspection->encrypted || $sourceInspection->pageCount !== $pageCount || $pageCount > config('pdf.compressor.max_pages')) {
                throw new PdfProcessingException('The source PDF could not be verified for compression.');
            }

            $engine = $this->compressor->compress($source, $candidate, new PdfCompressionOptions($level, (int) $preset['dpi'], (int) $preset['jpeg_quality']));
            $candidateInspection = $this->processor->inspect($candidate);
            $candidateSize = is_file($candidate) ? filesize($candidate) : 0;
            if (! $candidateInspection->valid || $candidateInspection->encrypted || $candidateInspection->pageCount !== $pageCount || $candidateSize < 1 || $candidateSize > config('pdf.compressor.max_output_size_mb') * 1024 * 1024) {
                throw new PdfProcessingException('The compressed PDF could not be verified.');
            }

            $sourceSize = filesize($source);
            $saved = max(0, $sourceSize - $candidateSize);
            $percent = $sourceSize > 0 ? round(($saved / $sourceSize) * 100, 2) : 0.0;
            $useful = $candidateSize < $sourceSize && $saved >= config('pdf.compressor.min_savings_bytes') && $percent >= config('pdf.compressor.min_savings_percent');
            if (! $useful) {
                $disk->delete($candidateRelative);
                $retry = ['balanced' => 'strong', 'strong' => 'maximum', 'maximum' => null][$level];
                $newCapability = $retry ? $this->operations->markRetryAvailable($operation, $level) : null;
                if (! $retry) {
                    $this->operations->fail($operation);
                }

                return new CompressPdfResult(false, true, null, $newCapability, $retry, $sourceSize, null, 0, 0.0, $pageCount, $level, $engine->durationMilliseconds, (string) $metadata['expires_at']);
            }

            $sourceName = basename(str_replace(["\r", "\n", '\\', '/'], '', (string) ($metadata['source_name'] ?? 'document.pdf')));
            $baseName = pathinfo($sourceName, PATHINFO_FILENAME) ?: 'document';
            $downloadName = Str::limit($baseName, 100, '').' - compressed.pdf';
            $finalRelative = $operation->outputPath('compressed.pdf');
            $disk->move($candidateRelative, $finalRelative);
            $token = $this->operations->completeOutputs($operation, ['result-1' => ['path' => 'compressed.pdf', 'name' => $downloadName, 'type' => 'application/pdf', 'size' => $candidateSize, 'pageCount' => $pageCount]]);

            return new CompressPdfResult(true, false, route('tools.download.output', [$operation->id, $token, 'result-1']), null, null, $sourceSize, $candidateSize, $saved, $percent, $pageCount, $level, $engine->durationMilliseconds, (string) $metadata['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF compression failed.', ['tool' => 'compress_pdf', 'operation_id' => $operation->id, 'compression_level' => $level, 'failure' => $exception::class]);
            throw $exception;
        }
    }
}
