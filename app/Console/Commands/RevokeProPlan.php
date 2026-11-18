<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\Entitlements\PlanGrantService;
use Carbon\CarbonImmutable;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('plans:revoke-pro {email : Email address of an existing user} {--force : Skip confirmation}')]
#[Description('Revoke all active administratively managed Pro grants for a user')]
class RevokeProPlan extends Command
{
    public function handle(PlanGrantService $grants): int
    {
        $email = mb_strtolower(trim((string) $this->argument('email')));
        $user = User::query()->where('email', $email)->first();

        if (! $user) {
            $this->error("No user exists with the email address {$email}.");

            return self::FAILURE;
        }

        $now = CarbonImmutable::now('UTC');
        $activeGrants = $user->planGrants()
            ->activeProAt($now);

        if (! $activeGrants->exists()) {
            $this->info("{$user->name} <{$user->email}> has no active administrative Pro grants.");

            return self::SUCCESS;
        }

        $this->line("Target: {$user->name} <{$user->email}>");

        if (! $this->option('force') && ! $this->confirm('Revoke all active administrative Pro access for this user?', false)) {
            $this->warn('Pro access was not changed.');

            return self::FAILURE;
        }

        $grants->revokeAllActivePro($user, at: $now);
        $this->info("Pro access revoked from {$user->email}.");

        return self::SUCCESS;
    }
}
