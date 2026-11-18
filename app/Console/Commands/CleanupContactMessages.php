<?php

namespace App\Console\Commands;

use App\Models\ContactMessage;
use Illuminate\Console\Command;

class CleanupContactMessages extends Command
{
    protected $signature = 'contact:cleanup';

    protected $description = 'Delete contact messages older than the configured retention period';

    public function handle(): int
    {
        $days = max(1, (int) config('contact.retention_days'));
        $cutoff = now()->subDays($days);

        $deleted = ContactMessage::query()->where('created_at', '<', $cutoff)->delete();

        $this->info("Deleted {$deleted} contact message(s) older than {$days} days.");

        return self::SUCCESS;
    }
}
