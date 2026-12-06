<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\OpenGraphRequest;
use App\Services\Seo\OpenGraphSettings;
use App\Support\Tools\Tool;
use App\Support\Tools\ToolRegistry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class OpenGraphController extends Controller
{
    public function __construct(
        private readonly ToolRegistry $tools,
        private readonly OpenGraphSettings $settings,
    ) {}

    public function edit(Request $request): Response
    {
        $settings = $this->settings->all();

        return Inertia::render('admin/opengraph', [
            'admin' => $request->user(),
            'homepage' => $settings[OpenGraphSettings::HOMEPAGE_KEY] ?? $this->emptyOverride(),
            'tools' => $this->tools->all()
                ->map(fn (Tool $tool): array => [
                    'id' => $tool->id,
                    'name' => $tool->name,
                    'route' => $tool->route(),
                    'override' => $settings['tool:'.$tool->id] ?? null,
                ])
                ->values()
                ->all(),
            'fallback_image' => $this->settings->defaultImage(),
            'disk' => (string) config('seo.open_graph.disk', 'open_graph'),
        ]);
    }

    public function updateHomepage(OpenGraphRequest $request): RedirectResponse
    {
        $this->settings->save(
            OpenGraphSettings::HOMEPAGE_KEY,
            'homepage',
            null,
            $request->validated(),
            $request->user(),
            $request->file('image'),
            $request->boolean('remove_image'),
        );

        return back()->with('status', 'Homepage Open Graph settings saved.');
    }

    public function updateTool(OpenGraphRequest $request, string $tool): RedirectResponse
    {
        $tool = $this->findTool($tool);

        $this->settings->save(
            'tool:'.$tool->id,
            'tool',
            $tool->id,
            $request->validated(),
            $request->user(),
            $request->file('image'),
            $request->boolean('remove_image'),
        );

        return back()->with('status', $tool->name.' Open Graph settings saved.');
    }

    public function destroyTool(string $tool): RedirectResponse
    {
        $tool = $this->findTool($tool);

        $this->settings->delete('tool:'.$tool->id);

        return back()->with('status', $tool->name.' Open Graph override removed.');
    }

    private function findTool(string $identifier): Tool
    {
        $tool = $this->tools->find($identifier);

        abort_unless($tool !== null, 404);

        return $tool;
    }

    /**
     * @return array{title: null, description: null, image: null, imageAlt: null, updatedAt: null}
     */
    private function emptyOverride(): array
    {
        return ['title' => null, 'description' => null, 'image' => null, 'imageAlt' => null, 'updatedAt' => null];
    }
}
