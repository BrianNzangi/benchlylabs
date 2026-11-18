<?php

namespace Database\Factories;

use App\Models\ContactMessage;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ContactMessage>
 */
class ContactMessageFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'subject' => 'General enquiry',
            'message' => fake()->paragraph(),
            'status' => ContactMessage::STATUS_NEW,
        ];
    }

    public function read(): static
    {
        return $this->state(fn (): array => [
            'status' => ContactMessage::STATUS_READ,
            'read_at' => now(),
        ]);
    }

    public function replied(): static
    {
        return $this->state(fn (): array => [
            'status' => ContactMessage::STATUS_REPLIED,
            'read_at' => now(),
            'replied_at' => now(),
        ]);
    }

    public function archived(): static
    {
        return $this->state(fn (): array => ['status' => ContactMessage::STATUS_ARCHIVED]);
    }
}
