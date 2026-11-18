<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

#[Signature('admin:revoke {email : Email address of an existing administrator}')]
#[Description('Revoke administrator access from an existing user')]
class RevokeAdmin extends Command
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

        if (! $user->is_admin) {
            $this->info("{$user->name} <{$user->email}> is not an administrator.");

            return self::SUCCESS;
        }

        if (User::query()->where('is_admin', true)->count() <= 1) {
            $this->error('The final administrator cannot be revoked. Grant another administrator first.');

            return self::FAILURE;
        }

        $this->line("Target: {$user->name} <{$user->email}>");

        if (! $this->confirm('Revoke administrator access from this user?', false)) {
            $this->warn('Administrator access was not changed.');

            return self::FAILURE;
        }

        $user->is_admin = false;
        $user->save();

        Log::notice('Administrator access revoked.', ['user_id' => $user->getKey(), 'email' => $user->email]);
        $this->info("Administrator access revoked from {$user->email}.");

        return self::SUCCESS;
    }
}
