<?php

namespace App\Services\Tools;

use App\Models\AnalyticsEvent;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Support\Tools\Tool;
use App\Support\Tools\ToolRegistry;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use InvalidArgumentException;
use RuntimeException;
use Throwable;

final class ToolOperationManager
{
    public function create(?string $toolKey = null, bool $processingStarted = false): ToolOperation
    {
        $operation = new ToolOperation((string) Str::uuid());
        $disk = Storage::disk('tools');
        $disk->makeDirectory($operation->rootPath().DIRECTORY_SEPARATOR.'input');
        $disk->makeDirectory($operation->rootPath().DIRECTORY_SEPARATOR.'output');
        $disk->makeDirectory($operation->rootPath().DIRECTORY_SEPARATOR.'work');
        $disk->put($operation->processingMarkerPath(), now()->toIso8601String());
        $metadata = [
            'created_at' => now()->toIso8601String(),
            'expires_at' => now()->addMinutes(config('tools.temporary_file_ttl_minutes'))->toIso8601String(),
            'status' => 'processing',
        ];

        if ($toolKey !== null) {
            $tool = app(ToolRegistry::class)->find($toolKey);
            if ($tool === null || $tool->processing !== 'server') {
                throw new InvalidArgumentException('Invalid server tool identifier.');
            }

            $metadata['tool_key'] = $tool->id;
            if ($processingStarted) {
                $event = $this->startAnalytics($tool);
                if ($event !== null) {
                    $metadata['analytics_event_id'] = $event->getKey();
                    $metadata['started_at'] = $event->started_at->toIso8601String();
                }
            }
        }

        $this->writeMetadata($operation, $metadata);

        return $operation;
    }

    public function storeInput(ToolOperation $operation, UploadedFile $file, int $position): string
    {
        $stream = fopen($file->getRealPath(), 'rb');
        if ($stream === false) {
            throw new RuntimeException('The uploaded file could not be read.');
        }

        try {
            Storage::disk('tools')->put($operation->inputPath($position), $stream);
        } finally {
            fclose($stream);
        }

        return Storage::disk('tools')->path($operation->inputPath($position));
    }

    public function storeImageInput(ToolOperation $operation, UploadedFile $file, int $position): string
    {
        $stream = fopen($file->getRealPath(), 'rb');
        if ($stream === false) {
            throw new RuntimeException('The uploaded image could not be read.');
        }

        try {
            Storage::disk('tools')->put($operation->imageInputPath($position), $stream);
        } finally {
            fclose($stream);
        }

        return Storage::disk('tools')->path($operation->imageInputPath($position));
    }

    public function storeCompressedImageInput(ToolOperation $operation, UploadedFile $file, string $extension): string
    {
        $stream = fopen($file->getRealPath(), 'rb');
        if ($stream === false) {
            throw new RuntimeException('The uploaded image could not be read.');
        }

        try {
            Storage::disk('tools')->put($operation->compressedImageInputPath($extension), $stream);
        } finally {
            fclose($stream);
        }

        return Storage::disk('tools')->path($operation->compressedImageInputPath($extension));
    }

    public function storeDocumentInput(ToolOperation $operation, UploadedFile $file, int $position): string
    {
        $stream = fopen($file->getRealPath(), 'rb');
        if ($stream === false) {
            throw new RuntimeException('The uploaded document could not be read.');
        }

        try {
            Storage::disk('tools')->put($operation->documentInputPath($position), $stream);
        } finally {
            fclose($stream);
        }

        return Storage::disk('tools')->path($operation->documentInputPath($position));
    }

    public function storeAssetInput(ToolOperation $operation, UploadedFile $file, int $position, string $extension): string
    {
        $stream = fopen($file->getRealPath(), 'rb');
        if ($stream === false) {
            throw new RuntimeException('The uploaded image could not be read.');
        }

        try {
            Storage::disk('tools')->put($operation->assetInputPath($position, $extension), $stream);
        } finally {
            fclose($stream);
        }

        return Storage::disk('tools')->path($operation->assetInputPath($position, $extension));
    }

    public function complete(ToolOperation $operation, string $downloadName = 'result.pdf'): string
    {
        $token = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'completed';
        $metadata['completed_at'] = now()->toIso8601String();
        $metadata['download_token_hash'] = hash('sha256', $token);
        $metadata['download_name'] = $this->safeDownloadName($downloadName);
        $this->writeMetadata($operation, $metadata);
        $this->finishAnalytics($metadata, 'succeeded');
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return $token;
    }

