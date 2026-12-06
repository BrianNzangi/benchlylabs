<?php

it('keeps the homepage file-first and PDF-focused', function () {
    $source = file_get_contents(resource_path('js/pages/home.tsx'));

    expect($source)
        ->toContain('UniversalFileWorkspace', 'HowItWorks')
        ->not->toContain('ToolDiscovery', 'WaitlistSignup', 'placement="homepage-inline"')
        ->and(strpos($source, '<UniversalFileWorkspace'))->toBeLessThan(strpos($source, '<HowItWorks'));
});

it('accepts only PDF and PDF-convertible inputs on the homepage', function () {
    $workspace = file_get_contents(resource_path('js/components/tools/universal-file-workspace.tsx'));

    expect($workspace)
        ->toContain('accept=".pdf,.jpg,.jpeg,.docx"')
        ->not->toContain('.png', '.webp');
});

it('preserves accurate router privacy and advertisement separation', function () {
    $workspace = file_get_contents(resource_path('js/components/tools/universal-file-workspace.tsx'));
    $benefits = file_get_contents(resource_path('js/components/home/how-it-works.tsx'));
    $homepage = file_get_contents(resource_path('js/pages/home.tsx'));

    expect($workspace)
        ->toContain('detectSupportedFile', 'setFileHandoff')
        ->not->toContain('localStorage', 'sessionStorage', 'indexedDB')
        ->and($benefits)->toContain('Drop a file', 'Choose an action', 'Download the result', 'in your browser')
        ->and($homepage)->not->toContain('placement="homepage-inline"', 'Browse all PDF tools', 'Files stay in your browser');
});

it('exposes tool search from the header without embedding search in the homepage', function () {
    $header = file_get_contents(resource_path('js/components/layout/header.tsx'));
    $homepage = file_get_contents(resource_path('js/pages/home.tsx'));

    expect($header)->toContain('ToolSearchDialog')
        ->not->toContain('/#tool-search')
        ->and($homepage)->not->toContain('ToolSearch', 'tool-search');
});

it('shows brand-focused feature copy above the footer', function () {
    $homepage = file_get_contents(resource_path('js/pages/home.tsx'));
    $features = file_get_contents(resource_path('js/components/home/site-features.tsx'));

    expect($homepage)->toContain('SiteFeatures')
        ->and(strpos($homepage, '<SiteFeatures'))->toBeGreaterThan(strpos($homepage, '</section>'));

    expect($features)
        ->toContain('Private by design', 'Free to use', 'Limits you can see', 'Clear about your files')
        ->not->toContain('PDF24');
});
