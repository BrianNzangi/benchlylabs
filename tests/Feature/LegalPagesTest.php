<?php

use App\Models\Page;
use Database\Seeders\LegalPageSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(LazilyRefreshDatabase::class);

it('seeds public terms and privacy pages that are editable in the CMS', function () {
    $this->seed(LegalPageSeeder::class);

    expect(Page::query()->whereIn('slug', ['terms-of-use', 'privacy-policy'])->count())->toBe(2);

    expect(Page::query()->where('slug', 'terms-of-use')->value('body'))
        ->toContain('supported by advertising', 'trading name of Brnships', 'laws of Kenya', 'privacy@benchlylabs.com');

    expect(Page::query()->where('slug', 'privacy-policy')->value('body'))
        ->toContain('## 6. Advertising', 'advertising partners', 'do not share your uploaded files', 'Data controller', 'Brnships', 'privacy@benchlylabs.com', 'contact form', 'Contact messages');

    $this->get('/pages/terms-of-use')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/page')
        ->where('page.slug', 'terms-of-use')
        ->where('page.title', 'Terms of use'));

    $this->get('/pages/privacy-policy')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('content/page')
        ->where('page.slug', 'privacy-policy')
        ->where('page.title', 'Privacy policy'));
});

it('documents adsense awin and consent in the legal pages', function () {
    $this->seed(LegalPageSeeder::class);

    expect(Page::query()->where('slug', 'privacy-policy')->value('body'))
        ->toContain('Google AdSense', 'AWIN', 'Consent Mode v2', 'Cookie settings', 'Your Online Choices')
        ->and(Page::query()->where('slug', 'terms-of-use')->value('body'))
        ->toContain('AWIN', 'affiliate', 'Sponsored');
});

it('does not duplicate legal pages when the seeder runs again', function () {
    $this->seed(LegalPageSeeder::class);
    $this->seed(LegalPageSeeder::class);

    expect(Page::query()->whereIn('slug', ['terms-of-use', 'privacy-policy'])->count())->toBe(2);
});

it('links the legal pages from the footer and no longer shows home or all tools there', function () {
    $footer = file_get_contents(resource_path('js/components/layout/footer.tsx'));

    expect($footer)
        ->toContain('/pages/terms-of-use', '/pages/privacy-policy', 'Terms of use', 'Privacy policy', '/blog', '/contact', 'Contact')
        ->not->toContain("label: 'Home'", "label: 'All PDF tools'");
});
