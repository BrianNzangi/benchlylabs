<?php

namespace App\Actions\Tools\Pdf;

use App\Contracts\Pdf\DocxToDocConverter;
use App\Contracts\Pdf\PdfOcrProcessor;
use App\Contracts\Pdf\PdfToWordConverter;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\DocxValidator;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Tools\ToolOperation;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;
use ZipArchive;

final readonly class ConvertPdfToWord
{
    public function __construct(
        private ToolOperationManager $operations,
        private PdfProcessor $pdfs,
        private PdfOcrProcessor $ocr,
        private PdfToWordConverter $converter,
        private DocxValidator $docx,
        private ?DocxToDocConverter $docxToDoc = null,
    ) {}

    public function handle(string $operationId, string $capability, ?string $language, string $outputFormat = 'docx', ?string $outputName = null): array
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $files = $this->inspectedFiles($metadata);
        if ($files === [] || count($files) > config('pdf.to_word.max_files')) {
            throw new PdfProcessingException('The PDF inspection result is unavailable.');
        }
        if (! in_array($outputFormat, ['docx', 'doc'], true)) {
            throw new PdfProcessingException('Choose a valid Word output format.');
        }
        $requestedBase = $this->requestedBaseName($outputName ?? $this->operations->sourceNameFromMetadata($metadata));

        $anyOcr = in_array(true, array_map(static fn (array $file): bool => (bool) ($file['ocrRequired'] ?? ($file['documentType'] ?? '') !== 'native'), $files), true);
        if ($anyOcr && (! is_string($language) || ! array_key_exists($language, config('pdf.ocr.languages')))) {
            throw new PdfProcessingException('Choose an available OCR language.');
        }

        $operation = $this->operations->authorizeProcessing($operationId, $capability);
        $disk = Storage::disk('tools');
        $multiple = count($files) > 1;
        $usedNames = [];
        $totals = ['pages' => 0, 'paragraphs' => 0, 'tables' => 0, 'images' => 0, 'characters' => 0, 'size' => 0, 'duration' => 0];
        $documentTypes = [];

        try {
            $outputs = [];
            foreach ($files as $index => $file) {
                $position = (int) ($file['position'] ?? $index + 1);
                $documentType = (string) ($file['documentType'] ?? '');
                if (! in_array($documentType, ['native', 'image_only', 'mixed'], true)) {
                    throw new PdfProcessingException('The PDF inspection result is unavailable.');
                }
                $documentTypes[] = $documentType;
                $source = $disk->path($operation->inputPath($position));
                $pageCount = (int) ($file['pageCount'] ?? 0);
                $inspection = $this->pdfs->inspect($source);
                if (! $inspection->valid || $inspection->encrypted || $inspection->pageCount !== $pageCount || $pageCount > config('pdf.to_word.max_pages')) {
                    throw new PdfProcessingException('The source PDF could not be verified for Word conversion.');
                }

                $conversionInput = $source;
                $ocrCandidateRelative = null;
                $ocrDuration = 0;
                if ($documentType !== 'native') {
                    $ocrCandidateRelative = $operation->outputPath("word-source-{$position}-searchable.pdf");
                    $conversionInput = $disk->path($ocrCandidateRelative);
                    $ocrDuration = $this->ocr->process($source, $conversionInput, (string) $language);
                    $ocrInspection = $this->pdfs->inspect($conversionInput);
                    if (! $ocrInspection->valid || $ocrInspection->encrypted || $ocrInspection->pageCount !== $pageCount) {
                        throw new PdfProcessingException('The OCR intermediate could not be verified for Word conversion.');
                    }
                }

                $candidateRelative = $operation->outputPath("converted-candidate-{$position}.docx");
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

                $finalName = $this->outputName((string) ($file['name'] ?? 'document.pdf'), $outputFormat, $position, $multiple, $usedNames, $requestedBase);
                $finalRelative = $operation->outputPath($finalName);

                if ($outputFormat === 'doc') {
                    $candidateDocRelative = $operation->outputPath("converted-candidate-{$position}.doc");
                    $profile = $disk->path($operation->workPath("doc-profile-{$position}"));
                    $this->docConverter()->convert($candidate, $disk->path($candidateDocRelative), $profile);
                    $docSize = (int) filesize($disk->path($candidateDocRelative));
                    if ($docSize < 1 || $docSize > config('documents.docx_to_doc.max_output_size_mb') * 1024 * 1024) {
                        throw new PdfProcessingException('The converted legacy Word document exceeds the output size limit.');
                    }
                    $disk->delete($candidateRelative);
                    $disk->move($candidateDocRelative, $finalRelative);
                    $size = $docSize;
                    $finalType = 'application/msword';
                } else {
                    $disk->move($candidateRelative, $finalRelative);
                    $finalType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
                }

                if ($ocrCandidateRelative !== null) {
                    $disk->delete($ocrCandidateRelative);
                }

                $outputs['result-'.$position] = [
                    'path' => $finalName,
                    'name' => $finalName,
                    'type' => $finalType,
                    'size' => $size,
                    'pageCount' => $pageCount,
                ];
                $totals['pages'] += $pageCount;
                $totals['paragraphs'] += $conversion->paragraphCount;
                $totals['tables'] += $conversion->tableCount;
                $totals['images'] += $conversion->imageCount;
                $totals['characters'] += $validation['characters'];
                $totals['size'] += $size;
                $totals['duration'] += $conversion->durationMilliseconds + $ocrDuration;
            }

            $downloadAllUrl = null;
            if (count($outputs) > 1) {
                $zipName = $requestedBase !== null ? $requestedBase.'.zip' : 'converted-word-files.zip';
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

            $aggregateType = count(array_unique($documentTypes)) === 1 ? $documentTypes[0] : 'mixed';
            $single = count($resultFiles) === 1;

            return [
                'success' => true,
                'downloadUrl' => $single ? $resultFiles[0]['downloadUrl'] : null,
                'filename' => $single ? $resultFiles[0]['filename'] : null,
                'fileSize' => $single ? $resultFiles[0]['fileSize'] : $totals['size'],
                'totalSize' => $totals['size'],
                'files' => $resultFiles,
                'downloadAllUrl' => $downloadAllUrl,
                'outputFormat' => $outputFormat,
                'pageCount' => $totals['pages'],
                'documentType' => $aggregateType,
                'paragraphCount' => $totals['paragraphs'],
                'tableCount' => $totals['tables'],
                'imageCount' => $totals['images'],
                'editableCharacters' => $totals['characters'],
                'durationMilliseconds' => $totals['duration'],
                'expiresAt' => (string) $metadata['expires_at'],
            ];
        } catch (Throwable $e) {
            $this->operations->fail($operation);
            Log::error('PDF to Word conversion failed.', ['tool' => 'pdf_to_word', 'operation_id' => $operation->id, 'file_count' => count($files), 'output_format' => $outputFormat, 'failure' => $e::class]);
            throw $e;
        }
    }

    /** @return list<array{id?:string,position?:int,name?:string,size?:int,pageCount?:int,documentType?:string,ocrRequired?:bool,pagesNeedingOcr?:int}> */
    private function inspectedFiles(array $metadata): array
    {
        $stored = $metadata['pdf_to_word_files'] ?? null;
        if (is_array($stored) && $stored !== []) {
            return array_values($stored);
        }
        $documentType = (string) ($metadata['document_type'] ?? '');
        if (! in_array($documentType, ['native', 'image_only', 'mixed'], true)) {
            return [];
        }

        return [[
            'id' => 'file-1',
            'position' => 1,
            'name' => (string) ($metadata['source_name'] ?? 'document.pdf'),
            'size' => (int) ($metadata['source_size'] ?? 0),
            'pageCount' => (int) ($metadata['page_count'] ?? 0),
            'documentType' => $documentType,
            'ocrRequired' => $documentType !== 'native',
            'pagesNeedingOcr' => $documentType === 'native' ? 0 : (int) ($metadata['page_count'] ?? 0),
        ]];
    }

    private function docConverter(): DocxToDocConverter
    {
        return $this->docxToDoc ?? app(DocxToDocConverter::class);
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
    private function outputName(string $originalName, string $format, int $position, bool $multiple, array &$used, ?string $requestedBase = null): string
    {
        if (! $multiple) {
            return ($requestedBase ?? Str::slug(pathinfo($originalName, PATHINFO_FILENAME)) ?: 'document').'.'.$format;
        }
        if ($requestedBase !== null) {
            $base = $requestedBase;
            $name = $base.'-'.$position.'.'.$format;
        } else {
            $base = Str::slug(pathinfo(basename($originalName), PATHINFO_FILENAME));
            $base = $base !== '' ? $base : 'document-'.$position;
            $name = $base.'.'.$format;
        }
        $suffix = 2;
        while (isset($used[$name])) {
            $name = $base.'-'.$suffix.'.'.$format;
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
            throw new PdfProcessingException("We couldn't package the converted Word documents.");
        }
        foreach ($outputs as $output) {
            $zip->addFile(Storage::disk('tools')->path($operation->outputPath($output['path'])), $output['name']);
        }
        $zip->close();
        $check = new ZipArchive;
        if ($check->open($zipPath) !== true || $check->numFiles !== count($outputs)) {
            throw new PdfProcessingException("We couldn't verify the converted Word archive.");
        }
        $check->close();

        return ['path' => $zipName, 'name' => $zipName, 'type' => 'application/zip', 'size' => filesize($zipPath), 'pageCount' => null];
    }
}
