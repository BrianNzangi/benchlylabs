<?php

use App\Support\Tools\FileActionResolver;

it('accepts the homepage handoff on every selectable destination tool', function () {
    $manifest = app(FileActionResolver::class)->manifest();
    $pages = collect(glob(resource_path('js/pages/tools/pdf/*.tsx')))
        ->mapWithKeys(fn (string $path): array => [$path => file_get_contents($path)]);
    $failures = [];

    foreach ($manifest as $recommendation) {
        $sourceFormat = $recommendation['sourceFormat'];
        $actions = collect($recommendation['groups'])->flatMap(fn (array $group): array => $group['actions']);

        foreach ($actions as $action) {
            $tag = 'route="'.$action['route'].'"';
            $option = "route: '".$action['route']."'";
            $source = $pages->first(fn (string $contents): bool => str_contains($contents, $tag) || str_contains($contents, $option));

            if ($source === null) {
                $failures[] = "{$action['route']} has no destination page that claims a handoff.";

                continue;
            }

            $needle = str_contains($source, $tag) ? $tag : $option;
            $start = strpos($source, $needle);
            $snippet = substr($source, $start === false ? 0 : $start, 800);

            if (! preg_match('/acceptedFormats\s*(?:=|:)\s*\{?\s*\[\s*[\'"]([^\'"]+)[\'"]/', $snippet, $formats) || $formats[1] !== $sourceFormat) {
                $failures[] = "{$action['route']} does not accept the {$sourceFormat} source format.";
            }

            if ($action['outputFormat'] !== null && (! preg_match('/acceptedTargets\s*(?:=|:)\s*\{?\s*\[\s*[\'"]([^\'"]+)[\'"]/', $snippet, $targets) || $targets[1] !== $action['outputFormat'])) {
                $failures[] = "{$action['route']} does not accept the {$action['outputFormat']} output target.";
            }
        }
    }

    expect($failures)->toBe([]);
});
