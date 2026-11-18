<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('tools:cleanup')->everyFifteenMinutes()->withoutOverlapping(10);
Schedule::command('analytics:cleanup')->dailyAt('02:30')->withoutOverlapping(10);
Schedule::command('content:publish-scheduled')->everyMinute()->withoutOverlapping(10);
Schedule::command('contact:cleanup')->dailyAt('03:10')->withoutOverlapping(10);
