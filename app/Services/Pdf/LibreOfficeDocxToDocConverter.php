<?php

namespace App\Services\Pdf;

use App\Contracts\Pdf\DocxToDocConverter;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Throwable;

final class LibreOfficeDocxToDocConverter implements DocxToDocConverter
{
    public function convert(string $input, string $output, string $profileDirectory): void
    {
        $outputDirectory = dirname($output);
        $expected = $outputDirectory.DIRECTORY_SEPARATOR.pathinfo($input, PATHINFO_FILENAME).'.doc';
        File::ensureDirectoryExists($profileDirectory);
        File::ensureDirectoryExists($outputDirectory);
        @unlink($expected);
        @unlink($output);

        try {
            $result = Process::timeout((int) config('documents.docx_to_doc.timeout_seconds'))->run([
                $this->binary(),
                '-env:UserInstallation='.$this->profileUri($profileDirectory),
                '--headless', '--nologo', '--nodefault', '--nolockcheck', '--nofirststartwizard',
                '--convert-to', 'doc:MS Word 97', '--outdir', $outputDirectory, $input,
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
            throw new PdfProcessingException('This Word document could not be converted to legacy .doc format.');
        }

        if (realpath($expected) !== realpath($output) && ! rename($expected, $output)) {
            $this->cleanup($profileDirectory, $expected, $output);
            throw new PdfProcessingException('The converted .doc document could not be stored safely.');
        }
        File::deleteDirectory($profileDirectory);

        $header = (string) file_get_contents($output, false, null, 0, 8);
        if ($header !== "\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1") {
            @unlink($output);
            throw new PdfProcessingException('The legacy .doc document could not be verified.');
        }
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
        $binary = (string) config('documents.docx_to_doc.binary');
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
