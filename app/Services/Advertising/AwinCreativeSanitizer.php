<?php

namespace App\Services\Advertising;

use DOMDocument;
use DOMElement;
use Illuminate\Validation\ValidationException;

final class AwinCreativeSanitizer
{
    private const MAX_BYTES = 20480;

    /**
     * @return array{html: string, target_url: string, image_url: string, alt_text: ?string}
     */
    public function sanitize(string $html): array
    {
        $trimmed = trim($html);

        if ($trimmed === '') {
            throw $this->invalid('Paste an AWIN creative snippet.');
        }

        if (strlen($trimmed) > self::MAX_BYTES) {
            throw $this->invalid('The creative snippet must be 20 KB or smaller.');
        }

        $fields = $this->parse($trimmed);

        return [
            'html' => $this->build($fields, $fields['href']),
            'target_url' => $fields['href'],
            'image_url' => $fields['src'],
            'alt_text' => $fields['alt'],
        ];
    }

    public function sanitizeForRender(string $html, string $clickUrl): ?string
    {
        try {
            $fields = $this->parse(trim($html));
        } catch (ValidationException) {
            return null;
        }

        return $this->build($fields, $clickUrl);
    }

    /**
     * @return array{href: string, src: string, alt: ?string, width: ?int, height: ?int, border: ?int}
     */
    private function parse(string $html): array
    {
        if ($html === '') {
            throw $this->invalid('Paste an AWIN creative snippet.');
        }

        if (strlen($html) > self::MAX_BYTES) {
            throw $this->invalid('The creative snippet must be 20 KB or smaller.');
        }

        $document = new DOMDocument;
        $previous = libxml_use_internal_errors(true);
        $document->loadHTML('<?xml encoding="utf-8" ?>'.$html, LIBXML_NONET | LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $link = $document->getElementsByTagName('a')->item(0);

        if (! $link instanceof DOMElement) {
            throw $this->invalid('The snippet must contain a link.');
        }

        $href = $this->secureUrl($link->getAttribute('href'), 'link');

        $image = null;

        foreach ($link->getElementsByTagName('img') as $candidate) {
            $image = $candidate;
            break;
        }

        if (! $image instanceof DOMElement) {
            $image = $document->getElementsByTagName('img')->item(0);
        }

        if (! $image instanceof DOMElement) {
            throw $this->invalid('The snippet must contain an image.');
        }

        $src = $this->secureUrl($image->getAttribute('src'), 'image');
        $alt = trim($image->getAttribute('alt'));
        $alt = $alt === '' ? null : mb_substr($alt, 0, 200);

        return [
            'href' => $href,
            'src' => $src,
            'alt' => $alt,
            'width' => $this->dimension($image->getAttribute('width')),
            'height' => $this->dimension($image->getAttribute('height')),
            'border' => $this->dimension($image->getAttribute('border')),
        ];
    }

    /**
     * @param  array{href: string, src: string, alt: ?string, width: ?int, height: ?int, border: ?int}  $fields
     */
    private function build(array $fields, string $href): string
    {
        $dimensions = $this->attribute('width', $fields['width'])
            .$this->attribute('height', $fields['height'])
            .$this->attribute('border', $fields['border']);

        return '<a href="'.e($href).'" rel="sponsored nofollow noopener" target="_blank"><img src="'.e($fields['src']).'" alt="'.e($fields['alt'] ?? '').'"'.$dimensions.'></a>';
    }

    private function secureUrl(string $url, string $type): string
    {
        $url = trim($url);

        if ($url === '') {
            throw $this->invalid("The creative {$type} is missing a URL.");
        }

        $scheme = parse_url($url, PHP_URL_SCHEME);
        $host = parse_url($url, PHP_URL_HOST);

        if (! is_string($scheme) || strtolower($scheme) !== 'https' || ! is_string($host) || $host === '') {
            throw $this->invalid("The creative {$type} URL must be an absolute HTTPS URL.");
        }

        if (! $this->hostIsAllowed($host)) {
            throw $this->invalid("The creative {$type} host is not allowed. Use an approved AWIN domain.");
        }

        return $url;
    }

    private function hostIsAllowed(string $host): bool
    {
        $host = strtolower($host);
        $allowed = array_map('strtolower', (array) config('advertising.allowed_hosts', []));

        foreach ($allowed as $domain) {
            if ($domain === '' || $domain === '*') {
                return $domain === '*';
            }

            if ($host === $domain || str_ends_with($host, '.'.$domain)) {
                return true;
            }
        }

        return false;
    }

    private function dimension(string $value): ?int
    {
        return ctype_digit($value) ? (int) $value : null;
    }

    private function attribute(string $name, ?int $value): string
    {
        return $value === null ? '' : ' '.$name.'="'.$value.'"';
    }

    private function invalid(string $message): ValidationException
    {
        return ValidationException::withMessages(['creative_html' => $message]);
    }
}
