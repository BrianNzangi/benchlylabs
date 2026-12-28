<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\WordToPdfConverter;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\DocxInspector;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperation;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;
use ZipArchive;

final readonly class ConvertWordToPdf
{
    public function __construct(
        private ToolOperationManager $operations,
        private DocxInspector $docx,
        private WordToPdfConverter $converter,
        private PdfProcessor $pdfs,
        private PdfTextAnalyzer $text,
    ) {}

    public function handle(string $operationId, string $capability, ?string $outputName = null): array
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $files = $this->inspectedFiles($metadata);
        if ($files === [] || count($files) > config('documents.word_to_pdf.max_files')) {
            throw new PdfProcessingException('The Word document inspection result is unavailable.');
        }
        $requestedBase = $this->requestedBaseName($outputName ?? $this->operations->sourceNameFromMetadata($metadata));
        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        $disk = Storage::disk('tools');
        $multiple = count($files) > 1;
        $usedNames = [];
        $totalSize = 0;
        $totalPages = 0;
        $totalDuration = 0;

        try {
            $outputs = [];
            foreach ($files as $index => $file) {
                $position = (int) ($file['position'] ?? $index + 1);
                $source = $disk->path($operation->documentInputPath($position));
                $sourceInspection = $this->docx->inspect($source);
                if ($sourceInspection->characterCount !== (int) ($file['characterCount'] ?? -1)) {
                    throw new PdfProcessingException('The inspected Word document could not be verified.');
                }

                $candidateRelative = $operation->outputPath("converted-candidate-{$position}.pdf");
                $candidate = $disk->path($candidateRelative);
                $profile = $disk->path($operation->workPath("libreoffice-profile-{$position}"));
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

                $finalName = $this->outputName((string) ($file['name'] ?? 'document.docx'), $position, $multiple, $usedNames, $requestedBase);
                $finalRelative = $operation->outputPath($finalName);
                $disk->move($candidateRelative, $finalRelative);
                $outputs['result-'.$position] = [
                    'path' => $finalName,
                    'name' => $finalName,
                    'type' => 'application/pdf',
                    'size' => $size,
                    'pageCount' => $inspection->pageCount,
                ];
                $totalSize += $size;
                $totalPages += $inspection->pageCount;
                $totalDuration += $duration;
            }

            $downloadAllUrl = null;
            if (count($outputs) > 1) {
                $zipName = $requestedBase !== null ? $requestedBase.'.zip' : 'converted-pdf-files.zip';
                $outputs = ['all' => $this->createZip($operation, $outputs, $zipName), ...$outputs];
            }

            $token = $this->operations->completeOutputs($operation, $outputs);
            $resultFiles = [];
            foreach ($outputs as $id => $output) {
                if ($id === 'all') {
                    continue;
                }
                $resultFiles[] = [
                    'id' => $id,
                    'filename' => $output['name'],
                    'fileSize' => $output['size'],
                    'pageCount' => (int) $output['pageCount'],
                    'downloadUrl' => route('tools.download.output', [$operation->id, $token, $id]),
                ];
            }
            if (isset($outputs['all'])) {
                $downloadAllUrl = route('tools.download.output', [$operation->id, $token, 'all']);
            }
            $single = count($resultFiles) === 1;

            return [
                'success' => true,
                'downloadUrl' => $single ? $resultFiles[0]['downloadUrl'] : null,
                'filename' => $single ? $resultFiles[0]['filename'] : null,
                'fileSize' => $single ? $resultFiles[0]['fileSize'] : $totalSize,
                'totalSize' => $totalSize,
                'files' => $resultFiles,
                'downloadAllUrl' => $downloadAllUrl,
                'pageCount' => $totalPages,
                'durationMilliseconds' => $totalDuration,
                'expiresAt' => (string) $metadata['expires_at'],
            ];
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('Word to PDF conversion failed.', ['tool' => 'word_to_pdf', 'operation_id' => $operation->id, 'file_count' => count($files), 'failure' => $exception::class]);
            throw $exception;
        }
    }

    /** @return list<array{id?:string,position?:int,name?:string,size?:int,characterCount?:int}> */
    private function inspectedFiles(array $metadata): array
    {
        $stored = $metadata['word_to_pdf_files'] ?? null;
        if (is_array($stored) && $stored !== []) {
            return array_values($stored);
        }
        $inspection = $metadata['word_to_pdf_inspection'] ?? null;
        if (! is_array($inspection) || ! isset($inspection['characters'])) {
            return [];
        }

        return [[
            'id' => 'file-1',
            'position' => 1,
            'name' => (string) ($metadata['source_name'] ?? 'document.docx'),
            'size' => (int) ($metadata['source_size'] ?? 0),
            'characterCount' => (int) $inspection['characters'],
            'mediaCount' => (int) ($inspection['media_count'] ?? 0),
            'hasTables' => (bool) ($inspection['has_tables'] ?? false),
            'hasImages' => (bool) ($inspection['has_images'] ?? false),
            'hasHeadersOrFooters' => (bool) ($inspection['has_headers_or_footers'] ?? false),
        ]];
    }

    private function requestedBaseName(?string $outputName): ?string
    {
        if ($outputName === null || trim($outputName) === '') {
            return null;
        }
        $base = Str::slug(pathinfo(str_replace(['\\', '/'], '', $outputName), PATHINFO_FILENAME));

        return $base !== '' ? Str::limit($base, 100, '') : 'converted';
    }

    /** @param array<string, int> $used */
    private function outputName(string $originalName, int $position, bool $multiple, array &$used, ?string $requestedBase = null): string
    {
        if (! $multiple) {
            return ($requestedBase ?? Str::slug(pathinfo($originalName, PATHINFO_FILENAME)) ?: 'document').'.pdf';
        }
        if ($requestedBase !== null) {
            $base = $requestedBase;
            $name = $base.'-'.$position.'.pdf';
        } else {
            $base = Str::slug(pathinfo(basename($originalName), PATHINFO_FILENAME));
            $base = $base !== '' ? $base : 'document-'.$position;
            $name = $base.'.pdf';
        }
        $suffix = 2;
        while (isset($used[$name])) {
            $name = $base.'-'.$suffix.'.pdf';
            $suffix++;
        }
        $used[$name] = 1;

        return $name;
    }

    /** @param array<string, array{path: string, name: string, type: string, size: int, pageCount: int|null}> $outputs @return array{path: string, name: string, type: string, size: int, pageCount: null} */
    private function createZip(ToolOperation $operation, array $outputs, string $zipName): array
    {
        $zipPath = Storage::disk('tools')->path($operation->outputPath($zipName));
        $zip = new ZipArchive;
        if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new PdfProcessingException("We couldn't package the converted PDFs.");
        }
        foreach ($outputs as $output) {
            $zip->addFile(Storage::disk('tools')->path($operation->outputPath($output['path'])), $output['name']);
        }
        $zip->close();
        $check = new ZipArchive;
        if ($check->open($zipPath) !== true || $check->numFiles !== count($outputs)) {
            throw new PdfProcessingException("We couldn't verify the converted PDF archive.");
        }
        $check->close();

        return ['path' => $zipName, 'name' => $zipName, 'type' => 'application/zip', 'size' => filesize($zipPath), 'pageCount' => null];
    }
}
