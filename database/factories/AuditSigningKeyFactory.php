<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\AuditSigningKey;
use Illuminate\Database\Eloquent\Factories\Factory;
use Jose\Component\KeyManagement\JWKFactory;

/** @extends Factory<AuditSigningKey> */
class AuditSigningKeyFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        $key = JWKFactory::createECKey('P-256', ['use' => 'sig', 'alg' => 'ES256']);
        // One clock reading, so a second boundary between two reads cannot stretch the window past 90 days.
        $now = now('UTC')->toImmutable();

        return ['private_jwk' => $key->all(), 'public_jwk' => $key->toPublic()->all(),
            'valid_from' => $now->subDay(), 'rotate_at' => $now->addDays(89)];
    }
}
