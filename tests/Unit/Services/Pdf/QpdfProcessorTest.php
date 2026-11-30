<?php

use App\Services\Pdf\Exceptions\InvalidPdfException;
use App\Services\Pdf\Exceptions\PdfBinaryUnavailableException;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\QpdfProcessor;
use Illuminate\Contracts\Process\ProcessResult;
use Illuminate\Process\PendingProcess;
use Illuminate\Support\Facades\Process;

beforeEach(function () {
    config(['pdf.qpdf.binary' => 'qpdf']);
});

it('reports the configured qpdf version and timeout', function () {
    config(['pdf.qpdf.binary' => 'custom-qpdf', 'pdf.processing.timeout_seconds' => 17]);
    Process::fake(['*' => Process::result(output: 'qpdf version 12.0.0')]);

    $processor = new QpdfProcessor;

    expect($processor->available())->toBeTrue()
        ->and($processor->version())->toBe('qpdf version 12.0.0');
    Process::assertRan(fn (PendingProcess $process, ProcessResult $result): bool => $process->command === ['custom-qpdf', '--version'] && $process->timeout === 17);
});

it('passes arguments as a structured command and maps failures safely', function () {
    Process::fake(['*' => Process::sequence()
        ->push(Process::result(output: 'qpdf version 12'))
        ->push(Process::result(errorOutput: 'secret raw diagnostic', exitCode: 2))]);
    $processor = new QpdfProcessor;

    expect(fn () => $processor->execute(['--check', 'document.pdf']))
        ->toThrow(PdfProcessingException::class, 'We could not process this PDF.');

    Process::assertRan(fn (PendingProcess $process): bool => $process->command === ['qpdf', '--check', 'document.pdf']);
});

it('distinguishes encrypted documents from invalid documents', function () {
    Process::fake(['*' => Process::sequence()
        ->push(Process::result(output: 'qpdf version 12'))
        ->push(Process::result(errorOutput: 'password required', exitCode: 2))]);

    $inspection = (new QpdfProcessor)->inspect('encrypted.pdf');

    expect($inspection->valid)->toBeTrue()
        ->and($inspection->encrypted)->toBeTrue()
        ->and($inspection->pageCount)->toBeNull();
});

it('returns a validated page count for an unencrypted PDF', function () {
    Process::fake(['*' => Process::sequence()
        ->push(Process::result(output: 'qpdf version 12'))
        ->push(Process::result(output: 'File is not encrypted'))
        ->push(Process::result(output: 'checking document'))
        ->push(Process::result(output: '7'))]);

    $inspection = (new QpdfProcessor)->inspect('document.pdf');

    expect($inspection->valid)->toBeTrue()
        ->and($inspection->encrypted)->toBeFalse()
        ->and($inspection->pageCount)->toBe(7);
});

it('accepts qpdf operations that complete with warnings', function () {
    Process::fake(['*' => Process::sequence()
        ->push(Process::result(output: 'qpdf version 12'))
        ->push(Process::result(output: 'File is not encrypted', exitCode: 3))
        ->push(Process::result(output: 'checking document', errorOutput: 'WARNING: repaired references', exitCode: 3))
        ->push(Process::result(output: '15', exitCode: 3))]);

    $inspection = (new QpdfProcessor)->inspect('warning.pdf');

    expect($inspection->valid)->toBeTrue()
        ->and($inspection->encrypted)->toBeFalse()
        ->and($inspection->pageCount)->toBe(15);
});

it('still rejects structural qpdf errors', function () {
    Process::fake(['*' => Process::sequence()
        ->push(Process::result(output: 'qpdf version 12'))
        ->push(Process::result(output: 'File is not encrypted'))
        ->push(Process::result(errorOutput: 'qpdf: not a PDF file', exitCode: 2))]);

    expect(fn () => (new QpdfProcessor)->inspect('broken.pdf'))
        ->toThrow(InvalidPdfException::class, 'This file does not appear to be a valid PDF.');
});

it('treats warning exit codes from qpdf transformations as completed', function () {
    Process::fake(['*' => Process::sequence()
        ->push(Process::result(output: 'qpdf version 12'))
        ->push(Process::result(output: 'checking document', exitCode: 3))]);

    $result = (new QpdfProcessor)->execute(['--check', 'warning.pdf']);

    expect($result->exitCode())->toBe(3);
});

it('maps an unavailable configured binary to a controlled exception', function () {
    Process::fake(['*' => Process::result(errorOutput: 'command not found', exitCode: 1)]);
    $processor = new QpdfProcessor;

    expect($processor->available())->toBeFalse()
        ->and(fn () => $processor->execute(['--check', 'document.pdf']))
        ->toThrow(PdfBinaryUnavailableException::class, 'PDF processing is temporarily unavailable.');
});

it('builds the qpdf merge command with inputs in their supplied order', function () {
    Process::fake(['*' => Process::result(output: 'qpdf version 12')]);

    (new QpdfProcessor)->merge(['first.pdf', 'second.pdf'], 'merged.pdf');

    Process::assertRan(fn (PendingProcess $process): bool => $process->command === [
        'qpdf', '--empty', '--pages', 'first.pdf', 'second.pdf', '--', 'merged.pdf',
    ]);
});

it('builds page extraction arguments only from normalized integer pages', function () {
    Process::fake(['*' => Process::result(output: 'qpdf version 12')]);

    (new QpdfProcessor)->extractPages('source.pdf', [1, 3, 4, 5, 8], 'result.pdf');

    Process::assertRan(fn (PendingProcess $process): bool => $process->command === [
        'qpdf', '--empty', '--pages', 'source.pdf', '1,3,4,5,8', '--', 'result.pdf',
    ]);
});

it('maps semantic rotations to controlled relative qpdf arguments', function () {
    Process::fake(['*' => Process::sequence()
        ->push(Process::result(output: 'qpdf version 12'))
        ->push(Process::result())]);

    (new QpdfProcessor)->rotatePages('source.pdf', 'counterclockwise', [1, 3, 4], 'rotated.pdf');

    Process::assertRan(fn (PendingProcess $process): bool => $process->command === [
        'qpdf', 'source.pdf', '--rotate=-90:1,3,4', 'rotated.pdf',
    ]);
});

it('passes decryption passwords over stdin instead of argv', function () {
    Process::fake(['*' => Process::result(output: 'qpdf version 12')]);

    (new QpdfProcessor)->decrypt('encrypted.pdf', 'result.pdf', 'open sesame');

    Process::assertRan(fn (PendingProcess $process): bool => $process->command === [
        'qpdf', '--password-file=-', '--decrypt', 'encrypted.pdf', 'result.pdf',
    ] && $process->input === "open sesame\n");
});

it('passes protection passwords over stdin arguments instead of argv', function () {
    Process::fake(['*' => Process::result(output: 'qpdf version 12')]);

    (new QpdfProcessor)->protect('input.pdf', 'output.pdf', 'user-pass', 'owner-pass');

    Process::assertRan(function (PendingProcess $process): bool {
        if ($process->command !== ['qpdf', '@-']) {
            return false;
        }

        expect($process->input)->toContain('--user-password=user-pass')
            ->and($process->input)->toContain('--owner-password=owner-pass');

        return true;
    });
});
