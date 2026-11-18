<?php

namespace App\Console\Commands;

use App\Models\AnalyticsEvent;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('analytics:cleanup')]
#[Description('Delete analytics facts older than the configured retention period')]
class CleanupAnalyticsEvents extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $deleted = AnalyticsEvent::query()
            ->where('started_at', '<', now('UTC')->subDays(config('analytics.retention_days')))
            ->delete();

        $this->info("Deleted {$deleted} expired analytics events.");

        return self::SUCCESS;
    }
}
