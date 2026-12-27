<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\WordToPdfConverter;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Throwable;

final class LibreOfficeWordToPdfConverter implements WordToPdfConverter
{
    public function convert(string $input, string $output, string $profileDirectory): int
    {
        $started = hrtime(true);
        $outputDirectory = dirname($output);
        $expected = $outputDirectory.DIRECTORY_SEPARATOR.pathinfo($input, PATHINFO_FILENAME).'.pdf';
        File::ensureDirectoryExists($profileDirectory);
        File::ensureDirectoryExists($outputDirectory);
        @unlink($expected);
        @unlink($output);

        try {
            $result = Process::timeout((int) config('documents.word_to_pdf.timeout_seconds'))->run([
                $this->binary(),
                '-env:UserInstallation='.$this->profileUri($profileDirectory),
                '--headless', '--nologo', '--nodefault', '--nolockcheck', '--nofirststartwizard',
                '--convert-to', 'pdf:writer_pdf_Export', '--outdir', $outputDirectory, $input,
            ]);
        } catch (ProcessTimedOutException) {
            $this->cleanup($profileDirectory, $expected, $output);
            throw new ProcessingTimeoutException;
        } catch (Throwable $exception) {
            $this->cleanup($profileDirectory, $expected, $output);
            throw new PdfBinaryUnavailableException(previous: $exception);
        }

        if ($result->failed() || ! is_file($expected) || filesize($expected) < 1) {
            $this->cleanup($profileDirectory, $expected, $output);
            throw new PdfProcessingException('This Word document could not be converted to PDF.');
        }

        if (realpath($expected) !== realpath($output) && ! rename($expected, $output)) {
            $this->cleanup($profileDirectory, $expected, $output);
            throw new PdfProcessingException('The converted PDF could not be stored safely.');
        }
        File::deleteDirectory($profileDirectory);

        return (int) round((hrtime(true) - $started) / 1_000_000);
    }

    public function version(): string
    {
        try {
            $result = Process::timeout(15)->run([$this->binary(), '--version']);
        } catch (Throwable $exception) {
            throw new PdfBinaryUnavailableException(previous: $exception);
        }
        if ($result->failed() || trim($result->output()) === '') {
            throw new PdfBinaryUnavailableException;
        }

        return trim($result->output());
    }

    private function binary(): string
    {
        $binary = (string) config('documents.word_to_pdf.binary');
        if ($binary === '') {
            throw new PdfBinaryUnavailableException;
        }
        if ($binary === 'soffice' && PHP_OS_FAMILY === 'Windows') {
            foreach (['C:/Program Files/LibreOffice/program/soffice.exe', 'C:/Program Files (x86)/LibreOffice/program/soffice.exe'] as $candidate) {
                if (is_file($candidate)) {
                    return $candidate;
                }
            }
        }

        return $binary;
    }

    private function profileUri(string $path): string
    {
        $normalized = str_replace('\\', '/', realpath($path) ?: $path);
        $segments = array_map(static fn (string $segment): string => preg_match('/\A[A-Za-z]:\z/', $segment) === 1 ? $segment : rawurlencode($segment), explode('/', $normalized));

        return 'file:///'.ltrim(implode('/', $segments), '/');
    }

    private function cleanup(string $profile, string ...$outputs): void
    {
        foreach ($outputs as $output) {
            @unlink($output);
        }
        File::deleteDirectory($profile);
    }
}
