<?php

namespace App\Services\Pdf;

use App\Services\Pdf\Exceptions\PdfProcessingException;
use DOMDocument;
use DOMXPath;
use ZipArchive;

final class DocxInspector
{
    private const REQUIRED_PARTS = ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/styles.xml'];

    public function inspect(string $path): DocxInspection
    {
        if (! is_file($path) || filesize($path) < 1) {
            throw new PdfProcessingException('The Word document is empty.');
        }

        $zip = new ZipArchive;
        if ($zip->open($path, ZipArchive::RDONLY) !== true) {
            throw new PdfProcessingException('This file is not a valid DOCX package.');
        }

        try {
            return $this->inspectArchive($zip);
        } finally {
            $zip->close();
        }
    }

    private function inspectArchive(ZipArchive $zip): DocxInspection
    {
        if ($zip->numFiles > config('documents.docx.max_archive_entries')) {
            throw new PdfProcessingException('The DOCX package contains too many archive entries.');
        }

        $expandedBytes = 0;
        $compressedBytes = 0;
        $mediaBytes = 0;
        $mediaCount = 0;
        $names = [];
        $hasHeadersOrFooters = false;

        for ($index = 0; $index < $zip->numFiles; $index++) {
            $stat = $zip->statIndex($index);
            $name = str_replace('\\', '/', (string) ($stat['name'] ?? ''));
            $normalized = strtolower($name);
            $size = (int) ($stat['size'] ?? 0);
            $compressed = (int) ($stat['comp_size'] ?? 0);

            if ($this->unsafePath($name) || isset($names[$normalized])) {
                throw new PdfProcessingException('The DOCX package contains an unsafe or duplicate archive path.');
            }
            $names[$normalized] = true;
            $expandedBytes += $size;
            $compressedBytes += $compressed;

            if ($this->activeContent($normalized)) {
                throw new PdfProcessingException('The DOCX package contains unsupported active or embedded content.');
            }

            if (str_starts_with($normalized, 'word/media/') && ! str_ends_with($normalized, '/')) {
                $mediaCount++;
                $mediaBytes += $size;
                if ($size > config('documents.docx.max_media_file_size_mb') * 1024 * 1024) {
                    throw new PdfProcessingException('An embedded DOCX image exceeds the allowed size.');
                }
                $this->validateImage($zip, $name);
            }

            $hasHeadersOrFooters = $hasHeadersOrFooters || preg_match('#\Aword/(?:header|footer)\d*\.xml\z#i', $name) === 1;
        }

        $this->validateLimits($expandedBytes, $compressedBytes, $mediaCount, $mediaBytes);
        foreach (self::REQUIRED_PARTS as $part) {
            if ($zip->locateName($part) === false) {
                throw new PdfProcessingException('The DOCX package is missing a required Open XML part.');
            }
        }

        $contentTypes = $this->xml($zip, '[Content_Types].xml');
        if (preg_match('/macroEnabled|vbaProject|activeX|oleObject/i', $contentTypes->saveXML() ?: '') === 1) {
            throw new PdfProcessingException('The DOCX package declares unsupported active content.');
        }

        for ($index = 0; $index < $zip->numFiles; $index++) {
            $stat = $zip->statIndex($index);
            $name = (string) ($stat['name'] ?? '');
            if (str_ends_with(strtolower($name), '.xml') || str_ends_with(strtolower($name), '.rels')) {
                $document = $this->xml($zip, $name);
                if (str_ends_with(strtolower($name), '.rels')) {
                    $this->validateRelationships($document, $name);
                }
            }
        }

        $document = $this->xml($zip, 'word/document.xml');
        $xml = $document->saveXML() ?: '';
        if (preg_match('/\bDDE(?:AUTO)?\b/i', $xml) === 1) {
            throw new PdfProcessingException('The DOCX package contains an unsafe field instruction.');
        }
        $xpath = new DOMXPath($document);
        $xpath->registerNamespace('w', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main');
        $characters = mb_strlen(preg_replace('/\s+/u', '', implode('', array_map(static fn ($node): string => $node->textContent, iterator_to_array($xpath->query('//w:t') ?: [])))) ?? '');

        return new DocxInspection($zip->numFiles, $expandedBytes, $characters, $mediaCount, $mediaBytes, $xpath->query('//w:tbl')?->length > 0, $mediaCount > 0, $hasHeadersOrFooters);
    }

    private function unsafePath(string $name): bool
    {
        return $name === '' || str_contains("/$name/", '/../') || str_starts_with($name, '/') || preg_match('/\A[A-Za-z]:\//', $name) === 1 || str_starts_with($name, '//') || str_contains($name, "\0");
    }

    private function activeContent(string $name): bool
    {
        return str_contains($name, 'vbaproject') || str_starts_with($name, 'word/activex/') || str_starts_with($name, 'word/embeddings/') || preg_match('/\.(?:exe|dll|com|bat|cmd|ps1|js|vbs|msi|zip)\z/i', $name) === 1;
    }

    private function validateLimits(int $expanded, int $compressed, int $mediaCount, int $mediaBytes): void
    {
        if ($expanded > config('documents.docx.max_expanded_size_mb') * 1024 * 1024 || $mediaBytes > config('documents.docx.max_media_total_size_mb') * 1024 * 1024 || $mediaCount > config('documents.docx.max_media_files')) {
            throw new PdfProcessingException('The DOCX package exceeds safe expanded-content limits.');
        }
        if ($compressed > 0 && $expanded / $compressed > config('documents.docx.max_compression_ratio')) {
            throw new PdfProcessingException('The DOCX package has an unsafe compression ratio.');
        }
    }

    private function validateImage(ZipArchive $zip, string $name): void
    {
        $bytes = $zip->getFromName($name);
        $info = is_string($bytes) ? @getimagesizefromstring($bytes) : false;
        if ($info === false) {
            throw new PdfProcessingException('The DOCX package contains invalid embedded media.');
        }
        [$width, $height] = $info;
        if ($width > config('documents.docx.max_media_dimension') || $height > config('documents.docx.max_media_dimension') || $width * $height > config('documents.docx.max_media_pixels')) {
            throw new PdfProcessingException('An embedded DOCX image exceeds the allowed dimensions.');
        }
    }

    private function xml(ZipArchive $zip, string $name): DOMDocument
    {
        $contents = $zip->getFromName($name);
        if (! is_string($contents) || strlen($contents) > config('documents.docx.max_xml_size_mb') * 1024 * 1024 || stripos($contents, '<!DOCTYPE') !== false || stripos($contents, '<!ENTITY') !== false) {
            throw new PdfProcessingException('The DOCX package contains unsafe or invalid XML.');
        }
        $document = new DOMDocument;
        if (! @$document->loadXML($contents, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING | LIBXML_COMPACT)) {
            throw new PdfProcessingException('The DOCX package contains malformed XML.');
        }

        return $document;
    }

    private function validateRelationships(DOMDocument $document, string $relationshipPart): void
    {
        foreach ($document->getElementsByTagName('Relationship') as $relationship) {
            $targetMode = strtolower($relationship->getAttribute('TargetMode'));
            $type = strtolower($relationship->getAttribute('Type'));
            $target = $relationship->getAttribute('Target');
            if ($targetMode !== 'external') {
                $this->validateInternalRelationshipTarget($relationshipPart, $target);

                continue;
            }
            $scheme = strtolower((string) parse_url($target, PHP_URL_SCHEME));
            if (! str_ends_with($type, '/hyperlink') || ! in_array($scheme, ['http', 'https', 'mailto'], true)) {
                throw new PdfProcessingException('The DOCX package contains an unsafe external relationship.');
            }
        }
    }

    private function validateInternalRelationshipTarget(string $relationshipPart, string $target): void
    {
        $target = rawurldecode(str_replace('\\', '/', $target));
        if ($target === '' || str_starts_with($target, '/') || str_starts_with($target, '//') || preg_match('/\A[A-Za-z]:\//', $target) === 1 || parse_url($target, PHP_URL_SCHEME) !== null) {
            throw new PdfProcessingException('The DOCX package contains an unsafe relationship target.');
        }

        $marker = '/_rels/';
        $position = strpos(str_replace('\\', '/', $relationshipPart), $marker);
        $base = $position === false ? '' : substr($relationshipPart, 0, $position);
        $segments = $base === '' ? [] : explode('/', $base);
        foreach (explode('/', $target) as $segment) {
            if ($segment === '' || $segment === '.') {
                continue;
            }
            if ($segment === '..') {
                if ($segments === []) {
                    throw new PdfProcessingException('The DOCX package contains an unsafe relationship target.');
                }
                array_pop($segments);

                continue;
            }
            $segments[] = $segment;
        }
    }
}
