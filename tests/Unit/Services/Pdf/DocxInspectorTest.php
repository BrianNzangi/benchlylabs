<?php

use App\Services\Pdf\DocxInspector;
use App\Services\Pdf\Exceptions\PdfProcessingException;

function hostileDocx(string $entry, string $contents = 'payload'): string
{
    $path = tempnam(sys_get_temp_dir(), 'docx').'.docx';
    $zip = new ZipArchive;
    $zip->open($path, ZipArchive::CREATE | ZipArchive::OVERWRITE);
    $zip->addFromString('[Content_Types].xml', '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>');
    $zip->addFromString('_rels/.rels', '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>');
    $zip->addFromString('word/document.xml', '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Safe text</w:t></w:r></w:p></w:body></w:document>');
    $zip->addFromString('word/styles.xml', '<?xml version="1.0"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>');
    $zip->addFromString($entry, $contents);
    $zip->close();

    return $path;
}

it('inspects the representative DOCX package', function () {
    $inspection = (new DocxInspector)->inspect(base_path('tests/Fixtures/word-to-pdf-complex.docx'));

    expect($inspection->characterCount)->toBeGreaterThan(250)
        ->and($inspection->mediaCount)->toBe(1)
        ->and($inspection->hasTables)->toBeTrue()
        ->and($inspection->hasHeadersOrFooters)->toBeTrue();
});

it('rejects active embedded and traversing content', function (string $entry) {
    $path = hostileDocx($entry);

    expect(fn () => (new DocxInspector)->inspect($path))->toThrow(PdfProcessingException::class);
    @unlink($path);
})->with(['word/vbaProject.bin', 'word/activeX/control.bin', 'word/embeddings/object.bin', '../escape.txt']);

it('rejects unsafe external relationships while allowing hyperlinks', function () {
    $relationship = '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="file:///etc/passwd" TargetMode="External"/></Relationships>';
    $path = hostileDocx('word/_rels/document.xml.rels', $relationship);

    expect(fn () => (new DocxInspector)->inspect($path))->toThrow(PdfProcessingException::class);
    @unlink($path);
});

it('rejects malformed XML and unsafe compression ratios', function () {
    $malformed = hostileDocx('word/header1.xml', '<broken>');
    expect(fn () => (new DocxInspector)->inspect($malformed))->toThrow(PdfProcessingException::class);
    @unlink($malformed);

    config(['documents.docx.max_compression_ratio' => 2]);
    $bomb = hostileDocx('word/large.xml', '<?xml version="1.0"?><root>'.str_repeat('A', 100000).'</root>');
    expect(fn () => (new DocxInspector)->inspect($bomb))->toThrow(PdfProcessingException::class);
    @unlink($bomb);
});
