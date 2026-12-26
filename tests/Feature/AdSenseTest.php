<?php

it('does not hardcode the adsense library into the document head', function () {
    $this->get('/')
        ->assertOk()
        ->assertDontSee('pagead2.googlesyndication.com', false)
        ->assertDontSee('adsbygoogle.js', false);
});

it('loads adsense from the consent-aware ad slot when a unit renders', function () {
    $source = file_get_contents(resource_path('js/components/ads/ad-slot.tsx'));

    expect($source)
        ->toContain('ADSENSE_SCRIPT')
        ->toContain('loadAdsense')
        ->toContain("consent !== 'granted'");
});
