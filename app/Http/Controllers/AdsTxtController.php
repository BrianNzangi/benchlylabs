<?php

namespace App\Http\Controllers;

use App\Services\Advertising\AdSettingsService;
use Illuminate\Http\Response;

final class AdsTxtController extends Controller
{
    public function __invoke(AdSettingsService $settings): Response
    {
        $resolved = $settings->resolved();
        $publisher = $resolved['ads_txt_publisher'];
        $usesAdsense = in_array($resolved['provider'], ['adsense', 'both'], true);

        abort_unless($resolved['enabled'] && $usesAdsense && $publisher !== null, 404);

        return response("google.com, {$publisher}, DIRECT, f08c47fec0942fa0\n", 200, [
            'Content-Type' => 'text/plain; charset=UTF-8',
        ]);
    }
}
