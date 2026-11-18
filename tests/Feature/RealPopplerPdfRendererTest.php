<?php

use App\Services\Pdf\PopplerPdfRenderer;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;

it('renders real all-page and selected-page JPEGs at both quality presets', function () {
    $binary = (string) config('pdf.renderer.binary');
    $version = Process::run([$binary, '-v']);
    if ($version->failed()) {
        $this->markTestSkipped('The configured Poppler binary is unavailable.');
    }

    $root = storage_path('framework/testing/real-poppler-'.uniqid());
    $standardDirectory = $root.DIRECTORY_SEPARATOR.'standard';
    $highDirectory = $root.DIRECTORY_SEPARATOR.'high';

    try {
        $renderer = new PopplerPdfRenderer;
        $allPages = $renderer->render(base_path('tests/Fixtures/pdf-to-jpg-pages.pdf'), $standardDirectory, [1, 2, 3], 150, 85);
        $selectedPages = $renderer->render(base_path('tests/Fixtures/pdf-to-jpg-pages.pdf'), $highDirectory, [1, 3], 200, 90);

        expect(array_keys($allPages))->toBe([1, 2, 3])
            ->and(array_keys($selectedPages))->toBe([1, 3])
            ->and($selectedPages)->not->toHaveKey(2);

        foreach ([...array_values($allPages), ...array_values($selectedPages)] as $imagePath) {
            $info = getimagesize($imagePath);
            expect((new finfo(FILEINFO_MIME_TYPE))->file($imagePath))->toBe('image/jpeg')
                ->and($info)->not->toBeFalse()
                ->and($info[0])->toBeGreaterThan(0)
                ->and($info[1])->toBeGreaterThan(0);
        }

        $standardDimensions = getimagesize($allPages[1]);
        $highDimensions = getimagesize($selectedPages[1]);
        expect($highDimensions[0])->toBeGreaterThan($standardDimensions[0])
            ->and($highDimensions[1])->toBeGreaterThan($standardDimensions[1]);
    } finally {
        File::deleteDirectory($root);
    }
});
