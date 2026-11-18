<?php

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\JpegInspector;
use App\Services\Pdf\NativeJpegPdfCreator;
use App\Services\Pdf\PopplerPdfRenderer;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;

function jpegPdfImages(array $names): array
{
    $inspector = new JpegInspector;

    return array_map(function (string $name) use ($inspector): array {
        $path = base_path('tests/Fixtures/'.$name);

        return ['path' => $path, 'inspection' => $inspector->inspect($path)];
    }, $names);
}

function sampledRgb(string $path): array
{
    $image = imagecreatefromjpeg($path);
    $color = imagecolorat($image, (int) (imagesx($image) * 0.2), (int) (imagesy($image) * 0.2));
    imagedestroy($image);

    return [($color >> 16) & 0xFF, ($color >> 8) & 0xFF, $color & 0xFF];
}

it('round trips reordered Fit A4 Letter and EXIF-oriented images through real Poppler', function () {
    $version = Process::run([(string) config('pdf.renderer.binary'), '-v']);
    if ($version->failed()) {
        $this->markTestSkipped('The configured Poppler binary is unavailable.');
    }

    $root = storage_path('framework/testing/real-jpg-to-pdf-'.uniqid());
    File::ensureDirectoryExists($root);
    $creator = new NativeJpegPdfCreator;
    $renderer = new PopplerPdfRenderer;

    try {
        $ordered = jpegPdfImages(['jpg-to-pdf-three.jpg', 'jpg-to-pdf-one.jpg', 'jpg-to-pdf-two.jpg']);
        $creator->create($ordered, $root.'/reordered.pdf', 'fit', 'auto');
        $inspection = app(PdfProcessor::class)->inspect($root.'/reordered.pdf');
        $rendered = $renderer->render($root.'/reordered.pdf', $root.'/reordered-render', [1, 2, 3], 72, 90);

        expect($inspection->valid)->toBeTrue()
            ->and($inspection->encrypted)->toBeFalse()
            ->and($inspection->pageCount)->toBe(3)
            ->and(array_keys($rendered))->toBe([1, 2, 3]);
        foreach ([[233, 213, 255], [254, 226, 226], [254, 243, 199]] as $index => $expected) {
            $actual = sampledRgb($rendered[$index + 1]);
            expect(abs($actual[0] - $expected[0]))->toBeLessThan(18)
                ->and(abs($actual[1] - $expected[1]))->toBeLessThan(18)
                ->and(abs($actual[2] - $expected[2]))->toBeLessThan(18);
        }

        $exif = jpegPdfImages(['jpg-to-pdf-exif-90.jpg']);
        $creator->create($exif, $root.'/exif.pdf', 'fit', 'auto');
        $exifRender = $renderer->render($root.'/exif.pdf', $root.'/exif-render', [1], 72, 90);
        $exifDimensions = getimagesize($exifRender[1]);
        expect([$exifDimensions[0], $exifDimensions[1]])->toBe([375, 600]);

        $portraitLandscape = jpegPdfImages(['jpg-to-pdf-portrait.jpg', 'jpg-to-pdf-landscape.jpg']);
        $creator->create($portraitLandscape, $root.'/a4.pdf', 'a4', 'auto');
        $a4Render = $renderer->render($root.'/a4.pdf', $root.'/a4-render', [1, 2], 72, 90);
        $a4Portrait = getimagesize($a4Render[1]);
        $a4Landscape = getimagesize($a4Render[2]);
        expect([$a4Portrait[0], $a4Portrait[1]])->toBe([596, 842])
            ->and([$a4Landscape[0], $a4Landscape[1]])->toBe([842, 596]);

        $creator->create([$portraitLandscape[1]], $root.'/letter.pdf', 'letter', 'portrait');
        $letterRender = $renderer->render($root.'/letter.pdf', $root.'/letter-render', [1], 72, 90);
        $letterDimensions = getimagesize($letterRender[1]);
        expect([$letterDimensions[0], $letterDimensions[1]])->toBe([612, 792]);
    } finally {
        File::deleteDirectory($root);
    }
});
