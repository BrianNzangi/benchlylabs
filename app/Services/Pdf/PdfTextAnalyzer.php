<?php

namespace App\Services\Pdf;

use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Support\Facades\Process;

final class PdfTextAnalyzer
{
    /** @return array{status:string,pages_needing_ocr:int,text_pages:int,total_characters:int,needs_ocr_pages:list<int>} */
    public function analyze(string $path, int $pageCount): array
    {
        $textPages = 0;
        $characters = 0;
        $needsOcrPages = [];
        for ($page = 1; $page <= $pageCount; $page++) {
            $result = Process::timeout(20)->run([(string) config('pdf.compressor.binary'), 'draw', '-F', 'txt', '-o', '-', $path, (string) $page]);
            if ($result->failed()) {
                throw new PdfProcessingException('The PDF text layer could not be analyzed.');
            }$count = mb_strlen(preg_replace('/\s+/u', '', trim($result->output())) ?? '');
            $characters += $count;
            if ($count >= config('pdf.ocr.min_text_characters_per_page')) {
                $textPages++;
            } else {
                $needsOcrPages[] = $page;
            }
        }$status = $textPages === 0 ? 'image_only' : ($textPages === $pageCount ? 'searchable' : 'mixed');

        return ['status' => $status, 'pages_needing_ocr' => $pageCount - $textPages, 'text_pages' => $textPages, 'total_characters' => $characters, 'needs_ocr_pages' => $needsOcrPages];
    }

    public function extractPage(string $path, int $page): string
    {
        if ($page < 1) {
            throw new PdfProcessingException('A valid PDF page is required for text verification.');
        }
        $result = Process::timeout(20)->run([(string) config('pdf.compressor.binary'), 'draw', '-F', 'txt', '-o', '-', $path, (string) $page]);
        if ($result->failed()) {
            throw new PdfProcessingException('The PDF text layer could not be analyzed.');
        }

        return $result->output();
    }
}
