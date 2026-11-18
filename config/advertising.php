<?php

return [
    'enabled' => (bool) env('ADS_ENABLED', false),
    'provider' => env('ADS_PROVIDER'),
    'publisher_id' => env('ADS_PUBLISHER_ID'),
    'consent_required' => (bool) env('ADS_CONSENT_REQUIRED', true),
    'adsense_test_mode' => (bool) env('ADS_TEST_MODE', false),
    'cache_ttl_seconds' => (int) env('ADS_CACHE_TTL', 300),
    'click_rate_limit' => (int) env('ADS_CLICK_RATE_LIMIT', 60),
    'allowed_hosts' => array_values(array_filter(array_map(
        'trim',
        explode(',', (string) env('ADS_ALLOWED_HOSTS', 'awin1.com')),
    ))),
    'placements' => [
        'homepage-inline' => ['min_height' => 90], 'homepage-tools' => ['min_height' => 90], 'category-inline' => ['min_height' => 90],
        'tool-top' => ['min_height' => 90], 'tool-left' => ['min_height' => 600], 'tool-right' => ['min_height' => 600],
        'tool-result' => ['min_height' => 90], 'tool-interstitial' => ['min_height' => 250], 'content-inline' => ['min_height' => 120],
    ],
];
