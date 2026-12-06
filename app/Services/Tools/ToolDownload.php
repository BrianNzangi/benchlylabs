<?php

namespace App\Services\Tools;

use App\Models\AnalyticsEvent;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

final readonly class ToolDownload
{
    public function __construct(private ToolOperationManager $operations) {}

    public function response(string $operationId, string $token, ?string $outputId = null): StreamedResponse
    {
        $operation = new ToolOperation($operationId);
        $metadata = $this->operations->metadata($operation);
        $expectedHash = $metadata['download_token_hash'] ?? null;
        $expiresAt = isset($metadata['expires_at']) ? Carbon::parse($metadata['expires_at']) : null;

        abort_unless(
            ($metadata['status'] ?? null) === 'completed'
            && is_string($expectedHash)
            && hash_equals($expectedHash, hash('sha256', $token))
            && $expiresAt?->isFuture(),
            404,
        );

        if ($outputId !== null) {
            abort_unless(preg_match('/\A(?:all|result-[1-9][0-9]*)\z/', $outputId), 404);
            $output = $metadata['outputs'][$outputId] ?? null;
            abort_unless(is_array($output) && isset($output['path'], $output['name'], $output['type']), 404);
            $path = $operation->outputPath((string) $output['path']);
            $downloadName = (string) $output['name'];
            $contentType = (string) $output['type'];
        } else {
            $path = $operation->outputPath();
            $downloadName = is_string($metadata['download_name'] ?? null) ? $metadata['download_name'] : 'result.pdf';
            $contentType = 'application/pdf';
        }
        abort_unless(Storage::disk('tools')->exists($path), 404);

        $eventId = $metadata['analytics_event_id'] ?? null;
        if (is_int($eventId)) {
            try {
                AnalyticsEvent::query()->whereKey($eventId)->whereNull('downloaded_at')->update(['downloaded_at' => now()]);
            } catch (Throwable) {
                // Download authorization and delivery must not depend on analytics availability.
            }
        }

        return Storage::disk('tools')->download(
            $path,
            $downloadName,
            [
                'Content-Type' => $contentType,
                'X-Content-Type-Options' => 'nosniff',
                'Referrer-Policy' => 'no-referrer',
                'Cache-Control' => 'private, no-store',
                'Pragma' => 'no-cache',
            ],
        );
    }
}
