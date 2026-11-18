<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\PdfCompressor;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;

final class MuPdfCompressor implements PdfCompressor
{
    public function compress(string $input, string $output, PdfCompressionOptions $options): PdfCompressionResult
    {
        $binary = $this->binary();
        $startedAt = hrtime(true);

        try {
            $result = Process::timeout((int) config('pdf.compressor.timeout_seconds'))->run([
                $binary,
                'clean',
                '-gg',
                '-z',
                '-f',
                '-i',
                '-m',
                '--structure=keep',
                '--color-image-subsample-method=bicubic',
                '--gray-image-subsample-method=bicubic',
                '--color-image-subsample-dpi='.($options->dpi * 2).','.$options->dpi,
                '--gray-image-subsample-dpi='.($options->dpi * 2).','.$options->dpi,
                '--color-image-recompress-method=jpeg:'.$options->jpegQuality,
                '--gray-image-recompress-method=jpeg:'.$options->jpegQuality,
                '--recompress-images-when=smaller',
                $input,
                $output,
            ]);
        } catch (ProcessTimedOutException) {
            @unlink($output);
            throw new ProcessingTimeoutException;
        }

        if ($result->failed() || ! is_file($output) || filesize($output) < 1) {
            @unlink($output);
            throw new PdfProcessingException('The PDF could not be compressed.');
        }

        return new PdfCompressionResult((int) round((hrtime(true) - $startedAt) / 1_000_000), 'MuPDF');
    }

    public function version(): string
    {
        $result = Process::timeout(10)->run([$this->binary(), '-v']);
        if ($result->failed() || ! preg_match('/mutool version\s+([^\s]+)/i', $result->output().$result->errorOutput(), $match)) {
            throw new PdfBinaryUnavailableException;
        }

        return $match[1];
    }

    private function binary(): string
    {
        $binary = (string) config('pdf.compressor.binary');
        if ($binary === '' || (str_contains($binary, DIRECTORY_SEPARATOR) && ! is_file($binary))) {
            throw new PdfBinaryUnavailableException;
        }

        return $binary;
    }
}
