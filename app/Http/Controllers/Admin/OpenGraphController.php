<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\OpenGraphRequest;
use App\Services\Seo\OpenGraphSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class OpenGraphController extends Controller
{
    public function __construct(private readonly OpenGraphSettings $settings) {}

    public function edit(Request $request): Response
    {
        $settings = $this->settings->all();

        return Inertia::render('admin/opengraph', [
            'admin' => $request->user(),
            'homepage' => $settings[OpenGraphSettings::HOMEPAGE_KEY] ?? $this->emptyOverride(),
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

    /**
     * @return array{title: null, description: null, image: null, imageAlt: null, updatedAt: null}
     */
    private function emptyOverride(): array
    {
        return ['title' => null, 'description' => null, 'image' => null, 'imageAlt' => null, 'updatedAt' => null];
    }
}
