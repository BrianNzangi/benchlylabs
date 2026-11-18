<?php

namespace App\Services\Pdf\Contracts;

use App\Services\Pdf\PdfInspection;
use Illuminate\Contracts\Process\ProcessResult;

interface PdfProcessor
{
    public function available(): bool;

    public function version(): ?string;

    public function inspect(string $path): PdfInspection;

    public function inspectWithPassword(string $path, string $password): PdfInspection;

    /** @param list<string> $inputPaths */
    public function merge(array $inputPaths, string $outputPath): ProcessResult;

    /** @param list<int> $pages */
    public function extractPages(string $inputPath, array $pages, string $outputPath): ProcessResult;

    /** @param list<int>|null $pages */
    public function rotatePages(string $inputPath, string $rotation, ?array $pages, string $outputPath): ProcessResult;

    public function protect(string $inputPath, string $outputPath, string $userPassword, string $ownerPassword): ProcessResult;

    public function decrypt(string $inputPath, string $outputPath, string $password): ProcessResult;

    /** @param list<string> $arguments */
    public function execute(array $arguments): ProcessResult;
}
