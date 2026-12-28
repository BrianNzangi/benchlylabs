<?php

use App\Services\Tools\ToolOperation;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

function jpgUpload(string $fixture, ?string $name = null): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name ?? basename($fixture), file_get_contents(base_path('tests/Fixtures/'.$fixture)));
}

function inspectJpgOperation(TestCase $test, array $fixtures): array
{
    $response = $test->from('/workspace/from-jpg')->post('/pdf/from-jpg/inspect', [
        'files' => array_map(fn (string $fixture): UploadedFile => jpgUpload($fixture), $fixtures),
    ]);
    $response->assertRedirect('/workspace/from-jpg')->assertSessionHasNoErrors();

    return session('jpgToPdfInspection');
}

it('renders the operational JPG to PDF page with configured limits', function () {
    $this->get('/workspace/from-jpg')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/from-jpg')
        ->where('limits.maxImages', 50)
        ->where('limits.maxFileSizeBytes', 50 * 1024 * 1024)
        ->where('limits.maxOperationSizeBytes', 100 * 1024 * 1024));
});

it('inspects one or multiple real JPEGs into controlled private operation items', function () {
    Storage::fake('tools');

    $inspection = inspectJpgOperation($this, ['jpg-to-pdf-one.jpg', 'jpg-to-pdf-two.jpg']);

    expect($inspection['images'])->toHaveCount(2)
        ->and(array_column($inspection['images'], 'id'))->toBe(['image-1', 'image-2'])
        ->and($inspection['images'][0])->toMatchArray(['name' => 'jpg-to-pdf-one.jpg', 'width' => 640, 'height' => 480, 'orientation' => 1])
        ->and(strlen($inspection['capability']))->toBe(64);
    $metadata = Storage::disk('tools')->json($inspection['operation'].'/operation.json');
    expect($metadata)->toHaveKey('processing_capability_hash')->not->toHaveKey('processing_capability');
    Storage::disk('tools')->assertExists($inspection['operation'].'/input/image-001.jpg');
});

it('rejects fake corrupt and non-JPEG uploads', function (UploadedFile $file) {
    Storage::fake('tools');

    $this->from('/workspace/from-jpg')->post('/pdf/from-jpg/inspect', ['files' => [$file]])
        ->assertRedirect('/workspace/from-jpg')
        ->assertSessionHasErrors(['files.0']);
})->with([
    'fake jpg' => fn () => UploadedFile::fake()->createWithContent('fake.jpg', 'not an image'),
    'truncated jpg' => fn () => UploadedFile::fake()->createWithContent('broken.jpg', substr(file_get_contents(base_path('tests/Fixtures/jpg-to-pdf-one.jpg')), 0, -20)),
    'PNG renamed jpg' => function () {
        $image = imagecreatetruecolor(10, 10);
        ob_start();
        imagepng($image);
        $contents = ob_get_clean();
        imagedestroy($image);

        return UploadedFile::fake()->createWithContent('renamed.jpg', $contents);
    },
]);

it('enforces image dimension and aggregate pixel limits', function () {
    Storage::fake('tools');
    config(['pdf.jpg_to_pdf.max_width' => 500]);

    $this->from('/workspace/from-jpg')->post('/pdf/from-jpg/inspect', ['files' => [jpgUpload('jpg-to-pdf-one.jpg')]])
        ->assertRedirect('/workspace/from-jpg')
        ->assertSessionHasErrors(['files.0' => 'One or more JPG images are too large to process safely.']);

    config(['pdf.jpg_to_pdf.max_width' => 10000, 'pdf.jpg_to_pdf.max_total_pixels' => 640 * 480]);
    $this->from('/workspace/from-jpg')->post('/pdf/from-jpg/inspect', ['files' => [jpgUpload('jpg-to-pdf-one.jpg'), jpgUpload('jpg-to-pdf-two.jpg')]])
        ->assertRedirect('/workspace/from-jpg')
        ->assertSessionHasErrors(['files' => 'The combined image dimensions are too large to process safely.']);
});

