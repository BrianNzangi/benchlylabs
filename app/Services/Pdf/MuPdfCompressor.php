<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\PdfCompressor;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;
use Throwable;

final class MuPdfCompressor implements PdfCompressor
{
    public function compress(string $input, string $output, PdfCompressionOptions $options): PdfCompressionResult
    {
        $binary = $this->binary();
        $startedAt = hrtime(true);
        $temporaryDirectory = null;
        $source = $input;

        try {
            [$source, $temporaryDirectory] = $this->stripPrivateMetadata($input);
            $maximum = $options->level === 'maximum';
            $result = Process::timeout((int) config('pdf.compressor.timeout_seconds'))->run([
                $binary,
                'clean',
                $maximum ? '-gggg' : '-gg',
                '-z',
                '-f',
                '-i',
                '-Z',
                '-S',
                $maximum ? '--structure=drop' : '--structure=keep',
                '--color-image-subsample-method=bicubic',
                '--gray-image-subsample-method=bicubic',
                '--color-image-subsample-dpi='.($options->dpi * 2).','.$options->dpi,
                '--gray-image-subsample-dpi='.($options->dpi * 2).','.$options->dpi,
                '--color-image-recompress-method=jpeg:'.$options->jpegQuality,
                '--gray-image-recompress-method=jpeg:'.$options->jpegQuality,
                '--recompress-images-when=smaller',
                $source,
                $output,
            ]);
        } catch (ProcessTimedOutException) {
            @unlink($output);
            throw new ProcessingTimeoutException;
        } finally {
            if ($temporaryDirectory !== null) {
                $this->removeDirectory($temporaryDirectory);
            }
        }

        if ($result->failed() || ! is_file($output) || filesize($output) < 1) {
            @unlink($output);
            throw new PdfProcessingException('The PDF could not be compressed.');
        }

        return new PdfCompressionResult((int) round((hrtime(true) - $startedAt) / 1_000_000), 'MuPDF');
    }

    /**
     * Illustrator and other editors store large private payloads in page
     * PieceInfo and Thumb entries. They are not needed for a compressed copy
     * and can dwarf the visible document content.
     *
     * @return array{0: string, 1: string|null}
     */
    private function stripPrivateMetadata(string $input): array
    {
        $qpdf = (string) config('pdf.qpdf.binary');
        if ($qpdf === '' || (str_contains($qpdf, DIRECTORY_SEPARATOR) && ! is_file($qpdf))) {
            return [$input, null];
        }

        $directory = sys_get_temp_dir().DIRECTORY_SEPARATOR.'benchly-compress-'.bin2hex(random_bytes(8));
        if (! @mkdir($directory, 0700, true) && ! is_dir($directory)) {
            return [$input, null];
        }

        $jsonPath = $directory.DIRECTORY_SEPARATOR.'document.json';
        $strippedJson = $directory.DIRECTORY_SEPARATOR.'stripped.json';
        $sanitized = $directory.DIRECTORY_SEPARATOR.'sanitized.pdf';

        try {
            $timeout = (int) config('pdf.compressor.timeout_seconds');
            $extract = Process::timeout($timeout)->run([$qpdf, '--json', '--json-output', $input, $jsonPath]);
            if ($extract->failed() || ! is_file($jsonPath)) {
                $this->removeDirectory($directory);

                return [$input, null];
            }

            $data = json_decode((string) file_get_contents($jsonPath));
            if (! is_object($data) || ! isset($data->qpdf[1]) || ! is_object($data->qpdf[1])) {
                $this->removeDirectory($directory);

                return [$input, null];
            }

            $objects = $data->qpdf[1];
            foreach (get_object_vars($objects) as $key => $object) {
                if (! str_starts_with($key, 'obj:') || ! is_object($object) || ! isset($object->value) || ! is_object($object->value)) {
                    continue;
                }

                unset($object->value->{'/PieceInfo'}, $object->value->{'/Thumb'});
                if (($object->value->{'/Type'} ?? null) === '/Catalog') {
                    unset($object->value->{'/Metadata'});
                }
                $objects->{$key} = $object;
            }

            file_put_contents($strippedJson, json_encode($data, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR));
            $update = Process::timeout($timeout)->run([$qpdf, '--update-from-json='.$strippedJson, $input, $sanitized]);
            if ($update->failed() || ! is_file($sanitized) || filesize($sanitized) < 1) {
                $this->removeDirectory($directory);

                return [$input, null];
            }

            return [$sanitized, $directory];
        } catch (Throwable) {
            $this->removeDirectory($directory);

            return [$input, null];
        }
    }

    private function removeDirectory(string $directory): void
    {
        if (! is_dir($directory)) {
            return;
        }

        foreach (glob($directory.DIRECTORY_SEPARATOR.'*') ?: [] as $path) {
            @unlink($path);
        }

        @rmdir($directory);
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
