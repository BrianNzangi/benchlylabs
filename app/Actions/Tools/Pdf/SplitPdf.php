<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PageCountMismatchException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Pdf\PdfPageSelection;
use App\Services\Tools\ToolOperation;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;
use ZipArchive;

final readonly class SplitPdf
{
    public function __construct(private ToolOperationManager $operations, private PdfProcessor $processor, private PdfOutputValidator $validator) {}

    /** @param list<array{from: int, to: int}> $ranges @param list<list<int>> $parts */
    public function handle(string $operationId, string $capability, string $mode, ?string $selection, array $ranges, array $parts = [], ?string $outputName = null): SplitPdfResult
    {
        $operation = $this->operations->authorizeProcessing($operationId, $capability, false);
        $metadata = $this->operations->metadata($operation);
        $pageCount = (int) ($metadata['page_count'] ?? 0);
        $base = pathinfo($this->operations->outputFileName($outputName, $this->operations->sourceNameFromMetadata($metadata), 'pdf'), PATHINFO_FILENAME);
        $definitions = $this->definitions($mode, $selection, $ranges, $parts, $pageCount, $base);
        $operation = $this->operations->authorizeProcessing($operationId, $capability);

        try {
            $source = Storage::disk('tools')->path($operation->inputPath(1));
            $outputs = [];
            foreach ($definitions as $index => $definition) {
                $physicalName = count($definitions) === 1 ? 'result.pdf' : sprintf('result-%03d.pdf', $index + 1);
                $this->processor->extractPages($source, $definition['pages'], Storage::disk('tools')->path($operation->outputPath($physicalName)));
                $inspection = $this->validator->validate($operation, $physicalName);
                if ($inspection->pageCount !== count($definition['pages'])) {
                    throw new PageCountMismatchException;
                }
                $outputs['result-'.($index + 1)] = ['path' => $physicalName, 'name' => $definition['name'], 'type' => 'application/pdf', 'size' => Storage::disk('tools')->size($operation->outputPath($physicalName)), 'pageCount' => $inspection->pageCount];
            }

            if (count($outputs) > 1) {
                $zipName = $base.'.zip';
                $outputs = ['all' => $this->createZip($operation, $outputs, $zipName), ...$outputs];
            }
            $token = $this->operations->completeOutputs($operation, $outputs);
            $files = [];
            foreach ($outputs as $id => $output) {
                if ($id === 'all') {
                    continue;
                }
                $files[] = ['id' => $id, 'filename' => $output['name'], 'fileSize' => $output['size'], 'pageCount' => (int) $output['pageCount'], 'downloadUrl' => route('tools.download.output', [$operation->id, $token, $id])];
            }

            return new SplitPdfResult(true, $files, isset($outputs['all']) ? route('tools.download.output', [$operation->id, $token, 'all']) : null, array_sum(array_column($files, 'fileSize')), (string) $metadata['expires_at']);
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            Log::error('PDF split failed.', ['tool' => 'pdf_split', 'operation_id' => $operation->id, 'mode' => $mode, 'failure_category' => $exception::class]);
            throw $exception instanceof PdfProcessingException ? $exception : new PdfProcessingException("We couldn't split this PDF. Please try again.", previous: $exception);
        }
    }

    /** @param list<array{from: int, to: int}> $ranges @param list<list<int>> $parts @return list<array{pages: list<int>, name: string}> */
    private function definitions(string $mode, ?string $selection, array $ranges, array $parts, int $pageCount, string $base): array
    {
        if ($mode === 'parts') {
            $partList = array_values($parts);
            if ($partList === [] || count($partList) > config('pdf.split.max_outputs')) {
                throw new PdfProcessingException('Enter at least one valid part.');
            }

            $multiple = count($partList) > 1;
            $seen = [];
            $definitions = [];

            foreach ($partList as $partIndex => $part) {
                if (! is_array($part) || $part === []) {
                    throw new PdfProcessingException('Enter at least one page per part.');
                }

                $pages = [];
                foreach ($part as $page) {
                    $number = (int) $page;
                    if ($number < 1 || $number > $pageCount) {
                        throw new PdfProcessingException("The page {$number} is invalid.");
                    }
                    if (isset($seen[$number])) {
                        throw new PdfProcessingException('Each page can only appear once.');
                    }
                    $seen[$number] = true;
                    $pages[] = $number;
                }

                $definitions[] = ['pages' => $pages, 'name' => $multiple ? "{$base}-part-".($partIndex + 1).'.pdf' : "{$base}.pdf"];
            }

            return $definitions;
        }

        if ($mode === 'extract') {
            $pages = PdfPageSelection::parse($selection ?? '', $pageCount)->pages;

            return [['pages' => $pages, 'name' => "{$base}.pdf"]];
        }
        if ($mode === 'every') {
            if ($pageCount > config('pdf.split.max_outputs')) {
                throw new PdfProcessingException("This PDF has {$pageCount} pages. Splitting every page is limited to ".config('pdf.split.max_outputs').' output files.');
            }

            return array_map(fn (int $page): array => ['pages' => [$page], 'name' => "{$base}-page-{$page}.pdf"], range(1, $pageCount));
        }
        if ($mode !== 'ranges' || $ranges === [] || count($ranges) > config('pdf.split.max_outputs')) {
            throw new PdfProcessingException('Enter at least one valid range.');
        }

        $multiple = count($ranges) > 1;

        return array_map(function (array $range) use ($pageCount, $base, $multiple): array {
            $from = (int) $range['from'];
            $to = (int) $range['to'];
            if ($from < 1 || $to < $from || $to > $pageCount) {
                throw new PdfProcessingException("The range {$from}-{$to} is invalid.");
            }

            return ['pages' => range($from, $to), 'name' => $multiple ? "{$base}-pages-{$from}-{$to}.pdf" : "{$base}.pdf"];
        }, $ranges);
    }

    /** @param array<string, array{path: string, name: string, type: string, size: int, pageCount: int|null}> $outputs @return array{path: string, name: string, type: string, size: int, pageCount: null} */
    private function createZip(ToolOperation $operation, array $outputs, string $zipName = 'split-pdf.zip'): array
    {
        $zipName = basename($zipName);
        $zipPath = Storage::disk('tools')->path($operation->outputPath($zipName));
        $zip = new ZipArchive;
        if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new PdfProcessingException("We couldn't package the split PDFs.");
        }
        foreach ($outputs as $output) {
            $zip->addFile(Storage::disk('tools')->path($operation->outputPath($output['path'])), $output['name']);
        }
        $zip->close();
        $check = new ZipArchive;
        if ($check->open($zipPath) !== true || $check->numFiles !== count($outputs)) {
            throw new PdfProcessingException("We couldn't verify the split archive.");
        }
        $check->close();

        return ['path' => $zipName, 'name' => $zipName, 'type' => 'application/zip', 'size' => filesize($zipPath), 'pageCount' => null];
    }
}
