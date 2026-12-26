<?php

namespace App\Support\Seo;

use App\Models\Article;
use App\Models\Page;
use App\Support\Tools\Tool;
use App\Support\Tools\ToolCategory;
use App\Support\Tools\ToolRegistry;
use Illuminate\Support\Str;

final class LlmsTxt
{
    public function __construct(private readonly ToolRegistry $tools) {}

    public function render(): string
    {
        $sections = [
            '# Benchly Labs',
            '> Benchly Labs is a free online toolkit for everyday document work. Merge, split, compress, convert, rotate, number, watermark, protect, unlock, OCR and create PDF files, and generate invoices, receipts and quotations. No account is required.',
            'Benchly Labs is an independent project. It is built for people who need to finish a document task quickly without installing software or signing up. Pick a tool, add your file, download the result.',
            $this->toolSection(),
            $this->guideSection(),
            $this->companySection(),
            $this->policySection(),
            $this->optionalSection(),
        ];

        return collect($sections)->filter()->implode("\n\n")."\n";
    }

    private function toolSection(): string
    {
        $sections = collect(ToolCategory::cases())
            ->map(function (ToolCategory $category): string {
                $tools = $this->tools->byCategory($category)
                    ->map(fn (Tool $tool): string => "- [{$tool->name}](".url($tool->route())."): {$tool->shortDescription}")
                    ->implode("\n");

                return $tools === '' ? '' : '## '.$category->label()."\n\n".$tools;
            })
            ->filter()
            ->implode("\n\n");

        return $sections;
    }

    private function guideSection(): string
    {
        $articles = Article::public()
            ->latest('published_at')
            ->get()
            ->map(fn (Article $article): string => '- ['.$article->title.']('.url('/blog/'.$article->slug).'): '.$this->summary($article->excerpt ?: $article->seo_description))
            ->implode("\n");

        $pages = Page::guides()
            ->orderBy('title')
            ->get()
            ->map(fn (Page $page): string => '- ['.$page->title.']('.url('/pages/'.$page->slug).'): '.$this->summary($page->seo_description ?: $page->excerpt))
            ->implode("\n");

        $guides = collect([$articles, $pages])->filter()->implode("\n");

        return $guides === '' ? '' : "## Guides\n\n".$guides;
    }

    private function companySection(): string
    {
        $links = [
            '- [Home]('.url('/').'): The full PDF toolkit and file router.',
            '- [All PDF tools]('.url('/pdf').'): Every tool grouped by what it does.',
            '- [Document generators]('.url('/documents').'): Invoice, receipt and quotation generators.',
            '- [Blog]('.url('/blog').'): Guides and explanations for common PDF tasks.',
            '- [Contact]('.url('/contact').'): Ask a question or report a problem.',
        ];

        $about = Page::public()->where('slug', 'about')->first();

        if ($about) {
            array_splice($links, 3, 0, ['- [About]('.url('/about').'): Who runs Benchly Labs and how the tools are built.']);
        }

        return "## Company\n\n".implode("\n", $links);
    }

    private function policySection(): string
    {
        $pages = Page::public()
            ->whereIn('slug', ['terms-of-use', 'privacy-policy'])
            ->orderBy('title')
            ->get()
            ->map(fn (Page $page): string => '- ['.$page->title.']('.url('/pages/'.$page->slug).'): '.$this->summary($page->seo_description ?: $page->excerpt))
            ->implode("\n");

        return $pages === '' ? '' : "## Policies\n\n".$pages;
    }

    private function optionalSection(): string
    {
        return '## Optional'."\n\n".'- [Sitemap]('.url('/sitemap.xml').'): Every public page, tool and article.';
    }

    private function summary(?string $value): string
    {
        return Str::limit(strip_tags((string) $value), 180);
    }
}
