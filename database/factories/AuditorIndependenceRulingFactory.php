<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\AuditorIndependenceRuling;
use App\Models\BusinessProfile;
use App\Models\Party;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<AuditorIndependenceRuling> */
class AuditorIndependenceRulingFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return ['business_id' => BusinessProfile::factory(), 'party_id' => Party::factory(), 'kind' => 'block',
            'reason' => 'Synthetic compliance ruling.', 'actor_user_id' => User::factory()];
    }

    public function lifted(): static
    {
        return $this->state(['kind' => 'unblock']);
    }

    public function falseDeclaration(): static
    {
        return $this->state(['kind' => 'false_declaration']);
    }
}
