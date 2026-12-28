<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PageCountMismatchException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Pdf\PdfPageSelection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

final readonly class RotatePdf
{
    public function __construct(private ToolOperationManager $operations, private PdfProcessor $processor, private PdfOutputValidator $validator) {}

    /** @param array<string|int, string>|null $rotations */
    public function handle(string $operationId, string $capability, string $scope, string $rotation, ?string $selection, ?array $rotations = null, ?string $outputName = null): RotatePdfResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $pageCount = (int) ($metadata['page_count'] ?? 0);
        $normalizedRotations = $rotations !== null && $rotations !== []
            ? $this->normalizeRotations($rotations, $pageCount)
            : null;
        $pages = $normalizedRotations === null ? $this->pages($scope, $selection, $pageCount) : null;
        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        $disk = Storage::disk('tools');
        $temporary = [];

        try {
            $source = $disk->path($operation->inputPath(1));
            $effectiveScope = $scope;
            $effectiveRotation = $rotation;
            $rotatedCount = count($pages ?? range(1, $pageCount));

            if ($normalizedRotations !== null) {
                $groups = [];
                foreach ($normalizedRotations as $page => $pageRotation) {
                    $groups[$pageRotation][] = $page;
                }
                $effectiveRotation = count($groups) === 1 ? (string) array_key_first($groups) : 'mixed';
                $effectiveScope = 'selected';
                $rotatedCount = count($normalizedRotations);
                $currentSource = $source;
                $groupList = array_values($groups);
                $groupRotations = array_keys($groups);
                foreach ($groupRotations as $index => $groupRotation) {
                    $isLast = $index === count($groupRotations) - 1;
                    $stepName = $isLast ? 'result.pdf' : 'rotate-step-'.($index + 1).'.pdf';
                    $this->processor->rotatePages($currentSource, (string) $groupRotation, $groupList[$index], $disk->path($operation->outputPath($stepName)));
                    if (! $isLast) {
                        $temporary[] = $stepName;
                        $currentSource = $disk->path($operation->outputPath($stepName));
                    }
                }
            } else {
                $this->processor->rotatePages($source, $rotation, $pages, $disk->path($operation->outputPath('result.pdf')));
            }

            $inspection = $this->validator->validate($operation, 'result.pdf');
            if ($inspection->pageCount !== $pageCount || $inspection->encrypted) {
                throw new PageCountMismatchException;
            }
            foreach ($temporary as $temp) {
                $disk->delete($operation->outputPath($temp));
            }

            $downloadName = $this->operations->outputFileName($outputName, $this->operations->sourceNameFromMetadata($metadata), 'pdf');
            $token = $this->operations->complete($operation, $downloadName);
            $metadata = $this->operations->metadata($operation);

            return new RotatePdfResult(
                true,
                route('tools.download', [$operation->id, $token]),
                $downloadName,
                $disk->size($operation->outputPath()),
                $inspection->pageCount,
                $effectiveRotation,
                $effectiveScope,
                $rotatedCount,
                (string) $metadata['expires_at'],
            );
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF rotation failed.', ['tool' => 'pdf_rotate', 'operation_id' => $operation->id, 'scope' => $scope, 'rotation' => $rotation, 'failure_category' => $exception::class]);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't rotate this PDF. Please try again.", previous: $exception);
        }
    }

    /** @param array<string|int, string> $rotations @return array<int, string> */
    private function normalizeRotations(array $rotations, int $pageCount): array
    {
        $allowed = ['clockwise', 'counterclockwise', 'half-turn'];
        $normalized = [];
        foreach ($rotations as $page => $rotation) {
            if (! is_int($page) && ! ctype_digit((string) $page)) {
                throw new PdfProcessingException('A valid page rotation map is required.');
            }
            $pageNumber = (int) $page;
            if ($pageNumber < 1 || $pageNumber > $pageCount) {
                throw new PdfProcessingException('A valid page rotation map is required.');
            }
            if (! is_string($rotation) || ! in_array($rotation, $allowed, true)) {
                throw new PdfProcessingException('A valid rotation is required.');
            }
            $normalized[$pageNumber] = $rotation;
        }
        if ($normalized === []) {
            throw new PdfProcessingException('A valid page rotation map is required.');
        }
        ksort($normalized);

        return $normalized;
    }

    /** @return list<int>|null */
    private function pages(string $scope, ?string $selection, int $pageCount): ?array
    {
        if ($scope === 'all') {
            return null;
        }
        if ($scope !== 'selected') {
            throw new PdfProcessingException('A valid page scope is required.');
        }

        try {
            return PdfPageSelection::parse($selection ?? '', $pageCount)->pages;
        } catch (\InvalidArgumentException $exception) {
            throw new PdfProcessingException($exception->getMessage(), previous: $exception);
        }
    }
}
