<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\DocxInspection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Throwable;

final readonly class InspectWordForPdf
{
    public function __construct(private ToolOperationManager $operations) {}

    /** @param list<UploadedFile> $files @param list<DocxInspection> $inspections */
    public function handle(array $files, array $inspections): array
    {
        $maxFiles = config('documents.word_to_pdf.max_files');
        if ($files === [] || count($files) !== count($inspections) || count($files) > $maxFiles) {
            throw new \InvalidArgumentException('A valid set of DOCX documents is required.');
        }

        $operation = $this->operations->create('word-to-pdf');
        try {
            $storedFiles = [];
            foreach ($files as $index => $file) {
                $position = $index + 1;
                $inspection = $inspections[$index];
                $this->operations->storeDocumentInput($operation, $file, $position);
                $storedFiles[] = [
                    'id' => 'file-'.$position,
                    'position' => $position,
                    'name' => basename($file->getClientOriginalName()),
                    'size' => (int) $file->getSize(),
                    'characterCount' => $inspection->characterCount,
                    'mediaCount' => $inspection->mediaCount,
                    'hasTables' => $inspection->hasTables,
                    'hasImages' => $inspection->hasImages,
                    'hasHeadersOrFooters' => $inspection->hasHeadersOrFooters,
                ];
            }

            $first = $storedFiles[0];
            $totalSize = array_sum(array_column($storedFiles, 'size'));
            $state = $this->operations->markWordToPdfInspected(
                $operation,
                $first['name'],
                $totalSize,
                $inspections[0]->toArray(),
                $storedFiles,
            );
            $safeFiles = array_map(static fn (array $file): array => [
                'id' => $file['id'],
                'name' => $file['name'],
                'fileSize' => $file['size'],
                'characterCount' => $file['characterCount'],
                'mediaCount' => $file['mediaCount'],
                'hasTables' => $file['hasTables'],
                'hasImages' => $file['hasImages'],
                'hasHeadersOrFooters' => $file['hasHeadersOrFooters'],
            ], $storedFiles);

            return [
                'operation' => $operation->id,
                'capability' => $state['capability'],
                'files' => $safeFiles,
                'filename' => $first['name'],
                'fileSize' => $first['size'],
                'totalSize' => $totalSize,
                'characterCount' => array_sum(array_column($storedFiles, 'characterCount')),
                'mediaCount' => array_sum(array_column($storedFiles, 'mediaCount')),
                'hasTables' => in_array(true, array_column($storedFiles, 'hasTables'), true),
                'hasImages' => in_array(true, array_column($storedFiles, 'hasImages'), true),
                'hasHeadersOrFooters' => in_array(true, array_column($storedFiles, 'hasHeadersOrFooters'), true),
                'expiresAt' => $state['expires_at'],
            ];
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            throw $exception;
        }
    }
}
