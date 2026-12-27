<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ToolAssetRequest;
use App\Services\Seo\OpenGraphSettings;
use App\Services\Tools\ToolAssetManager;
use App\Support\Tools\Tool;
use App\Support\Tools\ToolRegistry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;

final class ToolController extends Controller
{
    public function __construct(
        private readonly ToolRegistry $tools,
        private readonly ToolAssetManager $assets,
        private readonly OpenGraphSettings $openGraph,
    ) {}

    public function index(Request $request): Response
    {
        $openGraph = $this->openGraph->all();
        $assetUpdates = $this->assets->allResolved();

        $tools = $this->tools->all()
            ->map(fn (Tool $tool): array => [
                'id' => $tool->id,
                'name' => $tool->name,
                'category' => $tool->category->label(),
                'route' => $tool->route(),
                'icon' => $tool->icon,
                'iconUrl' => $tool->iconUrl,
                'iconBackground' => $tool->iconBackground,
                'iconIsCustom' => $tool->iconUrl !== null,
                'artworkUrl' => $tool->artworkUrl,
                'artworkIsCustom' => $tool->artworkIsCustom,
                'hasOpenGraph' => isset($openGraph['tool:'.$tool->id]),
                'updatedAt' => collect([$assetUpdates[$tool->id]['updatedAt'] ?? null, $openGraph['tool:'.$tool->id]['updatedAt'] ?? null])
                    ->filter()
                    ->sortDesc()
                    ->first(),
            ])
            ->values()
            ->all();

        return Inertia::render('admin/tools/index', [
            'admin' => $request->user(),
            'tools' => $tools,
            'summary' => [
                'total' => count($tools),
                'icons' => count(array_filter($tools, fn (array $tool): bool => $tool['iconIsCustom'])),
                'artwork' => count(array_filter($tools, fn (array $tool): bool => $tool['artworkIsCustom'])),
                'openGraph' => count(array_filter($tools, fn (array $tool): bool => $tool['hasOpenGraph'])),
            ],
        ]);
    }

    public function edit(Request $request, string $tool): Response
    {
        $registered = $this->findTool($tool);
        $assets = $this->assets->forTool($registered->id);
        $fallbackArtwork = is_file(public_path("images/apps/{$registered->id}.svg")) ? "/images/apps/{$registered->id}.svg" : null;
        $openGraph = $this->openGraph->forTool($registered->id);

        return Inertia::render('admin/tools/edit', [
            'admin' => $request->user(),
            'tool' => [
                'id' => $registered->id,
                'name' => $registered->name,
                'category' => $registered->category->label(),
                'route' => $registered->route(),
                'description' => $registered->description,
                'shortDescription' => $registered->shortDescription,
                'icon' => $registered->icon,
                'enabled' => $registered->enabled,
                'featured' => $registered->featured,
                'processing' => $registered->processing,
                'functionGroup' => $registered->functionGroup?->label(),
            ],
            'assets' => [
                'iconUrl' => $assets['iconUrl'],
                'iconBackground' => $assets['iconBackground'],
                'iconIsCustom' => $assets['iconIsCustom'],
                'artworkUrl' => $assets['artworkUrl'] ?? $fallbackArtwork,
                'fallbackArtworkUrl' => $fallbackArtwork,
                'artworkIsCustom' => $assets['artworkIsCustom'],
                'artworkAlt' => $assets['artworkAlt'],
            ],
            'openGraph' => [
                'title' => $openGraph['title'] ?? null,
                'description' => $openGraph['description'] ?? null,
                'image' => $openGraph['image'] ?? null,
                'imageAlt' => $openGraph['imageAlt'] ?? null,
                'updatedAt' => $openGraph['updatedAt'] ?? null,
            ],
            'fallbackOpenGraphImage' => $this->openGraph->defaultImage(),
            'limits' => [
                'iconMaxKilobytes' => (int) config('tools.assets.icon_max_kilobytes', 1024),
                'artworkMaxKilobytes' => (int) config('tools.assets.artwork_max_kilobytes', 4096),
                'openGraphMaxKilobytes' => (int) config('tools.assets.open_graph_max_kilobytes', 4096),
            ],
        ]);
    }

    public function update(ToolAssetRequest $request, string $tool): RedirectResponse
    {
        $registered = $this->findTool($tool);
        $validated = $request->validated();
        $user = $request->user();

        $this->assets->update(
            $registered->id,
            $validated,
            $user,
            $request->file('icon') instanceof UploadedFile ? $request->file('icon') : null,
            $request->file('artwork') instanceof UploadedFile ? $request->file('artwork') : null,
            $request->boolean('remove_icon'),
            $request->boolean('remove_artwork'),
        );

        $title = $validated['og_title'] ?? null;
        $description = $validated['og_description'] ?? null;
        $imageAlt = $validated['og_image_alt'] ?? null;
        $image = $request->file('og_image') instanceof UploadedFile ? $request->file('og_image') : null;
        $removeImage = $request->boolean('remove_og_image');
        $existing = $this->openGraph->forTool($registered->id);
        $hasExistingImage = ($existing['image'] ?? null) !== null;
        $willHaveImage = $image !== null || ($hasExistingImage && ! $removeImage);

        if ($title !== null || $description !== null || $imageAlt !== null || $willHaveImage) {
            $this->openGraph->save(
                'tool:'.$registered->id,
                'tool',
                $registered->id,
                ['title' => $title, 'description' => $description, 'image_alt' => $imageAlt],
                $user,
                $image,
                $removeImage,
            );
        } else {
            $this->openGraph->delete('tool:'.$registered->id);
        }

        return back()->with('status', $registered->name.' registry settings saved.');
    }

    private function findTool(string $identifier): Tool
    {
        $tool = $this->tools->find($identifier);

        abort_unless($tool !== null, 404);

        return $tool;
    }
}
