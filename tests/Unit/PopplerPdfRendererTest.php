<?php

use App\Services\Pdf\PopplerPdfRenderer;
use Illuminate\Contracts\Process\ProcessResult;
use Illuminate\Process\PendingProcess;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;

it('uses structured bounded pdftoppm arguments and groups contiguous selections', function () {
    config([
        'pdf.renderer.binary' => 'pdftoppm-test',
        'pdf.renderer.info_binary' => 'pdfinfo-test',
        'pdf.renderer.timeout_seconds' => 17,
        'pdf.renderer.max_dimension' => 9000,
        'pdf.renderer.max_pixels' => 40000000,
    ]);
    Process::fake(function (PendingProcess $process) {
        $createJpeg = function (string $path): void {
            $image = imagecreatetruecolor(8, 6);
            imagefill($image, 0, 0, imagecolorallocate($image, 255, 255, 255));
            imagejpeg($image, $path, 85);
            imagedestroy($image);
        };
        $command = $process->command;
        if ($command[0] === 'pdfinfo-test') {
            $first = (int) $command[array_search('-f', $command, true) + 1];
            $last = (int) $command[array_search('-l', $command, true) + 1];
            $lines = array_map(fn (int $page): string => "Page {$page} size: 612 x 792 pts", range($first, $last));

            return Process::result(output: implode("\n", $lines));
        }
        $prefix = $command[array_key_last($command)];
        $first = (int) $command[array_search('-f', $command, true) + 1];
        $last = (int) $command[array_search('-l', $command, true) + 1];
        if ($first === $last) {
            $createJpeg($prefix.'.jpg');
        } else {
            foreach (range($first, $last) as $page) {
                $createJpeg($prefix."-{$page}.jpg");
            }
        }

        return Process::result();
    });
    $directory = storage_path('framework/testing/poppler-'.uniqid());

    try {
        $outputs = (new PopplerPdfRenderer)->render('source.pdf', $directory, [1, 3, 4, 8], 200, 90);

        expect(array_keys($outputs))->toBe([1, 3, 4, 8]);
        Process::assertRanTimes(fn (PendingProcess $process, ProcessResult $result): bool => $process->command[0] === 'pdftoppm-test' && $process->timeout === 17 && in_array('-jpegopt', $process->command, true) && in_array('quality=90,progressive=y,optimize=y', $process->command, true), 3);
    } finally {
        File::deleteDirectory($directory);
    }
});
