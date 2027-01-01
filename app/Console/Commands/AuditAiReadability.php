<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Throwable;

#[Signature('seo:audit {--url= : Base URL to audit instead of APP_URL}')]
#[Description('Verify that AI crawlers can read the public pages and discovery files')]
class AuditAiReadability extends Command
{
    /** @var list<array{path: string, markers: list<string>}> */
    private const CHECKS = [
        ['path' => '/', 'markers' => ['data-server-rendered="true"', 'All your PDF tools in one place']],
        ['path' => '/workspace', 'markers' => ['data-server-rendered="true"', 'What do you want to work on?']],
        ['path' => '/workspace/merge', 'markers' => ['data-server-rendered="true"', 'How to merge PDFs', '"@type":"FAQPage"']],
        ['path' => '/workspace/compress', 'markers' => ['data-server-rendered="true"', 'How to compress a PDF']],
        ['path' => '/robots.txt', 'markers' => ['OAI-SearchBot', 'Sitemap:']],
        ['path' => '/llms.txt', 'markers' => ['# Benchly Labs', '## PDF Tools']],
        ['path' => '/sitemap.xml', 'markers' => ['<urlset', '/workspace/merge']],
    ];

    public function handle(): int
    {
        $base = rtrim((string) ($this->option('url') ?: config('seo.canonical_url') ?: config('app.url')), '/');
        $failures = 0;
        $rows = [];

        foreach (self::CHECKS as $check) {
            $result = $this->inspect($base.$check['path'], $check['markers']);
            $failures += $result['ok'] ? 0 : 1;

            $rows[] = [
                $check['path'],
                $result['status'] ?? 'n/a',
                $result['ok'] ? 'PASS' : 'FAIL',
                $result['detail'],
            ];
        }

        $this->table(['Path', 'Status', 'Result', 'Detail'], $rows);

        if ($failures > 0) {
            $this->error("{$failures} of ".count(self::CHECKS).' checks failed. Ensure the SSR server is running and the discovery routes are deployed.');

            return self::FAILURE;
        }

        $this->info('All AI readability checks passed.');

        return self::SUCCESS;
    }

    /**
     * @param  list<string>  $markers
     * @return array{ok: bool, status: int|string|null, detail: string}
     */
    private function inspect(string $url, array $markers): array
    {
        try {
            $response = Http::timeout(10)->withHeaders(['User-Agent' => 'BenchlySeoAudit/1.0'])->get($url);
        } catch (Throwable $exception) {
            return ['ok' => false, 'status' => null, 'detail' => $exception->getMessage()];
        }

        if ($response->failed()) {
            return ['ok' => false, 'status' => $response->status(), 'detail' => 'Request failed'];
        }

        $missing = collect($markers)
            ->reject(fn (string $marker): bool => str_contains($response->body(), $marker))
            ->values();

        return [
            'ok' => $missing->isEmpty(),
            'status' => $response->status(),
            'detail' => $missing->isEmpty() ? 'Markers found' : 'Missing: '.$missing->implode(', '),
        ];
    }
}
