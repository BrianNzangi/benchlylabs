<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

#[Signature('admin:grant {email : Email address of an existing user}')]
#[Description('Grant administrator access to an existing user')]
class GrantAdmin extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $email = mb_strtolower(trim((string) $this->argument('email')));
        $user = User::query()->where('email', $email)->first();

        if (! $user) {
            $this->error("No user exists with the email address {$email}.");

            return self::FAILURE;
        }

        if ($user->is_admin) {
            $this->info("{$user->name} <{$user->email}> is already an administrator.");

            return self::SUCCESS;
        }

        $this->line("Target: {$user->name} <{$user->email}>");

        if (! $this->confirm('Grant administrator access to this user?', false)) {
            $this->warn('Administrator access was not changed.');

            return self::FAILURE;
        }

        $user->is_admin = true;
        $user->save();

        Log::notice('Administrator access granted.', ['user_id' => $user->getKey(), 'email' => $user->email]);
        $this->info("Administrator access granted to {$user->email}.");

        return self::SUCCESS;
    }
}
