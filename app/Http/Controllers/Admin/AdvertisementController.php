<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdvertisementRequest;
use App\Models\Advertisement;
use App\Services\Advertising\AdvertisementResolver;
use App\Services\Advertising\AwinCreativeSanitizer;
use App\Support\Advertising\AdPlacement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

final class AdvertisementController extends Controller
{
    public function __construct(
        private readonly AdvertisementResolver $resolver,
        private readonly AwinCreativeSanitizer $sanitizer,
    ) {}

    public function index(Request $request): Response
    {
        $placement = $request->string('placement')->toString();
        $provider = $request->string('provider')->toString();
        $status = $request->string('status')->toString();

        $ads = Advertisement::query()
            ->when(AdPlacement::isValid($placement), fn ($query) => $query->where('placement', $placement))
            ->when(in_array($provider, ['awin', 'custom'], true), fn ($query) => $query->where('provider', $provider))
            ->when($status === 'active', fn ($query) => $query->active())
            ->when($status === 'inactive', fn ($query) => $query->where('is_active', false))
            ->when($status === 'scheduled', fn ($query) => $query->where('is_active', true)->where('starts_at', '>', now()))
            ->when($status === 'expired', fn ($query) => $query->whereNotNull('ends_at')->where('ends_at', '<=', now()))
            ->latest('id')
            ->paginate(20)
            ->withQueryString();

        $now = now();
        $total = Advertisement::query()->count();
        $expired = Advertisement::query()->whereNotNull('ends_at')->where('ends_at', '<=', $now)->count();
        $scheduled = Advertisement::query()
            ->where(fn ($query) => $query->whereNull('ends_at')->orWhere('ends_at', '>', $now))
            ->where('is_active', true)
            ->whereNotNull('starts_at')
            ->where('starts_at', '>', $now)
            ->count();
        $active = Advertisement::query()->active($now)->count();

        return Inertia::render('admin/ads/index', [
            'admin' => $request->user(),
            'ads' => $ads,
            'summary' => [
                'total' => $total,
                'active' => $active,
                'scheduled' => $scheduled,
                'expired' => $expired,
                'inactive' => max(0, $total - $active - $scheduled - $expired),
            ],
            'filters' => ['placement' => $placement, 'provider' => $provider, 'status' => $status],
            'placements' => $this->placementOptions(),
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('admin/ads/form', [
            'admin' => $request->user(),
            'ad' => null,
            'mode' => 'create',
            'placements' => $this->placementOptions(),
            'providers' => ['awin', 'custom'],
            'formats' => ['image', 'link', 'html'],
        ]);
    }

    public function store(AdvertisementRequest $request): RedirectResponse
    {
        $ad = Advertisement::create($this->data($request) + ['created_by_user_id' => $request->user()->id]);
        $this->resolver->forget();

        return redirect()->route('admin.ads.edit', $ad)->with('status', 'Advertisement created.');
    }

    public function edit(Request $request, Advertisement $ad): Response
    {
        return Inertia::render('admin/ads/form', [
            'admin' => $request->user(),
            'ad' => $this->adPayload($ad),
            'mode' => 'edit',
            'placements' => $this->placementOptions(),
            'providers' => ['awin', 'custom'],
            'formats' => ['image', 'link', 'html'],
        ]);
    }

    public function update(AdvertisementRequest $request, Advertisement $ad): RedirectResponse
    {
        $previousImage = $ad->image_path;
        $data = $this->data($request);
        $ad->update($data);

        if ($previousImage !== null && isset($data['image_path']) && $data['image_path'] !== $previousImage) {
            Storage::disk('ads')->delete($previousImage);
        }

        $this->resolver->forget();

        return back()->with('status', 'Advertisement updated.');
    }

    public function toggle(Advertisement $ad): RedirectResponse
    {
        $ad->update(['is_active' => ! $ad->is_active]);
        $this->resolver->forget();

        return back()->with('status', $ad->is_active ? 'Advertisement activated.' : 'Advertisement deactivated.');
    }

    public function destroy(Advertisement $ad): RedirectResponse
    {
        if ($ad->image_path !== null) {
            Storage::disk('ads')->delete($ad->image_path);
        }

        $ad->delete();
        $this->resolver->forget();

        return redirect()->route('admin.ads.index')->with('status', 'Advertisement deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function data(AdvertisementRequest $request): array
    {
        $data = $request->validated();
        unset($data['image']);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('ads', 'ads');
            $data['image_path'] = $path;
            $data['image_url'] = Storage::disk('ads')->url($path);
        }

        if ($data['format'] === 'html') {
            $creative = $this->sanitizer->sanitize((string) $data['creative_html']);
            $data['creative_html'] = $creative['html'];
            $data['target_url'] = $creative['target_url'];
            $data['image_url'] = $creative['image_url'];
            $data['alt_text'] = $creative['alt_text'];
        } else {
            $data['creative_html'] = null;
        }

        return $data;
    }

    /** @return array<string, mixed> */
    private function adPayload(Advertisement $ad): array
    {
        return [
            'id' => $ad->getKey(),
            'name' => $ad->name,
            'provider' => $ad->provider,
            'placement' => $ad->placement,
            'format' => $ad->format,
            'image_url' => $ad->image_url,
            'image_path' => $ad->image_path,
            'target_url' => $ad->target_url,
            'alt_text' => $ad->alt_text,
            'creative_html' => $ad->creative_html,
            'is_active' => $ad->is_active,
            'starts_at' => $ad->starts_at?->toIso8601String(),
            'ends_at' => $ad->ends_at?->toIso8601String(),
            'priority' => $ad->priority,
            'clicks' => $ad->clicks,
            'updated_at' => $ad->updated_at?->toIso8601String(),
        ];
    }

    /** @return list<array{id: string, label: string, min_height: int}> */
    private function placementOptions(): array
    {
        return collect(AdPlacement::all())
            ->map(fn (string $placement): array => [
                'id' => $placement,
                'label' => AdPlacement::labels()[$placement],
                'min_height' => AdPlacement::heights()[$placement],
            ])
            ->values()
            ->all();
    }
}
