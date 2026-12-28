<?php

namespace App\Support\Pdf;

use App\Support\Pdf\Exceptions\InvalidCreatePdfDocumentException;
use Illuminate\Support\Str;

final readonly class CreatePdfDocument
{
    private const ELEMENT_TYPES = ['text', 'date', 'time', 'highlight', 'blackout', 'rectangle', 'ellipse', 'line', 'check', 'image'];

    private const TEXT_TYPES = ['text', 'date', 'time'];

    private const ALIGNMENTS = ['left', 'center', 'right'];

    private const WINANSI_NAME_PATTERN = '/\A[\x{20}-\x{7E}\x{A0}-\x{FF}\x{2013}\x{2014}\x{2018}\x{2019}\x{201A}\x{201C}\x{201D}\x{201E}\x{2020}\x{2021}\x{2022}\x{2026}\x{2030}\x{2039}\x{203A}\x{20AC}\x{2122}]+\z/u';

    private const EXTENDED_LATIN_PATTERN = '/\A[\x{20}-\x{7E}\x{A0}-\x{24F}\x{2013}\x{2014}\x{2018}\x{2019}\x{201A}\x{201C}\x{201D}\x{201E}\x{2020}\x{2021}\x{2022}\x{2026}\x{2030}\x{2039}\x{203A}\x{20AC}\x{2122}\n\t]+\z/u';

    private const BASE_KEYS = ['type', 'x', 'y', 'width', 'height', 'opacity'];

    /**
     * @param  list<array{elements: list<array<string, mixed>>}>  $pages
     */
    public function __construct(
        public string $name,
        public string $pageSize,
        public string $orientation,
        public array $pages,
        public int $elementCount,
        public int $imageCount,
        public float $pageWidth,
        public float $pageHeight,
    ) {}

    /** @param array<string, mixed> $data */
    public static function fromArray(array $data): self
    {
        self::assertKeys($data, ['name', 'pageSize', 'orientation', 'pages']);

        $name = self::name($data['name'] ?? null);
        $pageSize = $data['pageSize'] ?? null;
        if (! is_string($pageSize) || ! isset(config('pdf.create.page_sizes')[$pageSize])) {
            throw new InvalidCreatePdfDocumentException('Choose a supported page size.');
        }

        $orientation = $data['orientation'] ?? null;
        if (! in_array($orientation, ['portrait', 'landscape'], true)) {
            throw new InvalidCreatePdfDocumentException('Choose a supported page orientation.');
        }

        $size = config('pdf.create.page_sizes')[$pageSize];
        [$pageWidth, $pageHeight] = $orientation === 'landscape'
            ? [(float) $size['height'], (float) $size['width']]
            : [(float) $size['width'], (float) $size['height']];

        $pages = $data['pages'] ?? null;
        if (! is_array($pages) || ! array_is_list($pages) || $pages === []) {
            throw new InvalidCreatePdfDocumentException('Add at least one page to the document.');
        }

        if (count($pages) > config('pdf.create.max_pages')) {
            throw new InvalidCreatePdfDocumentException('The document has too many pages.');
        }

        $normalizedPages = [];
        $elementCount = 0;
        $imageCount = 0;
        foreach ($pages as $page) {
            if (! is_array($page)) {
                throw new InvalidCreatePdfDocumentException('A page in the document is invalid.');
            }

            self::assertKeys($page, ['elements']);
            $elements = $page['elements'] ?? null;
            if (! is_array($elements) || ! array_is_list($elements)) {
                throw new InvalidCreatePdfDocumentException('A page in the document is invalid.');
            }

            if (count($elements) > config('pdf.create.max_elements_per_page')) {
                throw new InvalidCreatePdfDocumentException('A page has too many elements.');
            }

            $elementCount += count($elements);
            if ($elementCount > config('pdf.create.max_elements')) {
                throw new InvalidCreatePdfDocumentException('The document has too many elements.');
            }

            $normalized = [];
            foreach ($elements as $element) {
                if (! is_array($element)) {
                    throw new InvalidCreatePdfDocumentException('An element in the document is invalid.');
                }

                $value = self::element($element, $pageWidth, $pageHeight);
                if ($value['type'] === 'image') {
                    $imageCount++;
                }
                $normalized[] = $value;
            }

            $normalizedPages[] = ['elements' => $normalized];
        }

        return new self($name, $pageSize, $orientation, $normalizedPages, $elementCount, $imageCount, $pageWidth, $pageHeight);
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'pageSize' => $this->pageSize,
            'orientation' => $this->orientation,
            'pageWidth' => $this->pageWidth,
            'pageHeight' => $this->pageHeight,
            'pages' => $this->pages,
        ];
    }

    public function safeDownloadName(): string
    {
        $base = pathinfo(str_replace(["\r", "\n", '\\', '/'], '', $this->name), PATHINFO_FILENAME);
        $base = Str::slug($base ?: 'document');

        return Str::limit($base, 100, '').'.pdf';
    }

    /** @param array<string, mixed> $element @return array<string, mixed> */
    private static function element(array $element, float $pageWidth, float $pageHeight): array
    {
        $type = $element['type'] ?? null;
        if (! is_string($type) || ! in_array($type, self::ELEMENT_TYPES, true)) {
            throw new InvalidCreatePdfDocumentException('An element in the document is not supported.');
        }

        $allowed = match ($type) {
            'text', 'date', 'time' => [...self::BASE_KEYS, 'text', 'fontFamily', 'fontSize', 'bold', 'italic', 'color', 'align', 'lineHeight'],
            'rectangle', 'ellipse' => [...self::BASE_KEYS, 'fill', 'stroke', 'strokeWidth'],
            'line' => [...self::BASE_KEYS, 'stroke', 'strokeWidth'],
            'check' => [...self::BASE_KEYS, 'stroke', 'strokeWidth'],
            'image' => [...self::BASE_KEYS, 'image'],
            'highlight', 'blackout' => [...self::BASE_KEYS, 'fill'],
            default => self::BASE_KEYS,
        };
        self::assertKeys($element, $allowed);

        $x = self::number($element['x'] ?? null, 0, $pageWidth, 'An element is outside the page.');
        $y = self::number($element['y'] ?? null, 0, $pageHeight, 'An element is outside the page.');
        $width = self::number($element['width'] ?? null, 0, $pageWidth, 'An element is outside the page.');
        $height = self::number($element['height'] ?? null, 0, $pageHeight, 'An element is outside the page.');

        if (($type === 'line' && $width + $height <= 0) || ($type !== 'line' && ($width <= 0 || $height <= 0))) {
            throw new InvalidCreatePdfDocumentException('An element has an invalid size.');
        }

        if ($x + $width > $pageWidth + 0.01 || $y + $height > $pageHeight + 0.01) {
            throw new InvalidCreatePdfDocumentException('An element is outside the page.');
        }

        $normalized = [
            'type' => $type,
            'x' => $x,
            'y' => $y,
            'width' => $width,
            'height' => $height,
            'opacity' => self::number($element['opacity'] ?? 1, 0.05, 1, 'An element has an invalid opacity.'),
        ];

        if (in_array($type, self::TEXT_TYPES, true)) {
            $text = $element['text'] ?? null;
            if (! is_string($text)) {
                throw new InvalidCreatePdfDocumentException('Enter text for each text element.');
            }

            $text = trim(str_replace(["\r\n", "\r"], "\n", $text));
            if ($text === '' || mb_strlen($text) > config('pdf.create.max_text_length')) {
                throw new InvalidCreatePdfDocumentException('Text elements must contain between 1 and '.config('pdf.create.max_text_length').' characters.');
            }

            if (preg_match(self::EXTENDED_LATIN_PATTERN, $text) !== 1) {
                throw new InvalidCreatePdfDocumentException('Use extended Latin letters, numbers, spaces and punctuation only.');
            }

            $fontFamily = $element['fontFamily'] ?? 'helvetica';
            if (! is_string($fontFamily) || ! isset(config('pdf.create.font_families')[$fontFamily])) {
                throw new InvalidCreatePdfDocumentException('Choose a supported font.');
            }

            if ($fontFamily === 'helvetica' && preg_match('/\A[\x{20}-\x{7E}\x{A0}-\x{FF}\x{2013}\x{2014}\x{2018}\x{2019}\x{201A}\x{201C}\x{201D}\x{201E}\x{2020}\x{2021}\x{2022}\x{2026}\x{2030}\x{2039}\x{203A}\x{20AC}\x{2122}\n\t]+\z/u', $text) !== 1) {
                throw new InvalidCreatePdfDocumentException('Use printable Latin-1 letters, numbers, spaces and punctuation only.');
            }

            $fontSize = $element['fontSize'] ?? 14;
            if ((! is_int($fontSize) && ! (is_float($fontSize) && floor($fontSize) === $fontSize)) || $fontSize < 6 || $fontSize > 96) {
                throw new InvalidCreatePdfDocumentException('Choose a valid font size.');
            }
            $fontSize = (int) $fontSize;

            $normalized += [
                'text' => $text,
                'fontFamily' => $fontFamily,
                'fontSize' => $fontSize,
                'bold' => self::boolean($element['bold'] ?? false),
                'italic' => self::boolean($element['italic'] ?? false),
                'color' => self::color($element['color'] ?? '#111827', false),
                'align' => self::alignment($element['align'] ?? 'left'),
                'lineHeight' => self::number($element['lineHeight'] ?? 1.3, 1, 2, 'Choose a valid line height.'),
            ];
        }

        if (in_array($type, ['rectangle', 'ellipse'], true)) {
            $normalized += [
                'fill' => self::color($element['fill'] ?? 'none', true),
                'stroke' => self::color($element['stroke'] ?? '#111827', true),
                'strokeWidth' => self::number($element['strokeWidth'] ?? 2, 0, 12, 'Choose a valid stroke width.'),
            ];
        }

        if (in_array($type, ['line', 'check'], true)) {
            $normalized += [
                'stroke' => self::color($element['stroke'] ?? ($type === 'check' ? '#16a34a' : '#111827'), false),
                'strokeWidth' => self::number($element['strokeWidth'] ?? ($type === 'check' ? 3 : 2), 0.5, 12, 'Choose a valid stroke width.'),
            ];
        }

        if ($type === 'highlight') {
            $normalized['fill'] = self::fixedColor(config('pdf.create.highlight_color'));
        }

        if ($type === 'blackout') {
            $normalized['fill'] = self::fixedColor(config('pdf.create.blackout_color'));
        }

        if ($type === 'image') {
            $index = $element['image'] ?? null;
            if (! is_int($index) || $index < 0 || $index >= config('pdf.create.max_images')) {
                throw new InvalidCreatePdfDocumentException('An image reference is invalid.');
            }
            $normalized['image'] = $index;
        }

        return $normalized;
    }

    /** @param array<string, mixed> $value @param list<string> $allowed */
    private static function assertKeys(array $value, array $allowed): void
    {
        if (array_diff(array_keys($value), $allowed) !== []) {
            throw new InvalidCreatePdfDocumentException('The document contains unsupported fields.');
        }
    }

    private static function name(mixed $value): string
    {
        if (! is_string($value)) {
            throw new InvalidCreatePdfDocumentException('Enter a document name.');
        }

        $name = trim(str_replace(["\r", "\n", "\t"], ' ', $value));
        if ($name === '' || mb_strlen($name) > config('pdf.create.max_name_length') || preg_match(self::WINANSI_NAME_PATTERN, $name) !== 1) {
            throw new InvalidCreatePdfDocumentException('Enter a valid document name.');
        }

        return $name;
    }

    private static function number(mixed $value, float $min, float $max, string $message): float
    {
        if (! is_int($value) && ! is_float($value)) {
            throw new InvalidCreatePdfDocumentException($message);
        }

        $number = (float) $value;
        if (! is_finite($number) || $number < $min || $number > $max) {
            throw new InvalidCreatePdfDocumentException($message);
        }

        return round($number, 2);
    }

    private static function boolean(mixed $value): bool
    {
        if (! is_bool($value)) {
            throw new InvalidCreatePdfDocumentException('A text style value is invalid.');
        }

        return $value;
    }

    private static function color(mixed $value, bool $allowNone): string
    {
        if (! is_string($value)) {
            throw new InvalidCreatePdfDocumentException('Choose a valid color.');
        }

        $color = strtolower($value);
        if ($allowNone && $color === 'none') {
            return $color;
        }

        if (! in_array($color, (array) config('pdf.create.colors'), true)) {
            throw new InvalidCreatePdfDocumentException('Choose a valid color.');
        }

        return $color;
    }

    private static function fixedColor(mixed $value): string
    {
        if (! is_string($value) || preg_match('/\A#[0-9a-f]{6}\z/', strtolower($value)) !== 1) {
            throw new InvalidCreatePdfDocumentException('Choose a valid color.');
        }

        return strtolower($value);
    }

    private static function alignment(mixed $value): string
    {
        if (! is_string($value) || ! in_array($value, self::ALIGNMENTS, true)) {
            throw new InvalidCreatePdfDocumentException('Choose a valid text alignment.');
        }

        return $value;
    }
}
