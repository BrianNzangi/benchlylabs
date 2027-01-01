<?php

namespace App\Support\Seo;

use App\Models\Article;
use App\Support\Tools\Tool;
use App\Support\Tools\ToolCategory;

final class StructuredData
{
    public static function organization(): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            '@id' => CanonicalUrl::to('/').'#organization',
            'name' => 'Benchly Labs',
            'url' => CanonicalUrl::to('/'),
            'logo' => CanonicalUrl::to('/brand/benchly-labs-logo.png'),
            'description' => 'Benchly Labs builds free, browser-based PDF and document tools for everyday work.',
        ];
    }

    public static function website(): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'WebSite',
            '@id' => CanonicalUrl::to('/').'#website',
            'name' => 'Benchly Labs',
            'url' => CanonicalUrl::to('/'),
            'inLanguage' => 'en',
            'publisher' => ['@id' => CanonicalUrl::to('/').'#organization'],
        ];
    }

    public static function webPage(string $name, string $description, string $url, string $type = 'WebPage'): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => $type,
            'name' => $name,
            'description' => $description,
            'url' => $url,
            'isPartOf' => ['@id' => CanonicalUrl::to('/').'#website'],
            'about' => ['@id' => CanonicalUrl::to('/').'#organization'],
        ];
    }

    public static function collectionPage(string $name, string $description, string $url): array
    {
        return self::webPage($name, $description, $url, 'CollectionPage');
    }

    public static function webApplication(Tool $tool, string $url): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'WebApplication',
            'name' => $tool->name,
            'description' => $tool->description,
            'url' => $url,
            'applicationCategory' => $tool->category === ToolCategory::Documents ? 'BusinessApplication' : 'UtilitiesApplication',
            'operatingSystem' => 'Any',
            'isAccessibleForFree' => true,
            'offers' => [
                '@type' => 'Offer',
                'price' => '0',
                'priceCurrency' => 'USD',
            ],
            'publisher' => ['@id' => CanonicalUrl::to('/').'#organization'],
        ];
    }

    public static function article(Article $article, string $canonical, ?string $image = null): array
    {
        $data = [
            '@context' => 'https://schema.org',
            '@type' => 'Article',
            'headline' => $article->title,
            'description' => $article->seo_description ?: $article->excerpt,
            'url' => $canonical,
            'mainEntityOfPage' => ['@type' => 'WebPage', '@id' => $canonical],
            'datePublished' => $article->published_at?->toIso8601String(),
            'dateModified' => $article->updated_at?->toIso8601String(),
            'author' => [
                '@type' => 'Person',
                'name' => $article->author?->name ?: 'Benchly Labs',
            ],
            'publisher' => ['@id' => url('/').'#organization'],
            'inLanguage' => 'en',
        ];

        if ($image) {
            $data['image'] = $image;
        }

        return $data;
    }

    /**
     * @param  list<array{name: string, url: string}>  $items
     */
    public static function breadcrumbs(array $items): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => collect($items)
                ->values()
                ->map(fn (array $item, int $index): array => [
                    '@type' => 'ListItem',
                    'position' => $index + 1,
                    'name' => $item['name'],
                    'item' => $item['url'],
                ])
                ->all(),
        ];
    }

    /**
     * @param  list<array{question: string, answer: string}>  $faqs
     */
    public static function faq(array $faqs, string $canonical): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'FAQPage',
            '@id' => $canonical.'#faq',
            'mainEntity' => collect($faqs)
                ->map(fn (array $faq): array => [
                    '@type' => 'Question',
                    'name' => $faq['question'],
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => $faq['answer'],
                    ],
                ])
                ->all(),
        ];
    }
}