    /** @return array{operation: ToolOperation, capability: string, expires_at: string} */
    public function markInspected(ToolOperation $operation, string $displayName, int $fileSize, int $pageCount): array
    {
        $capability = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'inspected';
        $metadata['source_name'] = Str::limit(basename(str_replace(['\\', '/'], '', $displayName)), 150, '');
        $metadata['source_size'] = $fileSize;
        $metadata['page_count'] = $pageCount;
        $metadata['processing_capability_hash'] = hash('sha256', $capability);
        $this->writeMetadata($operation, $metadata);
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return ['operation' => $operation, 'capability' => $capability, 'expires_at' => (string) $metadata['expires_at']];
    }

    /**
     * @param  list<array{id: string, position: int, name: string, size: int, width: int, height: int, orientation: int, channels: int}>  $items
     * @return array{operation: ToolOperation, capability: string, expires_at: string}
     */
    public function markImagesInspected(ToolOperation $operation, array $items): array
    {
        $capability = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'inspected';
        $metadata['images'] = $items;
        $metadata['processing_capability_hash'] = hash('sha256', $capability);
        $this->writeMetadata($operation, $metadata);
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return ['operation' => $operation, 'capability' => $capability, 'expires_at' => (string) $metadata['expires_at']];
    }

    /** @param array{format:string,mime:string,width:int,height:int,pixels:int,file_size:int,has_alpha:bool,orientation:int,extension:string} $inspection */
    public function markImageCompressionInspected(ToolOperation $operation, string $displayName, array $inspection): array
    {
        $capability = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'inspected';
        $metadata['source_name'] = Str::limit(basename(str_replace(['\\', '/'], '', $displayName)), 150, '');
        $metadata['image_compression'] = $inspection;
        $metadata['processing_capability_hash'] = hash('sha256', $capability);
        $this->writeMetadata($operation, $metadata);
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return ['operation' => $operation, 'capability' => $capability, 'expires_at' => (string) $metadata['expires_at']];
    }

    /** @param array{format:string,mime:string,width:int,height:int,pixels:int,file_size:int,has_alpha:bool,orientation:int,extension:string} $inspection */
    public function markImageResizeInspected(ToolOperation $operation, string $displayName, array $inspection): array
    {
        $capability = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'inspected';
        $metadata['source_name'] = Str::limit(basename(str_replace(['\\', '/'], '', $displayName)), 150, '');
        $metadata['image_resize'] = $inspection;
        $metadata['processing_capability_hash'] = hash('sha256', $capability);
        $this->writeMetadata($operation, $metadata);
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return ['operation' => $operation, 'capability' => $capability, 'expires_at' => (string) $metadata['expires_at']];
    }

    /** @param array{format:string,mime:string,width:int,height:int,pixels:int,file_size:int,has_alpha:bool,orientation:int,extension:string} $inspection */
    public function markImageConversionInspected(ToolOperation $operation, string $displayName, array $inspection): array
    {
        $capability = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'inspected';
        $metadata['source_name'] = Str::limit(basename(str_replace(['\\', '/'], '', $displayName)), 150, '');
        $metadata['image_conversion'] = $inspection;
        $metadata['processing_capability_hash'] = hash('sha256', $capability);
        $this->writeMetadata($operation, $metadata);
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return ['operation' => $operation, 'capability' => $capability, 'expires_at' => (string) $metadata['expires_at']];
    }

    /** @param array{format:string,mime:string,width:int,height:int,pixels:int,file_size:int,has_alpha:bool,orientation:int,extension:string} $inspection */
    public function markImageCropInspected(ToolOperation $operation, string $displayName, array $inspection): array
    {
        $capability = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'inspected';
        $metadata['source_name'] = Str::limit(basename(str_replace(['\\', '/'], '', $displayName)), 150, '');
        $metadata['image_crop'] = $inspection;
        $metadata['processing_capability_hash'] = hash('sha256', $capability);
        $this->writeMetadata($operation, $metadata);
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return ['operation' => $operation, 'capability' => $capability, 'expires_at' => (string) $metadata['expires_at']];
    }

