<?php

it('defines the official brand tokens centrally', function () {
    $css = file_get_contents(resource_path('css/app.css'));

    expect($css)
        ->toContain('--brand-primary: #0F1015')
        ->toContain('--brand-heading: var(--brand-primary)')
        ->toContain('--brand-strong: var(--brand-primary)')
        ->toContain('--brand-secondary: #3B82F6')
        ->toContain('--brand-accent: #F59E0B')
        ->toContain('--background: #F8FAFC')
        ->toContain('--surface: #FFFFFF')
        ->toContain('--border: #E2E8F0')
        ->toContain('--foreground: #334155')
        ->toContain('--muted-foreground: #64748B')
        ->toContain('--primary: var(--brand-secondary)')
        ->toContain('--primary-hover: var(--brand-primary)')
        ->toContain('--heading: var(--brand-heading)')
        ->toContain('--color-brand-heading: var(--brand-heading)')
        ->toContain('--color-brand-strong: var(--brand-strong)')
        ->toContain('[data-theme="dark"]')
        ->toContain('--brand-heading: var(--dark-foreground)')
        ->toContain('--brand-strong: var(--dark-foreground)')
        ->toContain('--dark-background: #0F172A')
        ->toContain('--dark-surface: #1E293B')
        ->toContain('--workspace-bg: #F5F5F5')
        ->toContain('--workspace-bg: #0F1015')
        ->toContain('background-color: var(--workspace-bg)')
        ->toContain('.paper-surface');
});

it('uses the official logo assets and supports a persisted theme toggle', function () {
    $header = file_get_contents(resource_path('js/components/layout/header.tsx'));
    $footer = file_get_contents(resource_path('js/components/layout/footer.tsx'));
    $admin = file_get_contents(resource_path('js/layouts/admin-layout.tsx'));
    $blade = file_get_contents(resource_path('views/app.blade.php'));

    expect($header)
        ->toContain('/brand/benchly-labs-logo.png', '/brand/benchly-labs-logo-light.png', 'ThemeToggle')
        ->and($footer)->toContain('/brand/benchly-labs-logo-light.png', 'bg-brand-primary', 'https://twelve.tools', 'https://twelve.tools/badge0-white.svg', 'Featured on Twelve Tools')
        ->and($admin)->toContain('/brand/benchly-labs-logo.png', '/brand/benchly-labs-logo-light.png', 'ThemeToggle')
        ->and($blade)->toContain('/brand/benchly-labs-favicon.ico', 'benchly-theme')
        ->and(file_get_contents(resource_path('js/components/theme-toggle.tsx')))
        ->toContain('localStorage.setItem(storageKey', 'dataset.theme');
});
