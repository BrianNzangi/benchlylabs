<?php

namespace App\Support\Tools;

final class FileActionResolver
{
    private const WORKFLOW_TOOLS = [
        'merge-pdf',
        'jpg-to-pdf',
        'split-pdf',
        'compress-pdf',
        'pdf-to-jpg',
        'rotate-pdf',
        'extract-pdf-pages',
        'delete-pdf-pages',
        'protect-pdf',
        'unlock-pdf',
        'ocr-pdf',
        'pdf-to-word',
        'word-to-pdf',
        'pdf-page-numbers',
        'pdf-watermark',
    ];

    private const CAPABILITIES = [
        'pdf' => [['pdf-to-jpg', 'convert', 'convert', 10, ['jpg']], ['pdf-to-word', 'convert', 'convert', 20, ['docx']], ['compress-pdf', 'compress', 'optimize', 10], ['ocr-pdf', 'ocr', 'intelligence', 20], ['merge-pdf', 'merge', 'edit', 10], ['split-pdf', 'edit', 'edit', 10], ['rotate-pdf', 'edit', 'edit', 20], ['delete-pdf-pages', 'edit', 'edit', 30], ['extract-pdf-pages', 'edit', 'edit', 40], ['pdf-page-numbers', 'edit', 'edit', 50], ['pdf-watermark', 'edit', 'edit', 60], ['protect-pdf', 'security', 'security', 10], ['unlock-pdf', 'security', 'security', 20]],
        'jpg' => [['jpg-to-pdf', 'convert', 'recommended', 10, ['pdf']]],
        'docx' => [['word-to-pdf', 'convert', 'recommended', 10, ['pdf']]],
    ];

    private const GROUP_LABELS = ['recommended' => 'Recommended', 'convert' => 'Convert to', 'optimize' => 'Optimize', 'edit' => 'Edit', 'security' => 'Security', 'intelligence' => 'Intelligence'];

    public function __construct(private readonly ToolRegistry $tools) {}

    public function manifest(): array
    {
        return collect(self::CAPABILITIES)->mapWithKeys(fn (array $items, string $format) => [$format => $this->resolve($format, $items)])->all();
    }

    private function resolve(string $format, array $items): array
    {
        $actions = collect($items)->flatMap(function (array $item) use ($format): array {
            [$toolId, $operation, $group, $priority] = $item;
            $tool = $this->tools->find($toolId);
            if (! $tool?->enabled) {
                return [];
            }

            return collect($item[4] ?? [null])->reject(fn (?string $output) => $output === $format)->map(fn (?string $output) => ['toolId' => $tool->id, 'toolName' => $tool->name, 'route' => $tool->route(), 'icon' => $tool->icon, 'iconUrl' => $tool->iconUrl, 'iconBackground' => $tool->iconBackground, 'artworkUrl' => $tool->artworkUrl, 'processing' => $tool->processing, 'operation' => $operation, 'group' => $group, 'priority' => $priority, 'outputFormat' => $output, 'label' => $output ? 'Convert to '.strtoupper($output) : $tool->name, 'workflowEnabled' => in_array($tool->id, self::WORKFLOW_TOOLS, true)])->all();
        })->sortBy('priority')->groupBy('group');

        return ['sourceFormat' => $format, 'sourceCategory' => $format === 'pdf' ? 'pdf' : 'document', 'groups' => collect(self::GROUP_LABELS)->filter(fn (string $label, string $key): bool => $actions->has($key))->map(fn (string $label, string $key): array => ['key' => $key, 'label' => $label, 'actions' => $actions->get($key)->values()->all()])->values()->all()];
    }
}
