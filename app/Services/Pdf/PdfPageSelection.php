<?php

namespace App\Services\Pdf;

use InvalidArgumentException;

final readonly class PdfPageSelection
{
    /** @param list<int> $pages */
    private function __construct(public array $pages) {}

    public static function parse(string $selection, int $pageCount): self
    {
        if ($pageCount < 1 || ! preg_match('/\A\s*\d+(?:\s*-\s*\d+)?(?:\s*,\s*\d+(?:\s*-\s*\d+)?)*\s*\z/', $selection)) {
            throw new InvalidArgumentException('Enter page numbers or ranges such as 1, 3-5, 8.');
        }

        $pages = [];
        foreach (preg_split('/\s*,\s*/', trim($selection)) ?: [] as $part) {
            $bounds = preg_split('/\s*-\s*/', $part) ?: [];
            $start = (int) $bounds[0];
            $end = isset($bounds[1]) ? (int) $bounds[1] : $start;
            if ($start < 1 || $end < $start) {
                throw new InvalidArgumentException("The range {$part} is invalid.");
            }
            if ($end > $pageCount) {
                throw new InvalidArgumentException("Page {$end} does not exist. This PDF has {$pageCount} pages.");
            }
            foreach (range($start, $end) as $page) {
                $pages[$page] = $page;
            }
        }

        ksort($pages, SORT_NUMERIC);

        return new self(array_values($pages));
    }

    /** @param list<int> $pagesToRemove @return list<int> */
    public static function remaining(int $pageCount, array $pagesToRemove): array
    {
        if ($pageCount < 1) {
            throw new InvalidArgumentException('A PDF must contain at least one page.');
        }

        $deleted = array_fill_keys($pagesToRemove, true);
        $remaining = [];
        for ($page = 1; $page <= $pageCount; $page++) {
            if (! isset($deleted[$page])) {
                $remaining[] = $page;
            }
        }

        if ($remaining === []) {
            throw new InvalidArgumentException('You must keep at least one page in the PDF.');
        }

        return $remaining;
    }
}
