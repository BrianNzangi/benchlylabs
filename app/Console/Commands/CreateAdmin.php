<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password as PasswordRule;

#[Signature('admin:create {name : Full name of the administrator} {email : Email address of the administrator} {--password= : Password for the administrator}')]
#[Description('Create a new administrator account')]
class CreateAdmin extends Command
{
    public function handle(): int
    {
        $name = trim((string) $this->argument('name'));
        $email = mb_strtolower(trim((string) $this->argument('email')));
        $password = (string) ($this->option('password') ?: $this->secret('Password'));

        $validator = Validator::make(
            ['name' => $name, 'email' => $email, 'password' => $password],
            [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
                'password' => ['required', PasswordRule::min(12)->mixedCase()->numbers()],
            ],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password' => $password,
        ]);

        $user->forceFill([
            'is_admin' => true,
            'email_verified_at' => now(),
        ])->save();

        $this->info("Administrator {$user->name} <{$user->email}> created.");

        return self::SUCCESS;
    }
}
