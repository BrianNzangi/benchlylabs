<?php

use App\Services\Pdf\JpegInspector;
use App\Services\Pdf\NativeJpegPdfCreator;
use Illuminate\Support\Facades\File;

it('reads JPEG dimensions and EXIF orientation without decoding the image', function () {
    $inspector = new JpegInspector;

    $normal = $inspector->inspect(base_path('tests/Fixtures/jpg-to-pdf-portrait.jpg'));
    $rotated = $inspector->inspect(base_path('tests/Fixtures/jpg-to-pdf-exif-90.jpg'));

    expect([$normal->width, $normal->height, $normal->orientation])->toBe([600, 900, 1])
        ->and([$rotated->width, $rotated->height, $rotated->orientation])->toBe([800, 500, 6])
        ->and([$rotated->intendedWidth(), $rotated->intendedHeight()])->toBe([500, 800]);
});

it('embeds original JPEG streams and writes deterministic Fit A4 and Letter page geometry', function () {
    $directory = storage_path('framework/testing/native-jpeg-pdf-'.uniqid());
    File::ensureDirectoryExists($directory);
    $inspector = new JpegInspector;
    $creator = new NativeJpegPdfCreator;
    $portrait = base_path('tests/Fixtures/jpg-to-pdf-portrait.jpg');
    $landscape = base_path('tests/Fixtures/jpg-to-pdf-landscape.jpg');
    $images = [
        ['path' => $portrait, 'inspection' => $inspector->inspect($portrait)],
        ['path' => $landscape, 'inspection' => $inspector->inspect($landscape)],
    ];

    try {
        $creator->create($images, $directory.'/fit.pdf', 'fit', 'auto');
        $creator->create($images, $directory.'/a4.pdf', 'a4', 'auto');
        $creator->create([$images[1]], $directory.'/letter.pdf', 'letter', 'portrait');

        $fit = file_get_contents($directory.'/fit.pdf');
        $a4 = file_get_contents($directory.'/a4.pdf');
        $letter = file_get_contents($directory.'/letter.pdf');
        expect($fit)->toContain('/MediaBox [0 0 450 675]')
            ->and($fit)->toContain('/MediaBox [0 0 675 450]')
            ->and($a4)->toContain('/MediaBox [0 0 595.276 841.89]')
            ->and($a4)->toContain('/MediaBox [0 0 841.89 595.276]')
            ->and($letter)->toContain('/MediaBox [0 0 612 792]')
            ->and(substr_count($fit, '/Filter /DCTDecode'))->toBe(2)
            ->and(filesize($directory.'/fit.pdf'))->toBeGreaterThan(filesize($portrait) + filesize($landscape));
    } finally {
        File::deleteDirectory($directory);
    }
});

it('writes EXIF rotation as a PDF placement transform without recompressing JPEG data', function () {
    $directory = storage_path('framework/testing/native-jpeg-exif-'.uniqid());
    File::ensureDirectoryExists($directory);
    $path = base_path('tests/Fixtures/jpg-to-pdf-exif-90.jpg');
    $inspection = (new JpegInspector)->inspect($path);

    try {
        (new NativeJpegPdfCreator)->create([['path' => $path, 'inspection' => $inspection]], $directory.'/result.pdf', 'fit', 'auto');
        $pdf = file_get_contents($directory.'/result.pdf');

        expect($pdf)->toContain('/MediaBox [0 0 375 600]')
            ->and($pdf)->toContain('0 -600 375 0 0 600 cm')
            ->and($pdf)->toContain(file_get_contents($path));
    } finally {
        File::deleteDirectory($directory);
    }
});
