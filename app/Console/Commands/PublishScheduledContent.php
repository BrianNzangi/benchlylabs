<?php

namespace App\Console\Commands;

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\Page;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('content:publish-scheduled')]
#[Description('Command description')]
class PublishScheduledContent extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $count = 0;
        foreach ([Article::class, Page::class] as $model) {
            $count += $model::query()->where('status', ContentStatus::Scheduled)->where('scheduled_at', '<=', now())->update(['status' => ContentStatus::Published, 'published_at' => now(), 'updated_at' => now()]);
        }
        $this->info("Published {$count} scheduled item(s).");

        return self::SUCCESS;
    }
}
