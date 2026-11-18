<?php

namespace App\Http\Controllers;

use App\Models\Advertisement;
use Illuminate\Http\RedirectResponse;

final class AdClickController extends Controller
{
    public function __invoke(Advertisement $ad): RedirectResponse
    {
        abort_unless($ad->isActiveNow() && $ad->target_url !== null, 404);

        $ad->increment('clicks');

        return redirect()->away($ad->target_url);
    }
}
