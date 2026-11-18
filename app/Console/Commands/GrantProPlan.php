<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\Entitlements\PlanGrantService;
use Carbon\CarbonImmutable;
use DomainException;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Throwable;

#[Signature('plans:grant-pro {email : Email address of an existing user} {--expires= : UTC expiration in an ISO-8601 compatible format} {--indefinite : Deliberately grant access without expiration} {--force : Skip confirmation}')]
#[Description('Grant an existing user administratively managed Pro access')]
class GrantProPlan extends Command
{
    public function handle(PlanGrantService $grants): int
    {
        $email = mb_strtolower(trim((string) $this->argument('email')));
        $user = User::query()->where('email', $email)->first();

        if (! $user) {
            $this->error("No user exists with the email address {$email}.");

            return self::FAILURE;
        }

        if ($this->option('indefinite') && $this->option('expires')) {
            $this->error('Choose either --expires or --indefinite, not both.');

            return self::FAILURE;
        }

        if (! $this->option('indefinite') && ! $this->option('expires')) {
            $this->error('Provide --expires with a future UTC timestamp or deliberately pass --indefinite.');

            return self::FAILURE;
        }

        try {
            $expiresAt = $this->option('indefinite') ? null : CarbonImmutable::parse((string) $this->option('expires'), 'UTC')->utc();
        } catch (Throwable) {
            $this->error('The expiration value is not a valid date and time.');

            return self::FAILURE;
        }

        $startsAt = CarbonImmutable::now('UTC');

        if ($expiresAt && $expiresAt->lessThanOrEqualTo($startsAt)) {
            $this->error('The expiration must be later than the current time.');

            return self::FAILURE;
        }

        $this->line("Target: {$user->name} <{$user->email}>");
        $this->line('Expiration: '.($expiresAt?->toIso8601String() ?? 'indefinite'));

        if (! $this->option('force') && ! $this->confirm('Grant Pro access to this user?', false)) {
            $this->warn('Pro access was not changed.');

            return self::FAILURE;
        }

        try {
            $grants->grantPro(
                targetUser: $user,
                expiresAt: $expiresAt,
                reason: 'Granted through the plans:grant-pro command.',
                at: $startsAt,
            );
        } catch (DomainException $exception) {
            $this->error($exception->getMessage());

            return self::FAILURE;
        }

        $this->info("Pro access granted to {$user->email}.");

        return self::SUCCESS;
    }
}