    /** @param array{status:string,pages_needing_ocr:int,text_pages:int,total_characters:int} $analysis */
    /** @param array{status:string,pages_needing_ocr:int,text_pages:int,total_characters:int,needs_ocr_pages?:list<int>} $analysis */
    public function markOcrInspected(ToolOperation $operation, string $displayName, int $fileSize, int $pageCount, array $analysis): array
    {
        $state = $this->markInspected($operation, $displayName, $fileSize, $pageCount);
        $metadata = $this->metadata($operation);
        $metadata['ocr_analysis'] = $analysis;
        $this->writeMetadata($operation, $metadata);

        return $state;
    }

    /** @param array{status:string,pages_needing_ocr:int,text_pages:int,total_characters:int} $analysis @param list<array{id:string,position:int,name:string,size:int,pageCount:int,documentType:string,ocrRequired:bool,pagesNeedingOcr:int}>|null $files */
    public function markPdfToWordInspected(ToolOperation $operation, string $displayName, int $fileSize, int $pageCount, array $analysis, ?array $files = null): array
    {
        $state = $this->markInspected($operation, $displayName, $fileSize, $pageCount);
        $metadata = $this->metadata($operation);
        $metadata['pdf_to_word_analysis'] = $analysis;
        $metadata['document_type'] = $analysis['status'] === 'searchable' ? 'native' : $analysis['status'];
        if ($files !== null) {
            $metadata['pdf_to_word_files'] = $files;
            $types = array_column($files, 'documentType');
            $uniqueTypes = array_values(array_unique($types));
            $metadata['document_type'] = count($uniqueTypes) === 1 ? $uniqueTypes[0] : 'mixed';
        }
        $this->writeMetadata($operation, $metadata);

        return $state;
    }

    /**
     * @param  array{entries:int,expanded_bytes:int,characters:int,media_count:int,media_bytes:int,has_tables:bool,has_images:bool,has_headers_or_footers:bool}  $inspection
     * @return array{operation: ToolOperation, capability: string, expires_at: string}
     */
    /** @param array<string, mixed> $inspection @param list<array{id:string,position:int,name:string,size:int,characterCount:int,mediaCount:int,hasTables:bool,hasImages:bool,hasHeadersOrFooters:bool}>|null $files */
    public function markWordToPdfInspected(ToolOperation $operation, string $displayName, int $fileSize, array $inspection, ?array $files = null): array
    {
        $capability = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'inspected';
        $metadata['source_name'] = Str::limit(basename(str_replace(['\\', '/'], '', $displayName)), 150, '');
        $metadata['source_size'] = $fileSize;
        $metadata['word_to_pdf_inspection'] = $inspection;
        if ($files !== null) {
            $metadata['word_to_pdf_files'] = $files;
        }
        $metadata['processing_capability_hash'] = hash('sha256', $capability);
        $this->writeMetadata($operation, $metadata);
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return ['operation' => $operation, 'capability' => $capability, 'expires_at' => (string) $metadata['expires_at']];
    }

    public function authorizeProcessing(string $operationId, string $capability, bool $markProcessing = true): ToolOperation
    {
        $operation = new ToolOperation($operationId);
        $metadata = $this->metadata($operation);
        $hash = $metadata['processing_capability_hash'] ?? null;
        $expiresAt = isset($metadata['expires_at']) ? Carbon::parse($metadata['expires_at']) : null;

        if (($metadata['status'] ?? null) !== 'inspected' || ! is_string($hash) || ! hash_equals($hash, hash('sha256', $capability)) || ! $expiresAt?->isFuture()) {
            throw new PdfProcessingException('This processing session is invalid or has expired.');
        }

        if ($markProcessing) {
            $metadata['status'] = 'processing';
            $metadata['started_at'] = now()->toIso8601String();
            if (isset($metadata['tool_key'])) {
                $tool = app(ToolRegistry::class)->find((string) $metadata['tool_key']);
                if ($tool !== null && $tool->processing === 'server') {
                    $event = $this->startAnalytics($tool);
                    if ($event !== null) {
                        $metadata['analytics_event_id'] = $event->getKey();
                    }
                }
            }
            unset($metadata['processing_capability_hash']);
            $this->writeMetadata($operation, $metadata);
            Storage::disk('tools')->put($operation->processingMarkerPath(), now()->toIso8601String());
        }

        return $operation;
    }

