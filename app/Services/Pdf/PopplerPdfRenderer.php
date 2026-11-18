<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\PdfRenderer;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;
use Throwable;

final class PopplerPdfRenderer implements PdfRenderer
{
    public function render(string $input, string $outputDirectory, array $pages, int $dpi, int $quality): array
    {
        if ($pages === [] || array_filter($pages, fn (mixed $page): bool => ! is_int($page) || $page < 1) !== []) {
            throw new PdfProcessingException('A valid page selection is required.');
        }

        $pages = array_values(array_unique($pages));
        sort($pages, SORT_NUMERIC);

        if (! is_dir($outputDirectory) && ! mkdir($outputDirectory, 0700, true) && ! is_dir($outputDirectory)) {
            throw new PdfProcessingException('The renderer output directory could not be created.');
        }

        $rendered = [];
        foreach ($this->contiguousRanges($pages) as [$firstPage, $lastPage]) {
            $this->validateDimensions($input, $firstPage, $lastPage, $dpi);
            $prefix = $outputDirectory.DIRECTORY_SEPARATOR."render-{$firstPage}-{$lastPage}";
            $arguments = [
                config('pdf.renderer.binary'),
                '-jpeg',
                '-r', (string) $dpi,
                '-jpegopt', 'quality='.$quality.',progressive=y,optimize=y',
                '-f', (string) $firstPage,
                '-l', (string) $lastPage,
                '-q',
            ];

            if ($firstPage === $lastPage) {
                $arguments[] = '-singlefile';
            }

            $arguments[] = $input;
            $arguments[] = $prefix;
            $this->run($arguments);

            if ($firstPage === $lastPage) {
                $rendered[$firstPage] = $prefix.'.jpg';

                continue;
            }

            foreach (glob($prefix.'-*.jpg') ?: [] as $path) {
                if (preg_match('/-(\d+)\.jpg\z/i', basename($path), $matches)) {
                    $page = (int) $matches[1];
                    if ($page >= $firstPage && $page <= $lastPage) {
                        $rendered[$page] = $path;
                    }
                }
            }
        }

        ksort($rendered, SORT_NUMERIC);

        return $rendered;
    }

    private function validateDimensions(string $input, int $firstPage, int $lastPage, int $dpi): void
    {
        $output = $this->run([
            config('pdf.renderer.info_binary'),
            '-f', (string) $firstPage,
            '-l', (string) $lastPage,
            '-box',
            $input,
        ]);
        preg_match_all('/Page\s+\d+\s+size:\s+([0-9.]+)\s+x\s+([0-9.]+)\s+pts/i', $output, $matches, PREG_SET_ORDER);
        if (count($matches) !== ($lastPage - $firstPage + 1)) {
            throw new PdfProcessingException('The PDF page dimensions could not be verified.');
        }

        foreach ($matches as $match) {
            $width = (int) ceil(((float) $match[1] / 72) * $dpi);
            $height = (int) ceil(((float) $match[2] / 72) * $dpi);
            if ($width < 1 || $height < 1 || $width > config('pdf.renderer.max_dimension') || $height > config('pdf.renderer.max_dimension') || $width * $height > config('pdf.renderer.max_pixels')) {
                throw new PdfProcessingException('This PDF contains a page that is too large to render safely.');
            }
        }
    }

    /** @param list<int> $pages @return list<array{int, int}> */
    private function contiguousRanges(array $pages): array
    {
        $ranges = [];
        $start = $previous = $pages[0];
        foreach (array_slice($pages, 1) as $page) {
            if ($page !== $previous + 1) {
                $ranges[] = [$start, $previous];
                $start = $page;
            }
            $previous = $page;
        }
        $ranges[] = [$start, $previous];

        return $ranges;
    }

    /** @param list<string> $arguments */
    private function run(array $arguments): string
    {
        try {
            $result = Process::timeout(config('pdf.renderer.timeout_seconds'))->run($arguments);
        } catch (ProcessTimedOutException $exception) {
            throw new ProcessingTimeoutException(previous: $exception);
        } catch (Throwable $exception) {
            throw new PdfBinaryUnavailableException(previous: $exception);
        }

        if ($result->failed()) {
            throw new PdfProcessingException('PDF rendering failed.', exitCode: $result->exitCode());
        }

        return $result->output();
    }
}
