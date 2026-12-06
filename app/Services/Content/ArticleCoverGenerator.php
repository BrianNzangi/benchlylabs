<?php

namespace App\Services\Content;

use Illuminate\Support\Str;

final class ArticleCoverGenerator
{
    /** @var array<string, array{0: string, 1: string, 2: string, 3: string}> */
    private const PALETTES = [
        'pdf-basics' => ['#0F1015', '#1D4ED8', '#60A5FA', '#F59E0B'],
        'organize-merge' => ['#0F1015', '#1E40AF', '#38BDF8', '#22D3EE'],
        'compress-convert' => ['#0F1015', '#B45309', '#F59E0B', '#FCD34D'],
        'edit-secure' => ['#0F1015', '#047857', '#10B981', '#6EE7B7'],
        'ocr-scans' => ['#0F1015', '#6D28D9', '#8B5CF6', '#C4B5FD'],
    ];

    public function render(string $title, string $categoryName, string $categorySlug, string $slug): string
    {
        [$base, $primary, $accent, $highlight] = self::PALETTES[$categorySlug] ?? self::PALETTES['pdf-basics'];

        $seed = crc32($slug);
        $circleOneX = 760 + ($seed % 160);
        $circleOneY = 80 + (($seed >> 4) % 140);
        $circleTwoX = 1020 + (($seed >> 8) % 100);
        $circleTwoY = 500 + (($seed >> 12) % 100);

        $lines = $this->titleLines($title);
        $titleMarkup = '';
        $escapedTitle = $this->escape($title);
        $categoryLabel = $this->escape(Str::upper($categoryName));

        foreach ($lines as $index => $line) {
            $y = 310 + ($index * 74);
            $titleMarkup .= '<text x="72" y="'.$y.'" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="56" font-weight="700">'.$this->escape($line).'</text>';
        }

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" role="img" aria-labelledby="cover-title">
  <title id="cover-title">{$escapedTitle}</title>
  <defs>
    <linearGradient id="cover-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{$base}"/>
      <stop offset="100%" stop-color="{$primary}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#cover-bg)"/>
  <circle cx="{$circleOneX}" cy="{$circleOneY}" r="240" fill="{$accent}" opacity="0.18"/>
  <circle cx="{$circleTwoX}" cy="{$circleTwoY}" r="150" fill="{$highlight}" opacity="0.12"/>
  <g transform="rotate(-8 980 340)" opacity="0.9">
    <rect x="850" y="110" width="260" height="420" rx="20" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.2"/>
    <rect x="885" y="160" width="120" height="12" rx="6" fill="{$highlight}" fill-opacity="0.75"/>
    <rect x="885" y="205" width="190" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.45"/>
    <rect x="885" y="230" width="160" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.32"/>
    <rect x="885" y="255" width="180" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.32"/>
    <rect x="885" y="315" width="190" height="90" rx="10" fill="{$accent}" fill-opacity="0.22" stroke="{$highlight}" stroke-opacity="0.4"/>
    <rect x="885" y="440" width="120" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.32"/>
    <rect x="885" y="465" width="150" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.24"/>
  </g>
  <text x="72" y="112" fill="{$highlight}" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="4">{$categoryLabel}</text>
  <text x="72" y="172" fill="#FFFFFF" fill-opacity="0.65" font-family="Arial, Helvetica, sans-serif" font-size="20" letter-spacing="2">BENCHLY LABS · PDF GUIDE</text>
  {$titleMarkup}
  <rect x="72" y="568" width="72" height="6" rx="3" fill="{$highlight}"/>
  <text x="72" y="620" fill="#FFFFFF" fill-opacity="0.65" font-family="Arial, Helvetica, sans-serif" font-size="20">benchlylabs.com</text>
</svg>
SVG;
    }

    /**
     * @return list<string>
     */
    private function titleLines(string $title): array
    {
        $lines = explode("\n", Str::wordWrap($title, 26, "\n", true));

        if (count($lines) > 3) {
            $lines = array_slice($lines, 0, 3);
            $lines[2] = rtrim($lines[2], ' .,;:').'…';
        }

        return array_values($lines);
    }

    private function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_XML1, 'UTF-8');
    }
}
