<?php

namespace App\Console\Commands;

use App\Services\Tools\ToolOperationCleanup;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('tools:cleanup')]
#[Description('Delete expired, inactive temporary tool operations')]
class CleanupToolOperations extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(ToolOperationCleanup $cleanup): int
    {
        $deleted = $cleanup->handle();
        $this->info("Removed {$deleted} expired tool operation(s).");

        return self::SUCCESS;
    }
}
