<?php

namespace App\Services\Pdf;

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\InvalidPdfException;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\Exceptions\ProcessingTimeoutException;
use Illuminate\Contracts\Process\ProcessResult;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Support\Facades\Process;
use Throwable;

final class QpdfProcessor implements PdfProcessor
{
    private ?string $detectedVersion = null;

    private ?bool $isAvailable = null;

    public function available(): bool
    {
        if ($this->isAvailable !== null) {
            return $this->isAvailable;
        }

        try {
            $result = $this->run(['--version']);
            $this->isAvailable = $result->successful();
            $this->detectedVersion = $this->isAvailable ? trim($result->output()) : null;
        } catch (Throwable) {
            $this->isAvailable = false;
        }

        return $this->isAvailable;
    }

    public function version(): ?string
    {
        $this->available();

        return $this->detectedVersion;
    }

    public function inspect(string $path): PdfInspection
    {
        if (! $this->available()) {
            throw new PdfBinaryUnavailableException;
        }

        $encryption = $this->run(['--show-encryption', $path]);
        $diagnostics = strtolower($encryption->output().' '.$encryption->errorOutput());
        $encrypted = str_contains($diagnostics, 'password')
            || (str_contains($diagnostics, 'encrypted') && ! str_contains($diagnostics, 'not encrypted'));

        if ($encrypted) {
            return new PdfInspection(valid: true, encrypted: true, pageCount: null);
        }

        if (! $this->succeededOrWarned($encryption)) {
            throw new InvalidPdfException;
        }

        $check = $this->run(['--check', $path]);
        if (! $this->succeededOrWarned($check)) {
            throw new InvalidPdfException;
        }

        $pages = $this->run(['--show-npages', $path]);
        $pageCount = filter_var(trim($pages->output()), FILTER_VALIDATE_INT);
        if (! $this->succeededOrWarned($pages) || $pageCount === false || $pageCount < 1) {
            throw new InvalidPdfException;
        }

        return new PdfInspection(valid: true, encrypted: false, pageCount: $pageCount);
    }

    public function inspectWithPassword(string $path, string $password): PdfInspection
    {
        if (! $this->available()) {
            throw new PdfBinaryUnavailableException;
        }

        $check = $this->run(['--password-file=-', '--show-npages', $path], $this->passwordInput($password));
        $pageCount = filter_var(trim($check->output()), FILTER_VALIDATE_INT);
        if (! $this->succeededOrWarned($check) || $pageCount === false || $pageCount < 1) {
            throw new InvalidPdfException;
        }

        return new PdfInspection(valid: true, encrypted: true, pageCount: $pageCount);
    }

    public function execute(array $arguments): ProcessResult
    {
        if (! $this->available()) {
            throw new PdfBinaryUnavailableException;
        }

        $result = $this->run($arguments);
        if (! $this->succeededOrWarned($result)) {
            throw new PdfProcessingException(exitCode: $result->exitCode());
        }

        return $result;
    }

    public function merge(array $inputPaths, string $outputPath): ProcessResult
    {
        if (count($inputPaths) < 2) {
            throw new PdfProcessingException('At least two PDFs are required.');
        }

        return $this->execute(['--empty', '--pages', ...$inputPaths, '--', $outputPath]);
    }

    public function extractPages(string $inputPath, array $pages, string $outputPath): ProcessResult
    {
        if ($pages === [] || array_filter($pages, fn (mixed $page): bool => ! is_int($page) || $page < 1) !== []) {
            throw new PdfProcessingException('A valid page selection is required.');
        }

        return $this->execute(['--empty', '--pages', $inputPath, implode(',', $pages), '--', $outputPath]);
    }

    public function rotatePages(string $inputPath, string $rotation, ?array $pages, string $outputPath): ProcessResult
    {
        $angles = ['clockwise' => '+90', 'counterclockwise' => '-90', 'half-turn' => '+180'];
        if (! isset($angles[$rotation]) || ($pages !== null && $pages === [])) {
            throw new PdfProcessingException('A valid rotation is required.');
        }

        $range = $pages === null ? '' : ':'.implode(',', $pages);

        return $this->execute([$inputPath, '--rotate='.$angles[$rotation].$range, $outputPath]);
    }

    public function protect(string $inputPath, string $outputPath, string $userPassword, string $ownerPassword): ProcessResult
    {
        if (strpbrk($userPassword.$ownerPassword, "\r\n\0") !== false) {
            throw new PdfProcessingException('A valid password is required.');
        }

        $arguments = [
            '--encrypt',
            '--user-password='.$userPassword,
            '--owner-password='.$ownerPassword,
            '--bits=256',
            '--',
            $inputPath,
            $outputPath,
        ];

        return $this->executeWithInput(['@-'], implode("\n", $arguments)."\n");
    }

    public function decrypt(string $inputPath, string $outputPath, string $password): ProcessResult
    {
        return $this->executeWithInput(
            ['--password-file=-', '--decrypt', $inputPath, $outputPath],
            $this->passwordInput($password),
        );
    }

    /**
     * qpdf reserves exit code 3 for operations that completed with warnings.
     */
    private function succeededOrWarned(ProcessResult $result): bool
    {
        return in_array($result->exitCode(), [0, 3], true);
    }

    /** @param list<string> $arguments */
    private function executeWithInput(array $arguments, string $input): ProcessResult
    {
        if (! $this->available()) {
            throw new PdfBinaryUnavailableException;
        }

        $result = $this->run($arguments, $input);

        if (! $this->succeededOrWarned($result)) {
            throw new PdfProcessingException(exitCode: $result->exitCode());
        }

        return $result;
    }

    private function passwordInput(string $password): string
    {
        if (strpbrk($password, "\r\n\0") !== false) {
            throw new PdfProcessingException('A valid password is required.');
        }

        return $password."\n";
    }

    /** @param list<string> $arguments */
    private function run(array $arguments, ?string $input = null): ProcessResult
    {
        try {
            $process = Process::timeout(config('pdf.processing.timeout_seconds'));

            if ($input !== null) {
                $process = $process->input($input);
            }

            return $process->run([config('pdf.qpdf.binary'), ...$arguments]);
        } catch (ProcessTimedOutException) {
            throw new ProcessingTimeoutException;
        } catch (Throwable $exception) {
            throw new PdfBinaryUnavailableException(previous: $exception);
        }
    }
}
