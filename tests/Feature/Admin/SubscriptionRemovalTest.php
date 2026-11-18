<?php

use App\Models\User;
use Illuminate\Support\Facades\Schema;

it('removes the subscription administration routes and tables', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get('/admin/subscriptions')->assertNotFound();
    $this->actingAs($admin)->get('/admin/subscriptions/1')->assertNotFound();

    expect(Schema::hasTable('subscriptions'))->toBeFalse()
        ->and(Schema::hasTable('subscription_events'))->toBeFalse()
        ->and(Schema::hasTable('subscription_audits'))->toBeFalse();
});

it('removes the subscriptions navigation item and domain classes', function () {
    $navigation = file_get_contents(resource_path('js/components/admin/admin-navigation.tsx'));

    expect($navigation)->not->toContain('Subscriptions', '/admin/subscriptions', 'CreditCard')
        ->and(class_exists('App\\Models\\Subscription'))->toBeFalse()
        ->and(class_exists('App\\Services\\Subscriptions\\SubscriptionLifecycleService'))->toBeFalse()
        ->and(class_exists('App\\Enums\\SubscriptionStatus'))->toBeFalse();
});