    public function markRetryAvailable(ToolOperation $operation, string $attemptedLevel): string
    {
        $capability = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'inspected';
        $metadata['compression_attempts'] = [...($metadata['compression_attempts'] ?? []), $attemptedLevel];
        $metadata['processing_capability_hash'] = hash('sha256', $capability);
        $this->writeMetadata($operation, $metadata);
        $this->finishAnalytics($metadata, 'succeeded');
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return $capability;
    }

    /** @param array<string, array{path: string, name: string, type: string, size: int, pageCount: int|null}> $outputs */
    public function completeOutputs(ToolOperation $operation, array $outputs): string
    {
        $token = Str::random(64);
        $metadata = $this->metadata($operation);
        $metadata['status'] = 'completed';
        $metadata['completed_at'] = now()->toIso8601String();
        $metadata['download_token_hash'] = hash('sha256', $token);
        $metadata['outputs'] = $outputs;
        $this->writeMetadata($operation, $metadata);
        $this->finishAnalytics($metadata, 'succeeded');
        Storage::disk('tools')->delete($operation->processingMarkerPath());

        return $token;
    }

    public function fail(ToolOperation $operation): void
    {
        $this->finishAnalytics($this->metadata($operation), 'failed');
        Storage::disk('tools')->deleteDirectory($operation->rootPath());
    }

    /** @return array<string, mixed> */
    public function metadata(ToolOperation $operation): array
    {
        $disk = Storage::disk('tools');
        if (! $disk->exists($operation->metadataPath())) {
            return [];
        }

        return $disk->json($operation->metadataPath()) ?? [];
    }

    /** @param array<string, mixed> $metadata */
    private function writeMetadata(ToolOperation $operation, array $metadata): void
    {
        Storage::disk('tools')->put($operation->metadataPath(), json_encode($metadata, JSON_THROW_ON_ERROR));
    }

    public function safeDownloadName(string $name): string
    {
        return $this->safeOutputFileName($name, 'pdf');
    }

    public function safeOutputFileName(?string $name, string $extension): string
    {
        $extension = strtolower(ltrim($extension, '.'));
        if (! in_array($extension, ['pdf', 'doc', 'docx', 'jpg', 'zip'], true)) {
            throw new InvalidArgumentException('Unsupported output file extension.');
        }

        $raw = str_replace(["\r", "\n", '\\', '/'], '', (string) $name);
        $base = pathinfo($raw, PATHINFO_FILENAME);
        $base = Str::slug($base ?: 'result');

        return Str::limit($base, 100, '').'.'.$extension;
    }

    public function outputFileName(?string $requested, ?string $sourceName, string $extension, string $fallback = 'document'): string
    {
        $requested = $requested !== null ? trim($requested) : '';
        $source = $sourceName !== null ? trim($sourceName) : '';

        return $this->safeOutputFileName($requested !== '' ? $requested : ($source !== '' ? $source : $fallback), $extension);
    }

    public function sourceNameFromMetadata(array $metadata): string
    {
        $source = $metadata['source_name'] ?? null;
        if (is_string($source) && $source !== '') {
            return $source;
        }
        foreach (['images', 'pdf_to_word_files', 'word_to_pdf_files'] as $key) {
            $first = $metadata[$key][0]['name'] ?? null;
            if (is_string($first) && $first !== '') {
                return $first;
            }
        }

        return 'document';
    }

    /** @param array<string, mixed> $metadata */
    private function finishAnalytics(array $metadata, string $outcome): void
    {
        $eventId = $metadata['analytics_event_id'] ?? null;
        if (! is_int($eventId)) {
            return;
        }

        try {
            $event = AnalyticsEvent::query()->find($eventId);
            if ($event === null || $event->outcome !== 'processing') {
                return;
            }

            $completedAt = now();
            $event->update([
                'outcome' => $outcome,
                'completed_at' => $completedAt,
                'duration_ms' => min(4_294_967_295, max(0, $event->started_at->diffInMilliseconds($completedAt))),
            ]);
        } catch (Throwable) {
            // Analytics must never make a tool operation unavailable.
        }
    }

    private function startAnalytics(Tool $tool): ?AnalyticsEvent
    {
        try {
            return AnalyticsEvent::query()->create([
                'event_type' => 'server_operation',
                'tool_key' => $tool->id,
                'category_key' => $tool->category->value,
                'outcome' => 'processing',
                'started_at' => now(),
            ]);
        } catch (Throwable) {
            return null;
        }
    }
}