it('creates a valid ordered PDF and downloads it with private headers', function () {
    Storage::fake('tools');
    $inspection = inspectJpgOperation($this, ['jpg-to-pdf-one.jpg', 'jpg-to-pdf-two.jpg', 'jpg-to-pdf-three.jpg']);

    $response = $this->from('/workspace/from-jpg')->post('/pdf/from-jpg/process', [
        'operation' => $inspection['operation'],
        'capability' => $inspection['capability'],
        'order' => ['image-3', 'image-1', 'image-2'],
        'page_size' => 'a4',
        'orientation' => 'auto',
    ])->assertRedirect('/workspace/from-jpg')->assertSessionHasNoErrors()->assertSessionHas('jpgToPdfResult');
    $result = session('jpgToPdfResult');

    expect($result)->toMatchArray(['filename' => 'jpg-to-pdf-one.pdf', 'pageCount' => 3]);
    $this->get($result['downloadUrl'])
        ->assertDownload('jpg-to-pdf-one.pdf')
        ->assertHeader('content-type', 'application/pdf')
        ->assertHeader('cache-control', 'no-store, private')
        ->assertHeader('x-content-type-options', 'nosniff');
});

it('rejects missing duplicate unknown and foreign image order before consuming the capability', function (array $order, string $errorKey) {
    Storage::fake('tools');
    $inspection = inspectJpgOperation($this, ['jpg-to-pdf-one.jpg', 'jpg-to-pdf-two.jpg']);

    $this->from('/workspace/from-jpg')->post('/pdf/from-jpg/process', [
        'operation' => $inspection['operation'],
        'capability' => $inspection['capability'],
        'order' => $order,
        'page_size' => 'fit',
        'orientation' => 'auto',
    ])->assertRedirect('/workspace/from-jpg')->assertSessionHasErrors([$errorKey]);

    $metadata = (new ToolOperationManager)->metadata(new ToolOperation($inspection['operation']));
    expect($metadata['status'])->toBe('inspected');
})->with([
    'missing item' => [['image-1'], 'order'],
    'duplicate item' => [['image-1', 'image-1'], 'order.0'],
    'unknown item' => [['image-1', 'image-99'], 'order'],
    'foreign-like item' => [['image-1', 'other-operation-image-2'], 'order.1'],
    'empty order' => [[], 'order'],
]);

it('rejects invalid options and arbitrary dimensions', function () {
    $this->from('/workspace/from-jpg')->post('/pdf/from-jpg/process', [
        'operation' => '11111111-1111-4111-8111-111111111111',
        'capability' => str_repeat('a', 64),
        'order' => ['image-1'],
        'page_size' => 'custom',
        'orientation' => 'sideways',
        'dpi' => 300,
        'margin' => 0,
    ])->assertRedirect('/workspace/from-jpg')->assertSessionHasErrors(['page_size', 'orientation', 'dpi', 'margin']);
});

it('requires an operation-bound capability and applies separate creation throttling', function () {
    Storage::fake('tools');
    $inspection = inspectJpgOperation($this, ['jpg-to-pdf-one.jpg']);

    $this->from('/workspace/from-jpg')->post('/pdf/from-jpg/process', [
        'operation' => $inspection['operation'],
        'capability' => str_repeat('x', 64),
        'order' => ['image-1'],
        'page_size' => 'fit',
        'orientation' => 'auto',
    ])->assertRedirect('/workspace/from-jpg')->assertSessionHasErrors(['order']);

    $routes = collect(app('router')->getRoutes());
    expect($routes->first(fn ($route) => $route->getName() === 'pdf.from-jpg.inspect')->gatherMiddleware())->toContain('throttle:tools')
        ->and($routes->first(fn ($route) => $route->getName() === 'pdf.from-jpg.process')->gatherMiddleware())->toContain('throttle:pdf-create');
});
