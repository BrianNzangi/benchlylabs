<?php

use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Storage;

it('downloads controlled split PDFs and ZIP archives with private headers', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    Storage::disk('tools')->put($operation->outputPath('result-001.pdf'), '%PDF-result');
    Storage::disk('tools')->put($operation->outputPath('split-pdf.zip'), 'zip-result');
    $token = $manager->completeOutputs($operation, [
        'result-1' => ['path' => 'result-001.pdf', 'name' => 'pages-1-2.pdf', 'type' => 'application/pdf', 'size' => 11, 'pageCount' => 2],
        'all' => ['path' => 'split-pdf.zip', 'name' => 'split-pdf.zip', 'type' => 'application/zip', 'size' => 10, 'pageCount' => null],
    ]);

    $this->get(route('tools.download.output', [$operation->id, $token, 'result-1']))
        ->assertDownload('pages-1-2.pdf')->assertHeader('content-type', 'application/pdf')->assertHeader('x-content-type-options', 'nosniff');
    $this->get(route('tools.download.output', [$operation->id, $token, 'all']))
        ->assertDownload('split-pdf.zip')->assertHeader('content-type', 'application/zip')->assertHeader('cache-control', 'no-store, private');
    $this->get('/tools/download/'.$operation->id.'/'.$token.'/result-999')->assertNotFound();
    $this->get('/tools/download/'.$operation->id.'/'.$token.'/../operation.json')->assertNotFound();
});
